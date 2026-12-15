from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    Integer,
    String,
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship,
)

from db.base import Base

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    first_name: Mapped[str] = mapped_column(
        String,
        default="",
        nullable=False
    )

    last_name: Mapped[str] = mapped_column(
        String,
        default="",
        nullable=False
    )

    email: Mapped[str] = mapped_column(
        String,
        unique=True,
        nullable=False
    )

    phone: Mapped[str] = mapped_column(
        String,
        default="",
        nullable=False
    )

    email_verified: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    email_verified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    pending_email: Mapped[str | None] = mapped_column(
        String(320),
        nullable=True
    )

    phone_verified: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    phone_verified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    pending_phone: Mapped[str | None] = mapped_column(
        String(32),
        nullable=True
    )

    hashed_password: Mapped[str] = mapped_column(
        String,
        nullable=False
    )

    credits: Mapped[int] = mapped_column(
        Integer,
        default=1
    )

    plan: Mapped[str] = mapped_column(
        String,
        default="free"
    )

    access_expires_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    password_reset_token: Mapped[str | None] = mapped_column(
        String,
        nullable=True
    )

    password_reset_expires_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    is_admin: Mapped[bool] = mapped_column(
        default=False,
        nullable=False
    )

    account_status: Mapped[str] = mapped_column(
        String,
        default="active",
        nullable=False
    )

    role: Mapped[str] = mapped_column(
        String,
        default="user",
        nullable=False
    )

    company_name: Mapped[str] = mapped_column(
        String,
        default=""
    )

    company_email: Mapped[str] = mapped_column(
        String,
        default=""
    )

    company_website: Mapped[str] = mapped_column(
        String,
        default=""
    )

    logo_path: Mapped[str] = mapped_column(
        String,
        default=""
    )

    branding_active: Mapped[bool] = mapped_column(
        Boolean,
        default=False
    )

    branding_plan: Mapped[str] = mapped_column(
        String,
        default=""
    )

    branding_activated_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    branding_expires_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True
    )

    city: Mapped[str] = mapped_column(
        String,
        default="",
    )

    projects = relationship(
        "Project",
        back_populates="user"
    )

    notifications = relationship(
        "Notification",
        back_populates="user",
        cascade="all, delete-orphan"
    )