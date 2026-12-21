from datetime import datetime, timedelta, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)

from auth.dependencies import (
    get_current_user,
    get_db,
)

import os
import uuid

from fastapi import UploadFile
from fastapi import File
from sqlalchemy import text, func
from sqlalchemy.orm import Session
from models.report import Report
from models.user import User
from auth.passwords import (
    hash_password,
    verify_password,
)

from pydantic import BaseModel

import hmac

class EmailVerificationConfirmRequest(BaseModel):
    token: str

class EmailChangeRequest(BaseModel):
    new_email: str

class PhoneVerificationConfirmRequest(BaseModel):
    code: str

router = APIRouter()

APP_BASE_URL = os.getenv(
    "APP_BASE_URL",
    "https://app.emfinsight.com"
).rstrip("/")

from auth.dependencies import require_admin
from services.user_deletion import delete_user_data
from models.notification import Notification
from services.notification_service import create_notification

from models.project import Project
from services.email_service import send_email, EmailServiceError
from services.sms_service import send_sms, SMSServiceError
import hashlib
import secrets
from models.contact_verification_token import ContactVerificationToken
from pydantic import BaseModel


# =====================
# ME
# =====================


@router.get("/me")
def me(
    project_id: int | None = Query(default=None),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):

    home_full_report_unlocked = False
    home_simple_report_unlocked = False
    home_phr_access_active = False

    # HOME MEASURE MY PROPERTY SUBSCRIPTION
    home_measure_monthly_active = False
    home_measure_monthly_started_at = None
    home_measure_monthly_next_payment_at = None
    home_measure_monthly_cancel_at_period_end = False
    home_measure_monthly_status = "not_purchased"
    home_measure_monthly_ended_at = None

    home_simple_report_usage_status = None
    home_simple_report_purchased = False
    home_simple_report_id = None
    home_simple_report_used_at = None
    home_simple_report_expires_at = None
    home_simple_report_days_remaining = 0
    # HOME DEEPER UNDERSTANDING
    home_deeper_analysis_purchased = False
    home_deeper_analysis_unlocked = False
    home_deeper_analysis_usage_status = None

    home_deeper_analysis_credits_purchased = 0
    home_deeper_analysis_credits_used = 0
    home_deeper_analysis_credits_available = 0

    professional_demo_active = False
    professional_demo_expires_at = None

    assessment_limit = 0
    assessments_used = 0
    contact_opportunity_limit = 0
    contact_opportunities_used = 0
    contact_points_balance = 0

    # -----------------------------------------------
    # PROFESSIONAL ENTITLEMENTS
    # -----------------------------------------------
    try:
        from sqlalchemy import text
        entitlement = db.execute(
            text("""
                SELECT
                    assessment_limit,
                    assessments_used,
                    contact_opportunity_limit,
                    contact_opportunities_used
                FROM professional_entitlements
                WHERE user_id = :user_id
                  AND plan_code = 'professional'
                  AND status = 'active'
                LIMIT 1
            """),
            {
                "user_id": str(current_user.id),
            },
        ).mappings().first()

        if entitlement:
            assessment_limit = int(
                entitlement["assessment_limit"] or 0
            )
            assessments_used = int(
                entitlement["assessments_used"] or 0
            )
            contact_opportunity_limit = int(
                entitlement["contact_opportunity_limit"] or 0
            )
            contact_opportunities_used = int(
                entitlement["contact_opportunities_used"] or 0
            )

        contact_points_balance = db.execute(
            text("""
                SELECT balance
                FROM professional_contact_points
                WHERE user_id = :user_id
            """),
            {
                "user_id": str(current_user.id)
            },
        ).scalar() or 0

        contact_points_balance = int(contact_points_balance)

    except Exception as e:
        print("Failed to load professional entitlements:", e)

    # ---------------------------------------------------------
    # PROFESSIONAL DEMO
    # ---------------------------------------------------------
    try:
        from auth.entitlements import is_professional_demo_active
        from sqlalchemy import text

        professional_demo_active = is_professional_demo_active(
            current_user,
            db,
        )

        if professional_demo_active:
            professional_demo_expires_at = db.execute(
                text("""
                    SELECT expires_at
                    FROM professional_demo_links
                    WHERE user_id = :user_id
                      AND status = 'active'
                      AND expires_at > CURRENT_TIMESTAMP
                    ORDER BY expires_at DESC
                    LIMIT 1
                """),
                {
                    "user_id": str(current_user.id),
                },
            ).scalar()

    except Exception:
        professional_demo_active = False
        professional_demo_expires_at = None

    # ---------------------------------------------------------
    # HOME FULL REPORT ENTITLEMENT
    # Project-scoped ONLY
    # ---------------------------------------------------------
    if project_id is not None:
        try:
            from sqlalchemy import text

            # First verify that this project belongs to
            # the currently authenticated user.
            project_owner = db.execute(
                text("""
                    SELECT id
                    FROM projects
                    WHERE id = :project_id
                      AND user_id = :user_id
                """),
                {
                    "project_id": project_id,
                    "user_id": str(current_user.id),
                },
            ).scalar()

            if project_owner is None:
                raise HTTPException(
                    status_code=404,
                    detail="Home project not found.",
                )

            # Check entitlement ONLY for this project.
            result = db.execute(
                text("""
                    SELECT full_report_unlocked
                    FROM home_project_entitlements
                    WHERE project_id = :project_id
                      AND user_id = :user_id
                """),
                {
                    "project_id": str(project_id),
                    "user_id": str(current_user.id),
                },
            ).scalar()

            home_full_report_unlocked = bool(result)

        except HTTPException:
            raise
        except Exception as e:
            print("HOME ENTITLEMENT CHECK FAILED:", repr(e))
            home_full_report_unlocked = False

                   # -----------------------------------------------
    # HOME SIMPLE REPORT ENTITLEMENT
    # -----------------------------------------------
    if project_id is not None:
        try:
            from sqlalchemy import text
            from datetime import datetime, timezone

            result = db.execute(
                text("""
                    SELECT
    e.expires_at,
    t.id AS transaction_id,
    t.usage_status,
    t.report_id,
    t.used_at
                    FROM home_wellness_entitlements e
                    LEFT JOIN home_wellness_transactions t
    ON t.user_id = e.user_id
    AND t.project_id = e.project_id
    AND t.product_key = 'home_simple_report'
    AND t.status = 'completed'
                    WHERE e.project_id = :project_id
                      AND e.user_id = :user_id
                      AND e.entitlement_type = 'simple_report'
                      AND e.status = 'active'
                      AND (
                          e.starts_at IS NULL
                          OR e.starts_at <= CURRENT_TIMESTAMP
                      )
                    ORDER BY
    e.created_at DESC,
    t.created_at DESC
LIMIT 1
                """),
                {
                    "project_id": str(project_id),
                    "user_id": str(current_user.id),
                },
            ).first()

            if result:
                home_simple_report_purchased = (
                    result.transaction_id is not None
                )

                now = datetime.now(timezone.utc)

                expires_at = result.expires_at

                if expires_at and expires_at.tzinfo is None:
                    expires_at = expires_at.replace(
                        tzinfo=timezone.utc
                    )

                home_simple_report_expires_at = expires_at

                home_simple_report_unlocked = (
                    expires_at is None or expires_at > now
                )

                home_simple_report_usage_status = (
                    result.usage_status or "not_used"
                )

                home_simple_report_id = result.report_id
                home_simple_report_used_at = result.used_at

                if expires_at:
                    home_simple_report_days_remaining = max(
                        0,
                        (expires_at - now).days
                    )

        except Exception as e:
            print(
                "HOME SIMPLE REPORT ENTITLEMENT CHECK FAILED:",
                repr(e)
            )
            home_simple_report_unlocked = False

    # -----------------------------------------------
    # HOME PROPERTY HEALTH RECORD ACCESS
    # Project-scoped: Simple Report OR Measure Monthly
    # -----------------------------------------------
    if project_id is not None:
        try:
            result = db.execute(
                text("""
                    SELECT EXISTS (
                        SELECT 1
                        FROM home_wellness_entitlements e
                        WHERE e.project_id = :project_id
                          AND e.user_id = :user_id
                          AND e.entitlement_type IN (
                              'simple_report',
                              'measure_monthly'
                          )
                          AND e.status = 'active'
                          AND (
                              e.starts_at IS NULL
                              OR e.starts_at <= CURRENT_TIMESTAMP
                          )
                          AND (
                              e.expires_at IS NULL
                              OR e.expires_at > CURRENT_TIMESTAMP
                          )
                    )
                """),
                {
                    "project_id": str(project_id),
                    "user_id": str(current_user.id),
                },
            ).scalar()

            home_phr_access_active = bool(result)

            # HOME MEASURE MY PROPERTY SUBSCRIPTION
            measure_subscription = db.execute(
                text("""
                    SELECT
                        starts_at,
                        current_period_start,
                        current_period_end,
                        cancel_at_period_end
                    FROM home_wellness_entitlements
                    WHERE project_id = :project_id
                      AND user_id = :user_id
                      AND entitlement_type = 'measure_monthly'
                      AND status = 'active'
                      AND (
                          starts_at IS NULL
                          OR starts_at <= CURRENT_TIMESTAMP
                      )
                      AND (
                          expires_at IS NULL
                          OR expires_at > CURRENT_TIMESTAMP
                      )
                    ORDER BY created_at DESC
                    LIMIT 1
                """),
                {
                    "project_id": str(project_id),
                    "user_id": str(current_user.id),
                },
            ).first()

            if measure_subscription:
                home_measure_monthly_active = True
                home_measure_monthly_started_at = (
                    measure_subscription.starts_at
                    or measure_subscription.current_period_start
                )
                home_measure_monthly_next_payment_at = (
                    measure_subscription.current_period_end
                )
                home_measure_monthly_cancel_at_period_end = bool(
                    measure_subscription.cancel_at_period_end
                )

            if measure_subscription:
                home_measure_monthly_status = (
                    "active_until"
                    if measure_subscription.cancel_at_period_end
                    else "active"
                )
            else:
                previous_measure_subscription = db.execute(
                    text("""
                        SELECT
                            current_period_end,
                            expires_at
                        FROM home_wellness_entitlements
                        WHERE project_id = :project_id
                          AND user_id = :user_id
                          AND entitlement_type = 'measure_monthly'
                          AND status = 'inactive'
                        ORDER BY
                            COALESCE(current_period_end, expires_at) DESC NULLS LAST,
                            created_at DESC
                        LIMIT 1
                    """),
                    {
                        "project_id": str(project_id),
                        "user_id": str(current_user.id),
                    },
                ).first()

                if previous_measure_subscription:
                    home_measure_monthly_status = "expired"
                    home_measure_monthly_ended_at = (
                        previous_measure_subscription.current_period_end
                        or previous_measure_subscription.expires_at
                    )

        except Exception as e:
            print(
                "HOME PHR ACCESS CHECK FAILED:",
                repr(e)
            )
            home_phr_access_active = False

    # ---------------------------------------------------------
    # HOME DEEPER ANALYSIS ENTITLEMENT
    # Project-scoped ONLY
    # ---------------------------------------------------------
    if project_id is not None:
        try:
            from sqlalchemy import text

            result = db.execute(
                text("""
                    SELECT
                        t.id AS transaction_id,
                        t.usage_status
                    FROM home_wellness_entitlements e
                    LEFT JOIN home_wellness_transactions t
                        ON t.user_id = e.user_id
                        AND t.project_id = e.project_id
                        AND t.product_key = 'home_deeper_first'
                        AND t.status = 'completed'
                    WHERE e.project_id = :project_id
                        AND e.user_id = :user_id
                        AND e.entitlement_type = 'deeper_analysis'
                        AND e.status = 'active'
                        AND (
                            e.starts_at IS NULL
                            OR e.starts_at <= CURRENT_TIMESTAMP
                        )
                    ORDER BY e.created_at DESC, t.created_at DESC
                    LIMIT 1
                """),
                {
                    "project_id": str(project_id),
                    "user_id": str(current_user.id),
                },
            ).first()

            if result:
                home_deeper_analysis_purchased = (
                    result.transaction_id is not None
                )
                home_deeper_analysis_unlocked = (
                    home_deeper_analysis_purchased
                )
                home_deeper_analysis_usage_status = (
                    result.usage_status or "not_used"
                )

            credit_counts = db.execute(
                text("""
                    SELECT
                        COUNT(*) AS purchased,
                        COUNT(*) FILTER (
                            WHERE usage_status = 'used'
                        ) AS used,
                        COUNT(*) FILTER (
                            WHERE usage_status = 'not_used'
                        ) AS available
                    FROM home_wellness_transactions
                    WHERE user_id = :user_id
                      AND project_id = :project_id
                      AND status = 'completed'
                      AND product_key IN (
                          'home_deeper_first',
                          'home_deeper_repeat'
                      )
                """),
                {
                    "user_id": str(current_user.id),
                    "project_id": str(project_id),
                },
            ).first()

            if credit_counts:
                home_deeper_analysis_credits_purchased = (
                    credit_counts.purchased or 0
                )
                home_deeper_analysis_credits_used = (
                    credit_counts.used or 0
                )
                home_deeper_analysis_credits_available = (
                    credit_counts.available or 0
                )

        except Exception as e:
            print(
                "HOME DEEPER ANALYSIS ENTITLEMENT CHECK FAILED:",
                repr(e)
            )
            home_deeper_analysis_unlocked = False

    # IMPORTANT:
    # If project_id is not supplied, the Home Full Report
    # remains locked.
    #
    # Do NOT fall back to the old `home_entitlements` table.
    # The entitlement is project-scoped.

    # -----------------------------------------------
    # PROFESSIONAL DASHBOARD — REPORTS & PROJECTS
    # -----------------------------------------------

    from sqlalchemy import func
    from datetime import datetime

    current_month_start = datetime.utcnow().replace(
        day=1,
        hour=0,
        minute=0,
        second=0,
        microsecond=0,
    )

    reports_used = (
        db.query(func.count(Report.id))
        .join(Project, Report.project_id == Project.id)
        .filter(
            Project.user_id == current_user.id,
            Report.workspace == "business",
            Report.preview == 0,
            Report.created_at >= current_month_start,
        )
        .scalar()
        or 0
    )

    total_business_projects = (
        db.query(func.count(Project.id))
        .filter(
            Project.user_id == current_user.id,
        )
        .scalar()
        or 0
    )
    return {
        "id": current_user.id,
        "email": current_user.email,
        "account_status": current_user.account_status,
        "first_name": current_user.first_name,
        "last_name": current_user.last_name,
        "phone": current_user.phone,

        "email_verified": current_user.email_verified,
        "email_verified_at": (
            current_user.email_verified_at.isoformat()
            if current_user.email_verified_at else None
        ),
        "pending_email": current_user.pending_email,

        "phone_verified": current_user.phone_verified,
        "phone_verified_at": (
            current_user.phone_verified_at.isoformat()
            if current_user.phone_verified_at else None
        ),
        "pending_phone": current_user.pending_phone,

        "country": getattr(current_user, "country", None),
        "city": getattr(current_user, "city", None),

        # ---------------------------------------------------------
        # PROFESSIONAL BRANDING
        # ---------------------------------------------------------
        "company_name": getattr(current_user, "company_name", None),
        "company_email": getattr(current_user, "company_email", None),
        "company_website": getattr(current_user, "company_website", None),

        "logo_url": (
            f"/{current_user.logo_path}"
            if getattr(current_user, "logo_path", None)
            else None
        ),

        "branding_active": current_user.branding_active,
        "branding_plan": current_user.branding_plan,
        "branding_activated_at": (
            current_user.branding_activated_at.isoformat()
            if current_user.branding_activated_at
            else None
        ),
        "branding_expires_at": (
            current_user.branding_expires_at.isoformat()
            if current_user.branding_expires_at
            else None
        ),

        "credits": current_user.credits,

        "assessment_limit": assessment_limit,
        "assessments_used": assessments_used,
        "contact_opportunity_limit": contact_opportunity_limit,
        "contact_points_balance": contact_points_balance,
        "contact_opportunities_used": contact_opportunities_used,
        "reports_used": reports_used,
        "total_business_projects": total_business_projects,
        "plan": current_user.plan,
        "role": current_user.role,
        "is_admin": current_user.is_admin,
        "home_full_report_unlocked": home_full_report_unlocked,
        "home_simple_report_unlocked": home_simple_report_unlocked,
        "home_phr_access_active": home_phr_access_active,
        "home_simple_report_purchased": home_simple_report_purchased,
        "home_deeper_analysis_purchased": home_deeper_analysis_purchased,
        "home_deeper_analysis_unlocked": home_deeper_analysis_unlocked,
        "home_deeper_analysis_usage_status": home_deeper_analysis_usage_status,

        "home_deeper_analysis_credits_purchased": home_deeper_analysis_credits_purchased,
        "home_deeper_analysis_credits_used": home_deeper_analysis_credits_used,
        "home_deeper_analysis_credits_available": home_deeper_analysis_credits_available,

        "home_simple_report_usage_status": home_simple_report_usage_status,
        "home_simple_report_id": home_simple_report_id,
        "home_simple_report_used_at": (
            home_simple_report_used_at.isoformat()
            if home_simple_report_used_at else None
        ),
        "home_simple_report_expires_at": (
            home_simple_report_expires_at.isoformat()
            if home_simple_report_expires_at else None
        ),
        "home_simple_report_days_remaining": home_simple_report_days_remaining,
        "professional_demo_active": professional_demo_active,
        "professional_demo_expires_at": (
            professional_demo_expires_at.isoformat()
            if professional_demo_expires_at
            else None
        ),

        "home_measure_monthly_active": home_measure_monthly_active,
        "home_measure_monthly_started_at": (
            home_measure_monthly_started_at.isoformat()
            if home_measure_monthly_started_at else None
        ),
        "home_measure_monthly_next_payment_at": (
            home_measure_monthly_next_payment_at.isoformat()
            if home_measure_monthly_next_payment_at else None
        ),
        "home_measure_monthly_cancel_at_period_end": home_measure_monthly_cancel_at_period_end,
                "home_measure_monthly_status": home_measure_monthly_status,
        "home_measure_monthly_ended_at": (
            home_measure_monthly_ended_at.isoformat()
            if home_measure_monthly_ended_at else None
        ),
    }

@router.post("/me/email-verification/request")
def request_email_verification(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.email_verified:
        return {
            "message": "Email address is already verified."
        }

    now = datetime.now(timezone.utc)

    latest_token = (
        db.query(ContactVerificationToken)
        .filter(
            ContactVerificationToken.user_id == current_user.id,
            ContactVerificationToken.contact_type == "email",
            ContactVerificationToken.purpose == "verification",
        )
        .order_by(ContactVerificationToken.created_at.desc())
        .first()
    )
    if latest_token:
        # Apply cooldown only to tokens that were not revoked.
        if latest_token.revoked_at is None:
            resend_after = (
                latest_token.created_at + timedelta(seconds=60)
            )

            if now < resend_after:
                raise HTTPException(
                    status_code=429,
                    detail="Please wait before requesting another verification email."
                )

        if (
            latest_token.used_at is None
            and latest_token.revoked_at is None
            and latest_token.expires_at > now
        ):
            latest_token.revoked_at = now

    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()

    verification_token = ContactVerificationToken(
        user_id=current_user.id,
        contact_type="email",
        purpose="verification",
        contact_value=current_user.email,
        token_hash=token_hash,
        expires_at=now + timedelta(minutes=30),
        attempt_count=0,
    )

    db.add(verification_token)
    db.commit()

    verification_url = (
        f"{APP_BASE_URL}/verify-email.html"
        f"?token={token}"
    )

    try:
        send_email(
            to_email=current_user.email,
            subject="EMF Insight – Verify your email",
            text_content=f"""Hello,

Please verify your email address by opening this link:

{verification_url}

This link is valid for 30 minutes.

If you did not request this email, you can safely ignore it.

EMF Insight Team
"""
        )

    except EmailServiceError as exc:
        print("EMAIL VERIFICATION ERROR:", str(exc))
        verification_token.revoked_at = datetime.now(timezone.utc)
        db.commit()

        raise HTTPException(
            status_code=503,
            detail="Unable to send the verification email. Please try again later."
        )

    return {
        "message": "Verification email sent successfully."
    }

@router.post("/me/email-verification/confirm")
def confirm_email_verification(
    request: EmailVerificationConfirmRequest,
    db: Session = Depends(get_db),
):
    token_hash = hashlib.sha256(
        request.token.encode("utf-8")
    ).hexdigest()

    verification_token = (
        db.query(ContactVerificationToken)
        .filter(
            ContactVerificationToken.token_hash == token_hash,
            ContactVerificationToken.contact_type == "email",
            ContactVerificationToken.purpose.in_([
                "verification",
                "change",
            ]),
        )
        .with_for_update()
        .first()
    )

    if not verification_token:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification link."
        )

    now = datetime.now(timezone.utc)

    if (
        verification_token.used_at is not None
        or verification_token.revoked_at is not None
        or verification_token.expires_at <= now
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification link."
        )

    if verification_token.attempt_count >= 5:
        raise HTTPException(
            status_code=429,
            detail="Maximum verification attempts exceeded."
        )

    verification_token.attempt_count += 1

    user = (
        db.query(User)
        .filter(User.id == verification_token.user_id)
        .with_for_update()
        .first()
    )

    if not user:
        verification_token.revoked_at = now
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Invalid verification request."
        )

    # Initial email verification
    if verification_token.purpose == "verification":

        if user.email != verification_token.contact_value:
            verification_token.revoked_at = now
            db.commit()

            raise HTTPException(
                status_code=400,
                detail="The email address has changed. Request a new verification link."
            )

        user.email_verified = True
        user.email_verified_at = now

    # Email address change verification
    elif verification_token.purpose == "change":

        if user.pending_email != verification_token.contact_value:
            verification_token.revoked_at = now
            db.commit()

            raise HTTPException(
                status_code=400,
                detail="This email change request is no longer valid."
            )

        existing_user = (
            db.query(User)
            .filter(
                func.lower(User.email)
                == verification_token.contact_value.lower(),
                User.id != user.id,
            )
            .first()
        )

        if existing_user:
            verification_token.revoked_at = now
            user.pending_email = None
            db.commit()

            raise HTTPException(
                status_code=409,
                detail="This email address is already in use."
            )

        user.email = verification_token.contact_value
        user.pending_email = None
        user.email_verified = True
        user.email_verified_at = now

    verification_token.used_at = now

    db.commit()

    return {
        "message": (
            "Email address verified successfully."
            if verification_token.purpose == "verification"
            else "Email address changed and verified successfully."
        )
    }

# ==========================================
# PHONE VERIFICATION
# ==========================================

@router.post("/me/phone-verification/request")
def request_phone_verification(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.phone_verified and not current_user.pending_phone:
        return {
            "message": "Phone number is already verified."
        }

    phone = (
        current_user.pending_phone
        or current_user.phone
        or ""
    ).strip()

    if not phone:
        raise HTTPException(
            status_code=400,
            detail="Please enter a phone number first."
        )

    # Require international E.164-style format.
    if not phone.startswith("+") or not phone[1:].isdigit():
        raise HTTPException(
            status_code=400,
            detail="Please enter the phone number in international format, e.g. +353..."
        )

    now = datetime.now(timezone.utc)

    purpose = (
        "change"
        if current_user.pending_phone
        else "verification"
    )

    latest_token = (
        db.query(ContactVerificationToken)
        .filter(
            ContactVerificationToken.user_id == current_user.id,
            ContactVerificationToken.contact_type == "phone",
            ContactVerificationToken.purpose == purpose,
        )
        .order_by(ContactVerificationToken.created_at.desc())
        .first()
    )

    if latest_token:
        resend_after = latest_token.created_at + timedelta(seconds=60)

        if now < resend_after:
            raise HTTPException(
                status_code=429,
                detail="Please wait before requesting another verification SMS."
            )

        if (
            latest_token.used_at is None
            and latest_token.revoked_at is None
            and latest_token.expires_at > now
        ):
            latest_token.revoked_at = now

    code = f"{secrets.randbelow(1000000):06d}"
    code_hash = hashlib.sha256(
        code.encode("utf-8")
    ).hexdigest()

    verification_token = ContactVerificationToken(
        user_id=current_user.id,
        contact_type="phone",
        purpose=purpose,
        contact_value=phone,
        token_hash=code_hash,
        expires_at=now + timedelta(minutes=5),
        attempt_count=0,
    )

    db.add(verification_token)
    db.commit()

    try:
        send_sms(
            recipient=phone,
            content=(
                f"Your EMF Insight verification code is {code}. "
                "It expires in 5 minutes."
            )
        )

    except SMSServiceError:
        verification_token.revoked_at = datetime.now(timezone.utc)
        db.commit()

        raise HTTPException(
            status_code=503,
            detail="Unable to send the verification SMS. Please try again later."
        )

    return {
        "message": "Verification SMS sent successfully."
    }


# ==========================================
# EMAIL CHANGE REQUEST
# ==========================================

@router.post("/me/email-change/request")
def request_email_change(
    request: EmailChangeRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    new_email = (request.new_email or "").strip().lower()

    if not new_email or "@" not in new_email:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address."
        )

    if new_email == (current_user.email or "").strip().lower():
        raise HTTPException(
            status_code=400,
            detail="This is already your current email address."
        )

    existing_user = (
        db.query(User)
        .filter(User.email == new_email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="This email address is already in use."
        )

    pending_owner = (
        db.query(User)
        .filter(
            User.pending_email == new_email,
            User.id != current_user.id,
        )
        .first()
    )

    if pending_owner:
        raise HTTPException(
            status_code=409,
            detail="This email address is already pending verification."
        )

    now = datetime.now(timezone.utc)

    # Revoke previous unused email-change tokens.
    previous_tokens = (
        db.query(ContactVerificationToken)
        .filter(
            ContactVerificationToken.user_id == current_user.id,
            ContactVerificationToken.contact_type == "email",
            ContactVerificationToken.purpose == "change",
            ContactVerificationToken.used_at.is_(None),
            ContactVerificationToken.revoked_at.is_(None),
        )
        .all()
    )

    for previous_token in previous_tokens:
        previous_token.revoked_at = now

    current_user.pending_email = new_email

    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    verification_token = ContactVerificationToken(
        user_id=current_user.id,
        contact_type="email",
        purpose="change",
        contact_value=new_email,
        token_hash=token_hash,
        expires_at=now + timedelta(minutes=30),
        attempt_count=0,
    )

    db.add(verification_token)
    db.commit()

    verification_url = (
        f"{APP_BASE_URL}/verify-email.html"
        f"?token={token}"
    )

    try:
        send_email(
            to_email=new_email,
            subject="EMF Insight - Confirm your new email address",
            text_content=f"""Hello {current_user.first_name or ""},

Please confirm your new email address by opening this link:

{verification_url}

This link is valid for 30 minutes.

Your current email address will remain active until you confirm this change.

EMF Insight Team
"""
        )

    except EmailServiceError as exc:
        print("EMAIL CHANGE REQUEST ERROR:", str(exc))

        verification_token.revoked_at = datetime.now(timezone.utc)

        if current_user.pending_email == new_email:
            current_user.pending_email = None

        db.commit()

        raise HTTPException(
            status_code=503,
            detail="Unable to send the email change verification message. Please try again later."
        )

    return {
        "message": "Verification email sent to your new address.",
        "pending_email": new_email,
    }


@router.post("/me/phone-verification/confirm")
def confirm_phone_verification(
    request: PhoneVerificationConfirmRequest,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    code = request.code.strip()

    if not code.isdigit() or len(code) != 6:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid 6-digit verification code."
        )

    now = datetime.now(timezone.utc)

    expected_phone = (
        current_user.pending_phone
        or current_user.phone
        or ""
    ).strip()

    if not expected_phone:
        raise HTTPException(
            status_code=400,
            detail="Please enter a phone number first."
        )

    purpose = (
        "change"
        if current_user.pending_phone
        else "verification"
    )

    verification_token = (
        db.query(ContactVerificationToken)
        .filter(
            ContactVerificationToken.user_id == current_user.id,
            ContactVerificationToken.contact_type == "phone",
            ContactVerificationToken.purpose == purpose,
            ContactVerificationToken.contact_value == expected_phone,
            ContactVerificationToken.used_at.is_(None),
            ContactVerificationToken.revoked_at.is_(None),
        )
        .order_by(ContactVerificationToken.created_at.desc())
        .with_for_update()
        .first()
    )

    if not verification_token:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification code. Request a new code."
        )

    if verification_token.expires_at <= now:
        raise HTTPException(
            status_code=400,
            detail="Verification code has expired. Request a new code."
        )

    if verification_token.attempt_count >= 5:
        raise HTTPException(
            status_code=429,
            detail="Maximum verification attempts exceeded. Request a new code."
        )

    submitted_hash = hashlib.sha256(
        code.encode("utf-8")
    ).hexdigest()

    if not hmac.compare_digest(
        submitted_hash,
        verification_token.token_hash
    ):
        verification_token.attempt_count += 1

        if verification_token.attempt_count >= 5:
            verification_token.revoked_at = now

        db.commit()

        if verification_token.attempt_count >= 5:
            raise HTTPException(
                status_code=429,
                detail="Maximum verification attempts exceeded. Request a new code."
            )

        raise HTTPException(
            status_code=400,
            detail="Incorrect verification code."
        )

    # Activate the pending phone number only after successful verification.
    if current_user.pending_phone:
        current_user.phone = current_user.pending_phone
        current_user.pending_phone = None

    current_user.phone_verified = True
    current_user.phone_verified_at = now

    verification_token.used_at = now

    db.commit()

    return {
        "message": "Phone number verified successfully."
    }

# =====================
# MY PAYMENT HISTORY
# =====================

@router.get("/me/payments")
def get_my_payments(
    current_user=Depends(get_current_user),
):
    import stripe

    payments = []

    try:
        sessions = stripe.checkout.Session.list(
            limit=100,
            expand=["data.payment_intent"],
        )

        for session in sessions.data:
            
            
            metadata = (
                session.metadata.to_dict()
                if session.metadata is not None
                else {}
            )

            metadata_user_id = metadata.get("user_id")

            if str(metadata_user_id or "") != str(current_user.id):
                continue

            plan = metadata.get("plan") or ""
            project_id = metadata.get("project_id")

            if plan == "home_simple_report":
                product = "Simple Property EMF Report"
                workspace = "Home"
            elif plan == "home_full_report":
                product = "Full EMF Insight Report"
                workspace = "Home"
            elif plan == "home_measure_monthly":
                product = "EMF Self-Assessment"
                workspace = "Home"
            elif plan == "home_deeper_first":
                product = "Deeper EMF Analysis – First Assessment"
                workspace = "Home"
            elif plan == "home_deeper_repeat":
                product = "Deeper EMF Analysis – Follow-up Assessment"
                workspace = "Home"
            elif plan == "single":
                product = "Business Single Report"
                workspace = "Business"
            elif plan == "pro":
                product = "Business Pro"
                workspace = "Business"
            elif plan == "professional":
                product = "Business Professional"
                workspace = "Business"
            else:
                product = plan or "Payment"
                workspace = "Business"

            amount_total = session.amount_total

            
            receipt_url = None

            payment_intent = session.payment_intent

            if payment_intent:
                if isinstance(payment_intent, str):
                    payment_intent = stripe.PaymentIntent.retrieve(
                        payment_intent,
                        expand=["latest_charge"],
                    )

                charge = payment_intent.latest_charge

                if charge:
                    if isinstance(charge, str):
                        charge = stripe.Charge.retrieve(charge)

                    receipt_url = charge.receipt_url


            payments.append({
                "date": (
                    datetime.fromtimestamp(
                        session.created
                    ).isoformat()
                    if session.created
                    else None
                ),
                "product": product,
                "workspace": workspace,
                "project_id": project_id,
                "amount": (
                    amount_total / 100
                    if amount_total is not None
                    else None
                ),
                "currency": (
                    session.currency.upper()
                    if session.currency
                    else None
                ),
                                
                "status": (
                    "paid"
                    if session.payment_status == "paid"
                    else "expired"
                    if session.status == "expired"
                    else "pending"
                    if session.status == "open"
                    else "unpaid"
                    if session.status == "complete"
                    and session.payment_status != "paid"
                    else session.payment_status or session.status or "unknown"
                ),

                "payment_status": session.payment_status,
                "stripe_session_id": session.id,
                "receipt_url": receipt_url,
            })

        payments.sort(
            key=lambda item: item.get("date") or "",
            reverse=True,
        )

        return {"payments": payments}

    
    except Exception as exc:
        import traceback
        traceback.print_exc()
        print("USER PAYMENT HISTORY ERROR:", repr(exc))
        raise HTTPException(
            status_code=502,
            detail="Unable to load payment history.",
        )


@router.get("/me/notifications")
def get_my_notifications(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notifications = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .all()
    )

    return [
    {
        "id": notification.id,
        "title": notification.title,
        "message": notification.message,
        "type": notification.type,"source_workspace": notification.source_workspace,
        "action_label": notification.action_label,
        "action_url": notification.action_url,"source_workspace": notification.source_workspace,
        "is_read": notification.is_read,
        "created_at": notification.created_at.isoformat(),
    }
    for notification in notifications
]

@router.patch("/me/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.user_id == current_user.id,
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found",
        )

    notification.is_read = True
    db.commit()

    return {
        "status": "ok",
        "id": notification.id,
        "is_read": True,
    }

@router.patch("/me/notifications/read-all")
def mark_all_notifications_read(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notifications = (
        db.query(Notification)
        .filter(
            Notification.user_id == current_user.id,
            Notification.is_read == False,
        )
        .all()
    )

    for notification in notifications:
        notification.is_read = True

    db.commit()

    return {
        "status": "ok",
        "updated": len(notifications),
    }


# =========================================================
# HOME PROJECT SUMMARY
# =========================================================

@router.get("/users/{user_id}/home-summary")
def get_admin_home_summary(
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

    total_projects = db.execute(
        text("""
            SELECT COUNT(*)
            FROM projects
            WHERE user_id = :user_id
        """),
        {
            "user_id": user_id,
        },
    ).scalar() or 0

    purchased_reports = db.execute(
        text("""
            SELECT COUNT(*)
            FROM home_project_entitlements
            WHERE user_id = :user_id
              AND stripe_session_id IS NOT NULL
        """),
        {
            "user_id": user_id,
        },
    ).scalar() or 0

    unlocked_reports = db.execute(
        text("""
            SELECT COUNT(*)
            FROM home_project_entitlements
            WHERE user_id = :user_id
              AND full_report_unlocked = TRUE
        """),
        {
            "user_id": user_id,
        },
    ).scalar() or 0

    return {
        "user_id": user_id,
        "total_projects": int(total_projects),
        "purchased_reports": int(purchased_reports),
        "unlocked_reports": int(unlocked_reports),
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
        delete_user_data(
            user.id,
            db,
        )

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


# =====================
# DELETE ACCOUNT
# =====================

@router.delete("/me")
def delete_me(
    current_user=Depends(
        get_current_user,
    ),
    db: Session = Depends(
        get_db,
    ),
):
    if current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Admin account cannot be deleted here",
        )

    from sqlalchemy import text

    user_id = str(current_user.id)

    try:
        delete_user_data(
            current_user.id,
            db,
        )

        db.delete(current_user)

        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Account deletion failed",
        )
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Account deletion failed",
        )

    return {
        "status": "deleted",
    }

# =====================
# UPDATE PROFILE
# =====================
@router.post("/me/profile")
def update_profile(
    body: dict,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if "first_name" in body:
        current_user.first_name = body["first_name"]

    if "last_name" in body:
        current_user.last_name = body["last_name"]

    if "phone" in body:
        new_phone = (body.get("phone") or "").strip()
        current_phone = (current_user.phone or "").strip()
        pending_phone = (current_user.pending_phone or "").strip()

        if new_phone == current_phone:
            current_user.pending_phone = None
        elif new_phone != pending_phone:
            current_user.pending_phone = new_phone or None
    # Update company fields only when explicitly supplied.
    # This prevents profile saves from clearing existing company data.
    if "company_name" in body:
        current_user.company_name = body["company_name"]

    if "company_email" in body:
        current_user.company_email = body["company_email"]

    if "company_website" in body:
        current_user.company_website = body["company_website"]

    db.commit()

    return {"status": "ok"}
@router.post("/me/change-password")
def change_password(
    body: dict,
    current_user=Depends(
        get_current_user,
    ),
    db: Session = Depends(
        get_db,
    ),
):

    current_password = (
        body.get("current_password", "")
    )

    new_password = (
        body.get("new_password", "")
    )

    confirm_password = (
        body.get("confirm_password", "")
    )

    # =====================
    # REQUIRED FIELDS
    # =====================

    if not current_password:
        raise HTTPException(
            status_code=400,
            detail="Current password is required.",
        )

    if not new_password:
        raise HTTPException(
            status_code=400,
            detail="New password is required.",
        )

    if not confirm_password:
        raise HTTPException(
            status_code=400,
            detail="Please confirm your new password.",
        )

    # =====================
    # CURRENT PASSWORD
    # =====================

    if not verify_password(
        current_password,
        current_user.hashed_password,
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect.",
        )

    # =====================
    # NEW PASSWORD
    # =====================

    if len(new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters.",
        )

    if new_password != confirm_password:
        raise HTTPException(
            status_code=400,
            detail="Passwords do not match.",
        )

    if new_password == current_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from your current password.",
        )

    # =====================
    # SAVE NEW PASSWORD
    # =====================

    current_user.hashed_password = hash_password(
        new_password
    )

    db.commit()

    notification = Notification(
        user_id=current_user.id,
        title="Password changed",
        message="Your account password was successfully changed.",
        type="security",
        source_workspace=None,
    )

    db.add(notification)
    db.commit()

    return {
        "status": "ok",
        "message": "Password changed successfully.",
    }

# =====================
# UPLOAD LOGO
# =====================


@router.post("/me/logo")
async def upload_logo(
    file: UploadFile = File(...),
    current_user=Depends(
        get_current_user,
    ),
    db: Session = Depends(
        get_db,
    ),
):

    ext = file.filename.split(".")[-1]

    filename = f"{uuid.uuid4()}.{ext}"

    save_path = os.path.join(
        "uploads",
        "logos",
        filename,
    )

    with open(
        save_path,
        "wb",
    ) as f:

        content = await file.read()

        f.write(content)

    current_user.logo_path = save_path

    db.commit()

    print(
        "BRANDING UPLOAD DEBUG logo_path:",
        repr(current_user.logo_path)
    )

    return {"logo_url": f"/uploads/logos/{filename}"}


@router.post("/me/branding/activate")
def activate_branding(
    body: dict,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    plan = body.get("plan")

    if plan not in ("monthly", "annual"):
        raise HTTPException(
            status_code=400,
            detail="Invalid branding plan."
        )

    now = datetime.utcnow()

    if plan == "monthly":
        expires_at = now + timedelta(days=30)
    else:
        expires_at = now + timedelta(days=365)

    current_user.branding_active = True
    current_user.branding_plan = plan
    current_user.branding_activated_at = now
    current_user.branding_expires_at = expires_at

    db.commit()
    db.refresh(current_user)

    return {
        "status": "active",
        "branding_active": True,
        "branding_plan": plan,
        "branding_activated_at": now.isoformat(),
        "branding_expires_at": expires_at.isoformat(),
    }

