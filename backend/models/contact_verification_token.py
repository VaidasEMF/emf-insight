
from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
    Index,
    func,
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
)

from db.base import Base


class ContactVerificationToken(Base):
    __tablename__ = "contact_verification_tokens"

    __table_args__ = (
        CheckConstraint(
            "contact_type IN ('email', 'phone')",
            name="ck_contact_verification_tokens_contact_type"
        ),
        CheckConstraint(
            "purpose IN ('verification', 'change')",
            name="ck_contact_verification_tokens_purpose"
        ),
        CheckConstraint(
            "attempt_count >= 0",
            name="ck_contact_verification_tokens_attempt_count"
        ),
        UniqueConstraint(
            "token_hash",
            name="uq_contact_verification_tokens_token_hash"
        ),
        Index(
            "ix_contact_verification_tokens_user_id",
            "user_id"
        ),
        Index(
            "ix_contact_verification_tokens_user_contact",
            "user_id",
            "contact_type",
            "purpose"
        ),
    )
    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    contact_type: Mapped[str] = mapped_column(
        String(10),
        nullable=False
    )

    purpose: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    contact_value: Mapped[str] = mapped_column(
        String(320),
        nullable=False
    )

    token_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    used_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    revoked_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    attempt_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
