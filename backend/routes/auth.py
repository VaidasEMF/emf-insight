from datetime import datetime, timedelta, timezone
import secrets
import hashlib
import os

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from fastapi.security import (
    OAuth2PasswordRequestForm,
    HTTPBearer,
    HTTPAuthorizationCredentials,
)

from sqlalchemy import text
from sqlalchemy.orm import Session

from db.database import SessionLocal
from models.user import User
from models.contact_verification_token import ContactVerificationToken

from auth.passwords import (
    hash_password,
    verify_password,
)

from auth.jwt import (
    create_access_token,
    decode_access_token,
)

from services.email_service import (
    send_email,
    EmailServiceError,
)

APP_BASE_URL = os.getenv(
    "APP_BASE_URL",
    "https://app.emfinsight.com"
).rstrip("/")

router = APIRouter()


# =====================
# DB DEPENDENCY
# =====================


def get_db():

    db = SessionLocal()

    try:

        yield db

    finally:

        db.close()


# =====================
# CURRENT USER
# =====================

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(
        security
    ),
    db: Session = Depends(
        get_db
    ),
):

    token = credentials.credentials

    try:

        payload = decode_access_token(
            token
        )

    except Exception:

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
        )

    user_id = payload.get(
        "sub"
    )

    if not user_id:

        raise HTTPException(
            status_code=401,
            detail="Invalid token",
        )

    try:

        user_id = int(
            user_id
        )

    except (
        ValueError,
        TypeError,
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid token subject",
        )

    user = (
        db.query(
            User
        )
        .filter(
            User.id == user_id
        )
        .first()
    )

    if not user:

        raise HTTPException(
            status_code=401,
            detail="User not found",
        )

    return user

def send_registration_verification_email(user, db):

    now = datetime.now(timezone.utc)

    token = secrets.token_urlsafe(32)

    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    verification_token = ContactVerificationToken(
        user_id=user.id,
        contact_type="email",
        purpose="verification",
        contact_value=user.email,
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
            to_email=user.email,
            subject="EMF Insight - Verify your email",
            text_content=f"""Hello {user.first_name},

Please verify your email address by opening this link:

{verification_url}

This link is valid for 30 minutes.

If you did not create this account, you can safely ignore this email.

EMF Insight Team
"""
        )

        return True

    except EmailServiceError as exc:
        print("REGISTRATION EMAIL ERROR:", str(exc))

        verification_token.revoked_at = datetime.now(timezone.utc)
        db.commit()

        return False

# =====================
# REGISTER
# =====================


@router.post("/register")
def register(
    first_name: str,
    last_name: str,
    email: str,
    password: str,
    db: Session = Depends(
        get_db,
    ),
):

    existing = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )

    if existing:

        raise HTTPException(
            status_code=400,
            detail="Email already exists",
        )

    user = User(
        first_name=first_name,
        last_name=last_name,
        email=email,
        hashed_password=hash_password(
            password,
        ),
        credits=0,
    )

    db.add(
        user
    )

    db.commit()

    db.refresh(
        user
    )

    verification_email_sent = send_registration_verification_email(
        user,
        db
    )

    return {
        "message": "User created",
        "email_verification_required": True,
        "verification_email_sent": verification_email_sent,
    }

# =====================
# PROFESSIONAL REGISTER
# =====================

@router.post("/register-professional")
def register_professional(
    first_name: str,
    last_name: str,
    email: str,
    password: str,
    db: Session = Depends(
        get_db
    ),
):

    existing = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already exists",
        )

    professional = User(
        first_name=first_name,
        last_name=last_name,
        email=email,
        hashed_password=hash_password(
            password,
        ),
        credits=0,
        plan="free",
        role="professional",
    )

    db.add(
        professional
    )

    db.commit()

    db.refresh(
        professional
    )

    db.execute(
        text(
            """
            INSERT INTO professional_profiles (
                user_id,
                first_name,
                last_name,
                professional_email,
                availability_status,
                verification_status
            )
            VALUES (
                :user_id,
                :first_name,
                :last_name,
                :professional_email,
                'unavailable',
                'not_requested'
            )
            """
        ),
        {
            "user_id": str(professional.id),
            "first_name": professional.first_name,
            "last_name": professional.last_name,
            "professional_email": professional.email,
        },
    )

    db.commit()

    verification_email_sent = send_registration_verification_email(
        professional,
        db
    )

    return {
        "message": "Professional account created",
        "user_id": professional.id,
        "role": professional.role,
        "plan": professional.plan,
        "email_verification_required": True,
        "verification_email_sent": verification_email_sent,
    }
# =====================
# LOGIN
# =====================


@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(
        get_db
    ),
):

    user = (
        db.query(User)
        .filter(
            User.email ==
            form_data.username
        )
        .first()
    )

    print(
        "LOGIN DEBUG:",
        "email=", form_data.username,
        "user_found=", bool(user),
        "user_id=", getattr(user, "id", None),
        "role=", getattr(user, "role", None),
        "hash_exists=", bool(getattr(user, "hashed_password", None)),
    )

    if not user:

        raise HTTPException(
            status_code=401,
            detail="Invalid credentials",
        )



    valid = verify_password(
        form_data.password,
        user.hashed_password,
    )

    if not valid:

        raise HTTPException(
            status_code=401,
            detail="Invalid credentials",
        )

    if (
        user.access_expires_at is not None
        and user.access_expires_at <= datetime.utcnow()
    ):

        raise HTTPException(
            status_code=403,
            detail="Test access has expired.",
        )



    token = create_access_token(
        {
            "sub": str(
                user.id
            ),
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role,
        "is_admin": user.is_admin,
    }


@router.post("/admin/tester")
def create_tester(
    email: str,
    password: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    if not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Admin access required",
        )

    existing = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already exists",
        )

    tester = User(
        email=email,
        hashed_password=hash_password(password),
        credits=1,
        plan="tester",
        access_expires_at=(
            datetime.utcnow()
            + timedelta(days=7)
        ),
    )

    db.add(tester)
    db.commit()
    db.refresh(tester)

    return {
        "email": tester.email,
        "plan": tester.plan,
        "access_expires_at": tester.access_expires_at,
    }



@router.post("/forgot-password")
def forgot_password(
    email: str,
    db: Session = Depends(get_db),
):
    user = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )

    # Do not reveal whether an account exists
    if not user:
        return {
            "message": "If the account exists, a password reset link will be sent."
        }

    token = secrets.token_urlsafe(32)

    user.password_reset_token = token
    user.password_reset_expires_at = (
        datetime.utcnow() + timedelta(minutes=30)
    )

    db.commit()

    reset_url = (
        f"{APP_BASE_URL}/reset-password.html"
        f"?token={token}"
    )

    try:
        send_email(
            to_email=user.email,
            subject="EMF Insight – Password Reset",
            text_content=f"""Hello,

We received a request to reset your EMF Insight password.

Please use the following link to reset your password:

{reset_url}

This link is valid for 30 minutes.

If you did not request a password reset, you can safely ignore this email.

EMF Insight
""",
        )

    except EmailServiceError as exc:
        raise HTTPException(
            status_code=503,
            detail="Password reset email service is temporarily unavailable. Please try again later.",
        ) from exc

    return {
        "message": "If the account exists, a password reset link will be sent."
    }

@router.post("/reset-password")
def reset_password(
    token: str,
    new_password: str,
    db: Session = Depends(get_db),
):

    user = (
        db.query(User)
        .filter(
            User.password_reset_token == token
        )
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset token",
        )

    if (
        user.password_reset_expires_at is None
        or user.password_reset_expires_at <= datetime.utcnow()
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset token",
        )

    user.hashed_password = hash_password(
        new_password
    )

    user.password_reset_token = None
    user.password_reset_expires_at = None

    db.commit()

    return {
        "message": "Password reset successful",
    }
