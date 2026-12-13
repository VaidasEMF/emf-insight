from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from db.database import SessionLocal
from models.user import User
from models.notification import Notification
from routes.auth import get_current_user


from storage import supabase


router = APIRouter(
    prefix="/admin",
    tags=["admin-professionals"],
)


# =====================
# DATABASE
# =====================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# =====================
# ADMIN AUTH
# =====================

def require_admin(
    current_user: User = Depends(get_current_user),
) -> User:

    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Admin access required",
        )

    return current_user


# =====================
# REQUEST MODEL
# =====================

class ProfessionalUpdate(BaseModel):
    user_id: str | None = None

    first_name: str | None = None
    last_name: str | None = None
    company_name: str | None = None

    professional_email: str | None = None
    professional_phone: str | None = None

    country_code: str | None = None
    country: str | None = None
    city: str | None = None
    postal_code: str | None = None

    availability_status: str | None = None
    verification_status: str | None = None


# =====================
# LIST PROFESSIONALS
# =====================

@router.get("/professionals")
def get_professionals(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    rows = db.execute(
        text(
            """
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
                verification_comment,
                created_at,
                EXISTS (
                    SELECT 1
                    FROM professional_verification_submissions s
                    WHERE s.professional_profile_id = professional_profiles.id
                    AND s.reviewed_at IS NULL
                ) AS has_unreviewed_submission
                FROM professional_profiles
            ORDER BY
                created_at DESC NULLS LAST,
                id DESC
                """
            )
    ).mappings().all()

    return [dict(row) for row in rows]


# =====================
# GET ONE PROFESSIONAL
# =====================

@router.get("/professionals/{professional_id}")
def get_professional(
    professional_id: int,
    mark_reviewed: bool = True,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    row = db.execute(
        text(
            """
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
                verification_comment,
                created_at
            FROM professional_profiles
            WHERE id = :id
            """
        ),
        {
            "id": professional_id,
        },
    ).mappings().first()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Professional not found",
        )

    # Mark submissions as reviewed only when explicitly requested.
    if mark_reviewed:
        db.execute(
            text("""
                UPDATE professional_verification_submissions
                SET reviewed_at = CURRENT_TIMESTAMP
                WHERE professional_profile_id = :professional_id
                AND reviewed_at IS NULL
            """),
            {
                "professional_id": professional_id,
            },
        )

        db.commit()

    submissions = db.execute(
        text(
            """
            SELECT
                id,
                submission_number,
                submission_type,
                submitted_at,
                profile_snapshot
            FROM professional_verification_submissions
            WHERE professional_profile_id = :professional_id
            ORDER BY submission_number ASC
            """
        ),
        {
            "professional_id": professional_id,
        },
    ).mappings().all()

    result = dict(row)

    submission_results = []

    for submission in submissions:
        submission_data = dict(submission)

        events = db.execute(
            text("""
                SELECT
                    id,
                    event_type,
                    actor_user_id,
                    comment,
                    created_at
                FROM professional_verification_events
                WHERE submission_id = :submission_id
                ORDER BY created_at ASC, id ASC
            """),
            {
                "submission_id": submission["id"],
            },
        ).mappings().all()

        event_results = []

        for event in events:
            event_data = dict(event)

            event_data["created_at"] = (
                event["created_at"].isoformat()
                if event["created_at"]
                else None
            )

            event_results.append(event_data)

        submission_data["events"] = event_results

        documents = db.execute(
            text("""
                SELECT
                    id,
                    storage_path,
                    original_filename,
                    content_type,
                    file_size,
                    evidence_status,
                    uploaded_at
                FROM professional_verification_documents
                WHERE professional_profile_id = :profile_id
                AND submission_id = :submission_id
                ORDER BY uploaded_at ASC, id ASC
            """),
            {
                "profile_id": professional_id,
                "submission_id": submission["id"],
            },
        ).mappings().all()

        document_results = []

        for document in documents:
            document_data = dict(document)

            try:
                signed_result = (
                    supabase.storage
                    .from_("professional-verification-documents")
                    .create_signed_url(
                        document["storage_path"],
                        3600
                    )
                )

                document_data["signed_url"] = (
                    signed_result.get("signedURL")
                    or signed_result.get("signedUrl")
                )

            except Exception as exc:
                print(
                    "Admin verification document URL error:",
                    exc
                )
                document_data["signed_url"] = None

            document_data["uploaded_at"] = (
                document["uploaded_at"].isoformat()
                if document["uploaded_at"]
                else None
            )

            document_data.pop("storage_path", None)

            document_results.append(document_data)

        submission_data["documents"] = document_results
        submission_results.append(submission_data)

    result["verification_submissions"] = submission_results

    return result




# =====================
# CREATE PROFESSIONAL
# =====================

@router.post("/professionals")
def create_professional(
    data: ProfessionalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    if not data.user_id:
        raise HTTPException(
            status_code=400,
            detail="User ID is required",
        )

    existing = db.execute(
        text(
            """
            SELECT id
            FROM professional_profiles
            WHERE user_id = :user_id
            """
        ),
        {
            "user_id": data.user_id,
        },
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="A professional profile already exists for this user",
        )

    result = db.execute(
        text(
            """
            INSERT INTO professional_profiles (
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
                verification_status
            )
            VALUES (
                :user_id,
                :first_name,
                :last_name,
                :company_name,
                :professional_email,
                :professional_phone,
                :country_code,
                :country,
                :city,
                :postal_code,
                :availability_status,
                :verification_status
            )
            RETURNING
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
            """
        ),
        {
            "user_id": data.user_id,
            "first_name": data.first_name,
            "last_name": data.last_name,
            "company_name": data.company_name,
            "professional_email": data.professional_email,
            "professional_phone": data.professional_phone,
            "country_code": data.country_code,
            "country": data.country,
            "city": data.city,
            "postal_code": data.postal_code,
            "availability_status": (
                data.availability_status
                or "unavailable"
            ),
            "verification_status": (
                data.verification_status
                or "pending"
            ),
        },
    ).mappings().first()

    db.commit()

    return dict(result)


# =====================
# UPDATE PROFESSIONAL
# =====================

@router.patch("/professionals/{professional_id}")
def update_professional(
    professional_id: int,
    data: ProfessionalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    existing = db.execute(
        text(
            """
            SELECT id
            FROM professional_profiles
            WHERE id = :id
            """
        ),
        {
            "id": professional_id,
        },
    ).first()

    if not existing:
        raise HTTPException(
            status_code=404,
            detail="Professional not found",
        )

    allowed_availability = {
        "available",
        "limited",
        "unavailable",
    }

    allowed_verification = {
        "not_requested",
        "pending",
        "verified",
        "rejected",
        "suspended",
    }

    if (
        data.availability_status is not None
        and data.availability_status
        not in allowed_availability
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid availability status",
        )

    if data.verification_status is not None:
        raise HTTPException(
            status_code=400,
            detail="Verification status can only be changed through the Review workflow.",
        )

    fields = []
    params = {
        "id": professional_id,
    }

    values = {
        "user_id": data.user_id,
        "first_name": data.first_name,
        "last_name": data.last_name,
        "company_name": data.company_name,
        "professional_email": data.professional_email,
        "professional_phone": data.professional_phone,
        "country_code": data.country_code,
        "country": data.country,
        "city": data.city,
        "postal_code": data.postal_code,
        "availability_status": data.availability_status,
    }

    for field, value in values.items():

        if value is None:
            continue

        fields.append(
            f"{field} = :{field}"
        )

        params[field] = value

    if not fields:
        raise HTTPException(
            status_code=400,
            detail="No fields to update",
        )

    result = db.execute(
        text(
            f"""
            UPDATE professional_profiles
            SET
                {", ".join(fields)}
            WHERE id = :id
            RETURNING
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
            """
        ),
        params,
    ).mappings().first()

    db.commit()

    return dict(result)


# =====================
# REVIEW PROFESSIONAL VERIFICATION
# =====================

class ProfessionalVerificationReview(BaseModel):
    decision: str
    comment: str | None = None

@router.patch("/professionals/{professional_id}/verification")
def review_professional_verification(
    professional_id: int,
    data: ProfessionalVerificationReview,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    if data.decision not in {
        "verified",
        "needs_information",
        "rejected",
    }:
        raise HTTPException(
            status_code=400,
            detail="Invalid verification decision",
        )

    comment = (data.comment or "").strip()

    if data.decision in {"needs_information", "rejected"} and not comment:
        raise HTTPException(
            status_code=400,
            detail="A comment is required for this decision.",
        )

    if data.decision == "verified":
        comment = None

    profile = db.execute(
        text("""
            SELECT
                id,
                verification_status
            FROM professional_profiles
            WHERE id = :id
        """),
        {
            "id": professional_id,
        },
    ).mappings().first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Professional not found",
        )

    current_status = profile["verification_status"]
    allowed_statuses = (
        {"pending", "needs_information"}
        if data.decision == "rejected"
        else {"pending"}
    )

    if current_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Decision '{data.decision}' is not allowed "
                f"for current status: {current_status}"
            ),
        )

    result = db.execute(
        text("""
            UPDATE professional_profiles
            SET
                verification_status = :decision,
                verification_comment = :comment
            WHERE id = :id
  AND verification_status = :current_status
            RETURNING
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
                verification_comment,
                created_at
        """),
        {
            "id": professional_id,
            "decision": data.decision,
            "comment": comment or None,
            "current_status": current_status,
        }
    ).mappings().first()

    if not result:
        raise HTTPException(
            status_code=409,
            detail="Verification request is no longer pending.",
        )

    # Find the latest submission for this professional.
    submission_id = db.execute(
        text("""
            SELECT id
            FROM professional_verification_submissions
            WHERE professional_profile_id = :profile_id
            ORDER BY submission_number DESC
            LIMIT 1
        """),
        {
            "profile_id": professional_id,
        },
    ).scalar_one_or_none()

    if submission_id is not None:
        db.execute(
            text("""
                INSERT INTO professional_verification_events (
                    submission_id,
                    event_type,
                    actor_user_id,
                    comment
                )
                VALUES (
                    :submission_id,
                    :event_type,
                    :actor_user_id,
                    :comment
                )
            """),
            {
                "submission_id": submission_id,
                "event_type": data.decision,
                "actor_user_id": str(current_user.id),
                "comment": comment or None,
            },
        )

        if data.decision in {"needs_information", "rejected"}:

            is_rejected = data.decision == "rejected"

            notification = Notification(
                user_id=result["user_id"],
                title=(
                    "Professional verification rejected"
                    if is_rejected
                    else "New verification message"
                ),
                message=comment,
                type="verification",
                source_workspace="professional",
                action_label="View message",
                action_url="#professional-messages",
                is_read=False,
            )

            db.add(notification)

        db.commit()

        return dict(result)

# =====================
# SET USER ROLE
# =====================

@router.patch("/user-role")
def set_user_role(
    email: str,
    role: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    if role not in {"user", "professional"}:
        raise HTTPException(
            status_code=400,
            detail="Invalid role",
        )

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    user.role = role

    if role == "professional":
        profile_exists = db.execute(
            text("""
                SELECT id
                FROM professional_profiles
                WHERE user_id = :user_id
            """),
            {"user_id": str(user.id)},
        ).first()

        if not profile_exists:
            db.execute(
                text("""
                    INSERT INTO professional_profiles (
                        user_id,
                        first_name,
                        last_name,
                        professional_email
                    )
                    VALUES (
                        :user_id,
                        :first_name,
                        :last_name,
                        :professional_email
                    )
                """),
                {
                    "user_id": str(user.id),
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "professional_email": user.email,
                },
            )

    db.commit()
    db.refresh(user)

    return {
        "id": user.id,
        "email": user.email,
        "role": user.role,
        "is_admin": user.is_admin,
    }
