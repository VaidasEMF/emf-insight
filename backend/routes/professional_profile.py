from fastapi import APIRouter, Depends, HTTPException

from typing import Literal
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session
import httpx

from db.database import SessionLocal
from models.user import User
from routes.auth import get_current_user

from services.geocoding import geocode_city_center


router = APIRouter(
    prefix="/professional",
    tags=["professional-profile"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class ProfessionalProfileUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    company_name: str | None = None
    professional_email: str | None = None
    professional_phone: str | None = None
    phone_country_code: str | None = None
    country_code: str | None = None
    country: str | None = None
    city: str | None = None
    postal_code: str | None = None
    distance_unit: Literal["km", "mi"] | None = None
    service_areas: list[dict] | None = None


@router.get("/profile")
def get_professional_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "professional" and not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Professional account required",
        )

    profile = db.execute(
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
                phone_country_code,
                country_code,
                distance_unit,
                country,
                city,
                postal_code,
                availability_status,
                verification_status,
                created_at
            FROM professional_profiles
            WHERE user_id = :user_id
            """
        ),
        {"user_id": str(current_user.id)},
    ).mappings().first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Professional profile not found",
        )

    service_areas = db.execute(
        text(
            """
            SELECT
                id,
                country,
                region,
                city,
                postal_code,
                center_latitude,
                center_longitude,
                radius_km
            FROM professional_service_areas
            WHERE professional_profile_id = :profile_id
            ORDER BY id
            """
        ),
        {"profile_id": profile["id"]},
    ).mappings().all()

    entitlement = db.execute(
        text(
            """
            SELECT
                plan_code,
                assessment_limit,
                assessments_used,
                contact_opportunity_limit,
                contact_opportunities_used,
                branding_included,
                status
            FROM professional_entitlements
            WHERE user_id = :user_id
            """
        ),
        {"user_id": str(current_user.id)},
    ).mappings().first()

    result = dict(profile)
    result["service_areas"] = [dict(area) for area in service_areas]

    if entitlement:
        result["entitlement"] = dict(entitlement)
    else:
        result["entitlement"] = None

    return result


@router.patch("/profile")
def update_professional_profile(
    payload: ProfessionalProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    print("=== PROFESSIONAL PROFILE ROUTE HIT ===", flush=True)
    if current_user.role != "professional" and not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Professional account required",
        )

    
    print(
        "PROFESSIONAL PROFILE DEBUG:",
        "user_id=", current_user.id,
        "email=", current_user.email,
        "role=", current_user.role,
    )

    profile = db.execute(
        text(
            """
            SELECT id
            FROM professional_profiles
            WHERE user_id = :user_id
            """
        ),
        {"user_id": str(current_user.id)},
    ).mappings().first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Professional profile not found",
        )

    service_areas = payload.service_areas

    fields = payload.model_dump(
        exclude_none=True,
        exclude={"service_areas"},
    )

    allowed_fields = {
        "first_name",
        "last_name",
        "company_name",
        "professional_email",
        "professional_phone",
        "phone_country_code",
        "country_code",
        "country",
        "city",
        "postal_code",
        "distance_unit",
    }

    fields = {
        key: value
        for key, value in fields.items()
        if key in allowed_fields
    }

    if fields:
        assignments = ", ".join(
            f"{key} = :{key}"
            for key in fields
        )

        fields["profile_id"] = profile["id"]

        db.execute(
            text(
                f"""
                UPDATE professional_profiles
                SET {assignments}
                WHERE id = :profile_id
                """
            ),
            fields,
        )

    if service_areas is not None:
        db.execute(
            text(
                """
                DELETE FROM professional_service_areas
                WHERE professional_profile_id = :profile_id
                """
            ),
            {"profile_id": profile["id"]},
        )

        for area in service_areas:
            country = str(area.get("country") or "").strip()
            region = str(area.get("region") or "").strip() or None
            city = str(area.get("city") or "").strip() or None
            postal_code = str(area.get("postal_code") or "").strip() or None

            if not country:
                raise HTTPException(
                    status_code=400,
                    detail="Service area country is required",
                )

            if not any([region, city, postal_code]):
                raise HTTPException(
                    status_code=400,
                    detail="Service area must include region, city, or postal code",
                )

            print(
                "SERVICE AREA GEOCODING:",
                country,
                city,
                flush=True,
            )
            coordinates = None

            if city:
                try:
                    coordinates = geocode_city_center(
                        country,
                        city,
                    )
                except httpx.HTTPError:
                    raise HTTPException(
                        status_code=502,
                        detail=f"Could not geocode service area city: {city}",
                    )

                if not coordinates:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Could not find coordinates for city: {city}",
                    )

            db.execute(
                text(
                    """
                    INSERT INTO professional_service_areas (
                        professional_profile_id,
                        country,
                        region,
                        city,
                        postal_code,
                        center_latitude,
                        center_longitude,
                        radius_km
                    )
                    VALUES (
                        :profile_id,
                        :country,
                        :region,
                        :city,
                        :postal_code,
                        :latitude,
                        :longitude,
                        100
                    )
                    """
                ),
                {
                    "profile_id": profile["id"],
                    "country": country,
                    "region": region,
                    "city": city,
                    "postal_code": postal_code,
                    "latitude": coordinates["latitude"] if coordinates else None,
                    "longitude": coordinates["longitude"] if coordinates else None,
                },
            )

    db.commit()

    return get_professional_profile(
        current_user=current_user,
        db=db,
    )

@router.post("/profile/request-verification")
def request_professional_verification(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "professional":
        raise HTTPException(
            status_code=403,
            detail="Professional account required",
        )

    profile = db.execute(
        text(
            """
            SELECT
                id,
                first_name,
                last_name,
                company_name,
                professional_email,
                professional_phone,
                country,
                city,
                postal_code,
                distance_unit,
                verification_status
            FROM professional_profiles
            WHERE user_id = :user_id
            """
        ),
        {"user_id": str(current_user.id)},
    ).mappings().first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Professional profile not found",
        )

    if profile["verification_status"] == "verified":
        raise HTTPException(
            status_code=400,
            detail="Professional profile is already verified",
        )

    if profile["verification_status"] == "pending":
        raise HTTPException(
            status_code=400,
            detail="Verification request is already pending",
        )

    required_fields = {
        "first_name": "First name",
        "last_name": "Last name",
        "company_name": "Company",
        "professional_email": "Professional email",
        "professional_phone": "Phone",
        "country": "Country",
        "city": "City / Town",
        "postal_code": "Postal / Postcode",
    }

    missing_fields = [
        label
        for field, label in required_fields.items()
        if not str(profile[field] or "").strip()
    ]

    if missing_fields:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "Professional profile is incomplete",
                "missing_fields": missing_fields,
            },
        )

    db.execute(
        text(
            """
            UPDATE professional_profiles
            SET verification_status = 'pending'
            WHERE id = :profile_id
            """
        ),
        {"profile_id": profile["id"]},
    )

    db.commit()

    return get_professional_profile(
        current_user=current_user,
        db=db,
    )
