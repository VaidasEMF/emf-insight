from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from auth.dependencies import (
    get_current_user,
    get_db,
    require_admin,
)

from models.user import User
from models.project import Project
from models.notification import Notification

from services.user_deletion import delete_user_data


router = APIRouter(
    prefix="/admin",
    tags=["admin-users"],
)


# =========================================================
# USERS LIST
# =========================================================

@router.get("/users")
def get_admin_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    rows = db.execute(
        text("""
            SELECT
                id,
                email,
                first_name,
                last_name,
                country,
                city,
                plan,
                role,
                is_admin,
                account_status,
                credits
            FROM users
            ORDER BY id DESC
        """)
    ).mappings().all()

    return [dict(row) for row in rows]


# =========================================================
# USER DETAIL
# =========================================================

@router.get("/users/{user_id}")
def get_admin_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

        # -----------------------------------------------------
    # PROFESSIONAL PROFILE
    # -----------------------------------------------------

    professional_profile = db.execute(
        text("""
            SELECT
                id,
                user_id,
                first_name,
                last_name,
                company_name,
                professional_email,
                professional_phone,
                country_code,
                country,
                city,
                postal_code,
                availability_status,
                verification_status,
                created_at
            FROM professional_profiles
            WHERE CAST(user_id AS VARCHAR) = CAST(:user_id AS VARCHAR)
            LIMIT 1
        """),
        {
            "user_id": user_id,
        },
    ).mappings().first()

    # -----------------------------------------------------
    # HOME PROJECTS
    # -----------------------------------------------------

    home_summary = db.execute(
    text("""
        SELECT
            COUNT(p.id) AS total_projects,
            COUNT(
                CASE
                    WHEN e.stripe_session_id IS NOT NULL
                    THEN 1
                END
            ) AS purchased_reports,
            COUNT(
                CASE
                    WHEN e.full_report_unlocked = TRUE
                    THEN 1
                END
            ) AS unlocked_reports
        FROM projects p
        LEFT JOIN home_project_entitlements e
            ON CAST(e.project_id AS VARCHAR)
             = CAST(p.id AS VARCHAR)
            AND CAST(e.user_id AS VARCHAR)
             = CAST(:user_id AS VARCHAR)
        WHERE p.user_id = :user_id
    """),
    {
        "user_id": user_id,
    },
).mappings().first()

    # -----------------------------------------------------
    # BUSINESS CREDIT LEDGER
    # -----------------------------------------------------

    credit_ledger = db.execute(
        text("""
            SELECT
                id,
                transaction_type,
                amount,
                balance_after,
                reference_type,
                reference_id,
                created_at
            FROM report_credit_ledger
            WHERE user_id = :user_id
            ORDER BY created_at DESC
            LIMIT 100
        """),
        {
            "user_id": user_id,
        },
    ).mappings().all()

    # -----------------------------------------------------
    # PROFESSIONAL CONTACT POINT LEDGER
    # -----------------------------------------------------

    contact_points_ledger = db.execute(
        text("""
            SELECT
                id,
                transaction_type,
                amount,
                balance_after,
                reference_type,
                reference_id,
                created_at
            FROM professional_contact_point_ledger
            WHERE user_id = :user_id
            ORDER BY created_at DESC
            LIMIT 100
        """),
        {
            "user_id": str(user_id),
        },
    ).mappings().all()

    # -----------------------------------------------------
    # PROFESSIONAL CONTACT POINTS BALANCE
    # -----------------------------------------------------

    additional_contact_points = db.execute(
        text("""
            SELECT COALESCE(balance, 0)
            FROM professional_contact_points
            WHERE user_id = :user_id
        """),
        {
            "user_id": str(user_id),
        },
    ).scalar() or 0

    # -----------------------------------------------------
    # PROFESSIONAL DEMO
    # -----------------------------------------------------

    professional_demo = db.execute(
        text("""
            SELECT
                status,
                expires_at
            FROM professional_demo_links
            WHERE CAST(user_id AS VARCHAR) = CAST(:user_id AS VARCHAR)
              AND status = 'active'
              AND expires_at IS NOT NULL
              AND expires_at > CURRENT_TIMESTAMP
            ORDER BY expires_at DESC
            LIMIT 1
        """),
        {
            "user_id": user_id,
        },
    ).mappings().first()

    professional_demo_active = (
        professional_demo is not None
    )

    professional_demo_expires_at = (
        professional_demo["expires_at"]
        if professional_demo
        else None
    )

    return {
        "user": {
            "id": user.id,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email,
            "professional_demo_active": professional_demo_active,
            "professional_demo_expires_at": professional_demo_expires_at,
            "country": getattr(user, "country", None),
            "city": getattr(user, "city", None),    
            "company_name": user.company_name,
            "company_email": user.company_email,
            "plan": user.plan,
            "role": user.role,
            "credits": user.credits,
            "additional_contact_points": int(additional_contact_points),
            "is_admin": user.is_admin,
            "account_status": user.account_status,
            "access_expires_at": (
                user.access_expires_at.isoformat()
                if user.access_expires_at
                else None
            ),
        },

        "professional_profile": (
            dict(professional_profile)
            if professional_profile
            else None
        ),

        "home_summary": {
            "total_projects":
                int(home_summary["total_projects"] or 0),

            "purchased_reports":
                int(home_summary["purchased_reports"] or 0),

            "unlocked_reports":
                int(home_summary["unlocked_reports"] or 0),
        },

        "credit_ledger": [
            dict(row)
            for row in credit_ledger
        ],

                "contact_points_ledger": [
            dict(item)
            for item in contact_points_ledger
        ],
    }

# =========================================================
# HOME PROJECTS LIST
# =========================================================

@router.get("/users/{user_id}/home-projects")
def get_admin_home_projects(
    user_id: int,
    page: int = 1,
    page_size: int = 20,
    search: str | None = None,
    report_status: str | None = None,
    payment_status: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    page = max(1, int(page))

    allowed_page_sizes = {
        10,
        20,
        50,
        100,
    }

    if page_size not in allowed_page_sizes:
        page_size = 20

    offset = (page - 1) * page_size

    where = [
        "p.user_id = :user_id"
    ]

    params = {
        "user_id": user_id,
    }

    if search:
        where.append(
            """
            CAST(p.id AS VARCHAR) ILIKE :search
            """
        )

        params["search"] = f"%{search.strip()}%"

    if report_status == "unlocked":
        where.append(
            "e.full_report_unlocked = TRUE"
        )

    elif report_status == "locked":
        where.append(
            """
            (
                e.full_report_unlocked = FALSE
                OR e.full_report_unlocked IS NULL
            )
            """
        )

    if payment_status == "paid":
        where.append(
            "e.stripe_session_id IS NOT NULL"
        )

    elif payment_status == "unpaid":
        where.append(
            "e.stripe_session_id IS NULL"
        )

    where_sql = " AND ".join(where)

    total = db.execute(
        text(f"""
            SELECT COUNT(*)
            FROM projects p
            LEFT JOIN home_project_entitlements e
                ON CAST(e.project_id AS VARCHAR)
                 = CAST(p.id AS VARCHAR)
                AND CAST(e.user_id AS VARCHAR)
                 = CAST(:user_id AS VARCHAR)
            WHERE {where_sql}
        """),
        params,
    ).scalar() or 0

    rows = db.execute(
        text(f"""
            SELECT
                p.id,
                e.full_report_unlocked,
                e.stripe_session_id,
                e.unlocked_at
            FROM projects p
            LEFT JOIN home_project_entitlements e
                ON CAST(e.project_id AS VARCHAR)
                 = CAST(p.id AS VARCHAR)
                AND CAST(e.user_id AS VARCHAR)
                 = CAST(:user_id AS VARCHAR)
            WHERE {where_sql}
            ORDER BY p.id DESC
            LIMIT :limit
            OFFSET :offset
        """),
        {
            **params,
            "limit": page_size,
            "offset": offset,
        },
    ).mappings().all()

    return {
        "user_id": user_id,
        "page": page,
        "page_size": page_size,
        "total": int(total),
        "total_pages": max(
            1,
            (int(total) + page_size - 1)
            // page_size,
        ),
        "projects": [
            dict(row)
            for row in rows
        ],
    }


# =========================================================
# ADMIN HOME PROJECT INSPECTOR
# =========================================================

@router.get("/users/{user_id}/home-projects/{project_id}")
def get_admin_home_project(
    user_id: int,
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    project = (
        db.query(Project)
        .filter(
            Project.id == project_id,
            Project.user_id == user_id,
        )
        .first()
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Home project not found",
        )

    entitlement = db.execute(
        text("""
            SELECT
                full_report_unlocked,
                stripe_session_id,
                unlocked_at
            FROM home_project_entitlements
            WHERE project_id = :project_id
              AND user_id = :user_id
        """),
        {
            "project_id": str(project_id),
            "user_id": str(user_id),
        },
    ).mappings().first()

    data = (
        project.data
        if isinstance(project.data, dict)
        else {}
    )

    return {
        "id": project.id,
        "user_id": project.user_id,
        "name": project.name,
        "data": data,
        "full_report_unlocked": (
            bool(entitlement["full_report_unlocked"])
            if entitlement
            else False
        ),
        "stripe_session_id": (
            entitlement["stripe_session_id"]
            if entitlement
            else None
        ),
        "unlocked_at": (
            entitlement["unlocked_at"].isoformat()
            if entitlement
            and entitlement["unlocked_at"]
            else None
        ),
    }

# =========================================================
# EDIT USER
# =========================================================

@router.patch("/users/{user_id}")
def update_admin_user(
    user_id: int,
    body: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    allowed_fields = {
        "first_name",
        "last_name",
        "email",
        "company_name",
        "company_email",
        "role",
        "plan",
    }

    changes = {}

    for field in allowed_fields:
        if field not in body:
            continue

        value = body.get(field)

        if field == "email":
            value = str(value or "").strip().lower()

            existing = (
                db.query(User)
                .filter(
                    User.email == value,
                    User.id != user_id,
                )
                .first()
            )

            if existing:
                raise HTTPException(
                    status_code=400,
                    detail="Email already exists",
                )

        else:
            value = (
                str(value).strip()
                if value is not None
                else ""
            )

        old_value = getattr(user, field)

        if old_value != value:
            setattr(user, field, value)

            changes[field] = {
                "old": old_value,
                "new": value,
            }

    if changes:
        db.commit()

    return {
        "status": "ok",
        "user_id": user.id,
        "changes": changes,
    }


# =========================================================
# SUSPEND
# =========================================================

@router.post("/users/{user_id}/suspend")
def suspend_admin_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    if user.id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot suspend your own admin account",
        )

    user.account_status = "suspended"

    db.commit()

    return {
        "status": "ok",
        "user_id": user.id,
        "account_status": user.account_status,
    }


# =========================================================
# ACTIVATE
# =========================================================

@router.post("/users/{user_id}/activate")
def activate_admin_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    user.account_status = "active"

    db.commit()

    return {
        "status": "ok",
        "user_id": user.id,
        "account_status": user.account_status,
    }


# =========================================================
# ADD / REMOVE BUSINESS CREDITS
# =========================================================

@router.post("/users/{user_id}/credits")
def adjust_admin_user_credits(
    user_id: int,
    body: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    try:
        amount = int(body.get("amount"))
    except (TypeError, ValueError):
        raise HTTPException(
            status_code=400,
            detail="Credit amount must be an integer",
        )

    if amount == 0:
        raise HTTPException(
            status_code=400,
            detail="Credit amount cannot be zero",
        )

    new_balance = (user.credits or 0) + amount

    if new_balance < 0:
        raise HTTPException(
            status_code=400,
            detail="Credit balance cannot become negative",
        )

    user.credits = new_balance

    # Keep Business balance authoritative in User.credits.
    # Ledger is the audit/history layer.
    from models.report_credit_ledger import ReportCreditLedger

    db.add(
        ReportCreditLedger(
            user_id=user.id,
            transaction_type="ADMIN_ADJUSTMENT",
            amount=amount,
            balance_after=new_balance,
            reference_type="admin",
            reference_id=str(current_user.id),
        )
    )

    db.commit()

    return {
        "status": "ok",
        "user_id": user.id,
        "amount": amount,
        "balance": new_balance,
    }

    # =========================================================
# ADD / REMOVE PROFESSIONAL CONTACT POINTS
# =========================================================

@router.post("/users/{user_id}/professional-contact-points")
def adjust_professional_contact_points(
    user_id: int,
    body: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    if user.role != "professional":
        raise HTTPException(
            status_code=400,
            detail="Professional account required",
        )

    try:
        amount = int(body.get("amount"))
    except (TypeError, ValueError):
        raise HTTPException(
            status_code=400,
            detail="Contact Point amount must be an integer",
        )

    if amount == 0:
        raise HTTPException(
            status_code=400,
            detail="Contact Point amount cannot be zero",
        )

    db.execute(
        text("""
            INSERT INTO professional_contact_points (
                user_id,
                balance
            )
            VALUES (:user_id, 0)
            ON CONFLICT (user_id) DO NOTHING
        """),
        {"user_id": str(user_id)},
    )

    current_balance = db.execute(
        text("""
            SELECT balance
            FROM professional_contact_points
            WHERE user_id = :user_id
            FOR UPDATE
        """),
        {"user_id": str(user_id)},
    ).scalar()

    new_balance = int(current_balance or 0) + amount

    if new_balance < 0:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Contact Point balance cannot become negative",
        )

    db.execute(
        text("""
            UPDATE professional_contact_points
            SET
                balance = :balance,
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = :user_id
        """),
        {
            "user_id": str(user_id),
            "balance": new_balance,
        },
    )

    db.execute(
        text("""
            INSERT INTO professional_contact_point_ledger (
                user_id,
                transaction_type,
                amount,
                balance_after,
                reference_type,
                reference_id
            )
            VALUES (
                :user_id,
                'ADMIN_ADJUSTMENT',
                :amount,
                :balance_after,
                'admin',
                :admin_id
            )
        """),
        {
            "user_id": str(user_id),
            "amount": amount,
            "balance_after": new_balance,
            "admin_id": str(current_user.id),
        },
    )

    db.commit()

    return {
        "status": "ok",
        "user_id": user_id,
        "amount": amount,
        "balance": new_balance,
    }

# =========================================================
# DELETE USER
# =========================================================

@router.delete("/users/{user_id}")
def delete_admin_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    # Never allow the admin to delete their own account here.
    if user_id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="Admin account cannot be deleted here",
        )

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    try:
        user_id_str = str(user.id)

        # -------------------------------------------------
        # PROFESSIONAL REQUESTS
        # -------------------------------------------------

        db.execute(
            text("""
                DELETE FROM professional_requests
                WHERE user_id = :user_id
            """),
            {
                "user_id": user_id_str,
            },
        )

        # -------------------------------------------------
        # PROFESSIONAL PROFILE
        # -------------------------------------------------

        db.execute(
            text("""
                DELETE FROM professional_profiles
                WHERE user_id = :user_id
            """),
            {
                "user_id": user_id_str,
            },
        )

        # -------------------------------------------------
        # HOME ENTITLEMENTS
        # -------------------------------------------------

        db.execute(
            text("""
                DELETE FROM home_entitlements
                WHERE user_id = :user_id
            """),
            {
                "user_id": user_id_str,
            },
        )

        # -------------------------------------------------
        # HOME PROJECT ENTITLEMENTS
        # -------------------------------------------------

        db.execute(
            text("""
                DELETE FROM home_project_entitlements
                WHERE user_id = :user_id
            """),
            {
                "user_id": user_id_str,
            },
        )

        # -------------------------------------------------
        # NOTIFICATIONS
        # -------------------------------------------------

        db.execute(
            text("""
                DELETE FROM notifications
                WHERE user_id = :user_id
            """),
            {
                "user_id": user.id,
            },
        )

        # -------------------------------------------------
        # REPORTS
        # -------------------------------------------------

        db.execute(
            text("""
                DELETE FROM reports
                WHERE project_id IN (
                    SELECT id
                    FROM projects
                    WHERE user_id = :user_id
                )
            """),
            {
                "user_id": user.id,
            },
        )

        # -------------------------------------------------
        # PROJECT VERSIONS
        # -------------------------------------------------

        db.execute(
            text("""
                DELETE FROM project_versions
                WHERE project_id IN (
                    SELECT id
                    FROM projects
                    WHERE user_id = :user_id
                )
            """),
            {
                "user_id": user.id,
            },
        )

        # -------------------------------------------------
        # PROJECTS
        # -------------------------------------------------

        db.execute(
            text("""
                DELETE FROM projects
                WHERE user_id = :user_id
            """),
            {
                "user_id": user.id,
            },
        )

        # -------------------------------------------------
        # USER
        # -------------------------------------------------

        db.delete(user)

        db.commit()

        return {
            "status": "deleted",
            "user_id": user_id,
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="User deletion failed",
        )

@router.post("/notifications")
def create_admin_notification(
    body: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    user_id = body.get("user_id")
    title = (body.get("title") or "").strip()
    message = (body.get("message") or "").strip()
    notification_type = (body.get("type") or "info").strip()
    source_workspace = (body.get("source_workspace") or "").strip() or None
    action_label = (body.get("action_label") or "").strip() or None
    action_url = (body.get("action_url") or "").strip() or None

    if not user_id:
        raise HTTPException(
            status_code=400,
            detail="user_id is required",
        )

    if not title:
        raise HTTPException(
            status_code=400,
            detail="title is required",
        )

    if not message:
        raise HTTPException(
            status_code=400,
            detail="message is required",
        )

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    notification = Notification(
        user_id=user.id,
        title=title,
        message=message,
        type=notification_type,
        source_workspace=source_workspace,
        action_label=action_label,
        action_url=action_url,
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    return {
        "id": notification.id,
        "user_id": notification.user_id,
        "title": notification.title,
        "message": notification.message,
        "type": notification.type,
        "source_workspace": notification.source_workspace,
        "action_label": notification.action_label,
        "action_url": notification.action_url,
        "is_read": notification.is_read,
        "created_at": notification.created_at.isoformat(),
    }