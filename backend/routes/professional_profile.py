from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from storage import supabase
import uuid

from typing import Literal
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session
import httpx
import json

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
    business_type: str | None = None
    services_provided: list[str] | None = None
    other_services: str | None = None
    service_areas: list[dict] | None = None

class ProfessionalCityValidationRequest(BaseModel):
    country: str
    city: str

class ProfessionalVerificationResponse(BaseModel):
    comment: str

@router.post("/profile/validate-city")
def validate_professional_city(
    payload: ProfessionalCityValidationRequest,
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "professional" and not current_user.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Professional account required",
        )

    country = payload.country.strip()
    city = payload.city.strip()

    if not country or not city:
        raise HTTPException(
            status_code=400,
            detail="Country and city are required",
        )

    try:
        coordinates = geocode_city_center(
            country,
            city,
        )

    except httpx.HTTPError:
        return {
            "status": "unavailable",
            "message": "City verification service is temporarily unavailable.",
        }

    if not coordinates:
        return {
            "status": "not_found",
            "message": "City or town could not be recognised.",
        }

    return {
        "status": "verified",
        "message": "City successfully verified.",
    }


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
                business_type,
                services_provided,
                other_services,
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
                radius_km,
                is_primary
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
        "business_type",
        "services_provided",
        "other_services",
    }

    fields = {
        key: value
        for key, value in fields.items()
        if key in allowed_fields
    }

    if "services_provided" in fields:
        fields["services_provided"] = json.dumps(
            fields["services_provided"]
        )

    if fields:
        assignments = ", ".join(
            (
                f"{key} = CAST(:{key} AS JSONB)"
                if key == "services_provided"
                else f"{key} = :{key}"
            )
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

            if area.get("is_primary"):
                continue

            country = str(area.get("country") or "").strip()
            region = str(area.get("region") or "").strip() or None
            city = str(area.get("city") or "").strip() or None
            postal_code = str(area.get("postal_code") or "").strip() or None

            radius_km = float(area.get("radius_km") or 100)

            if not 1 <= radius_km <= 1000:
                raise HTTPException(
                    status_code=400,
                    detail="Service area radius must be between 1 and 1000 km",
                )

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
                    coordinates = None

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
                        :radius_km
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
                    "radius_km": radius_km,
                },
            )

    primary_area_data = next(
        (
            area for area in (service_areas or [])
            if area.get("is_primary")
        ),
        None,
    )

    primary_radius_km = 100

    if primary_area_data:
        primary_radius_km = float(
            primary_area_data.get("radius_km") or 100
        )

    if not 1 <= primary_radius_km <= 1000:
        raise HTTPException(
            status_code=400,
            detail="Primary service area radius must be between 1 and 1000 km",
        )

    # ---------------------------------
    # PRIMARY PROFESSIONAL SERVICE AREA
    # ---------------------------------

    primary_location = db.execute(
        text("""
            SELECT
                country,
                city,
                postal_code
            FROM professional_profiles
            WHERE id = :profile_id
        """),
        {"profile_id": profile["id"]},
    ).mappings().first()

    if (
    service_areas is not None
    and primary_location
    and primary_location["country"]
    and primary_location["city"]
):
        primary_country = primary_location["country"].strip()
        primary_city = primary_location["city"].strip()

        try:
            primary_coordinates = geocode_city_center(
                primary_country,
                primary_city,
            )
        except httpx.HTTPError:
            primary_coordinates = None

        existing_primary = db.execute(
            text("""
                SELECT id
                FROM professional_service_areas
                WHERE professional_profile_id = :profile_id
                  AND is_primary = TRUE
                LIMIT 1
            """),
            {"profile_id": profile["id"]},
        ).mappings().first()

        primary_params = {
            "profile_id": profile["id"],
            "country": primary_country,
            "city": primary_city,
            "postal_code": primary_location["postal_code"],
            "latitude": (
                primary_coordinates["latitude"]
                if primary_coordinates
                else None
            ),
            "longitude": (
                primary_coordinates["longitude"]
                if primary_coordinates
                else None
            ),
        }

        if existing_primary:
            db.execute(
                text("""
                    UPDATE professional_service_areas
                    SET
                        country = :country,
                        city = :city,
                        postal_code = :postal_code,
                        center_latitude = :latitude,
                        center_longitude = :longitude,
                        radius_km = :radius_km
                    WHERE id = :area_id
                """),
                {
                    **primary_params,
                    "area_id": existing_primary["id"],
                    "radius_km": primary_radius_km,
                },
            )
        else:
            db.execute(
                text("""
                    INSERT INTO professional_service_areas (
                        professional_profile_id,
                        country,
                        city,
                        postal_code,
                        center_latitude,
                        center_longitude,
                        radius_km,
                        is_primary
                    )
                    VALUES (
                        :profile_id,
                        :country,
                        :city,
                        :postal_code,
                        :latitude,
                        :longitude,
                        :radius_km,
                        TRUE
                    )
                """),
                {
                    **primary_params,
                    "radius_km": primary_radius_km,
                },
            )


    db.commit()

    return get_professional_profile(
        current_user=current_user,
        db=db,
    )


# ==================================================
# PROFESSIONAL VERIFICATION HISTORY
# ==================================================

@router.get("/profile/verification-history")
def get_professional_verification_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "professional":
        raise HTTPException(
            status_code=403,
            detail="Professional account required",
        )

    profile = db.execute(
        text("""
            SELECT id
            FROM professional_profiles
            WHERE user_id = :user_id
        """),
        {"user_id": str(current_user.id)},
    ).mappings().first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Professional profile not found",
        )

    submissions = db.execute(
        text("""
            SELECT
                id,
                submission_number,
                submission_type,
                submitted_at,
                profile_snapshot
            FROM professional_verification_submissions
            WHERE professional_profile_id = :profile_id
            ORDER BY submission_number ASC
        """),
        {"profile_id": profile["id"]},
    ).mappings().all()

    submission_results = []

    for submission in submissions:
        submission_data = dict(submission)

        submission_data["submitted_at"] = (
            submission["submitted_at"].isoformat()
            if submission["submitted_at"]
            else None
        )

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
            {"submission_id": submission["id"]},
        ).mappings().all()

        submission_data["events"] = [
            {
                **dict(event),
                "created_at": (
                    event["created_at"].isoformat()
                    if event["created_at"]
                    else None
                ),
            }
            for event in events
        ]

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
                "profile_id": profile["id"],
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
                    "Professional verification document URL error:",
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

    return {
        "verification_submissions": submission_results
    }


# ==================================================
# PROFESSIONAL VERIFICATION RESPONSE
# ==================================================

@router.post("/profile/verification-response")
def submit_professional_verification_response(
    payload: ProfessionalVerificationResponse,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "professional":
        raise HTTPException(
            status_code=403,
            detail="Professional account required",
        )

    comment = payload.comment.strip()

    if not comment:
        raise HTTPException(
            status_code=400,
            detail="Response comment is required",
        )

    try:
        profile = db.execute(
            text("""
                SELECT id, verification_status
                FROM professional_profiles
                WHERE user_id = :user_id
                FOR UPDATE
            """),
            {"user_id": str(current_user.id)},
        ).mappings().first()

        if not profile:
            raise HTTPException(
                status_code=404,
                detail="Professional profile not found",
            )

        if profile["verification_status"] != "needs_information":
            raise HTTPException(
                status_code=400,
                detail="No information request is awaiting a response",
            )

        submission = db.execute(
            text("""
                SELECT id
                FROM professional_verification_submissions
                WHERE professional_profile_id = :profile_id
                ORDER BY submission_number DESC
                LIMIT 1
            """),
            {"profile_id": profile["id"]},
        ).mappings().first()

        if not submission:
            raise HTTPException(
                status_code=404,
                detail="Verification submission not found",
            )

        latest_event = db.execute(
            text("""
                SELECT event_type
                FROM professional_verification_events
                WHERE submission_id = :submission_id
                ORDER BY created_at DESC, id DESC
                LIMIT 1
            """),
            {"submission_id": submission["id"]},
        ).scalar_one_or_none()

        if latest_event != "needs_information":
            raise HTTPException(
                status_code=400,
                detail="No unanswered information request found",
            )

        event = db.execute(
            text("""
                INSERT INTO professional_verification_events (
                    submission_id,
                    event_type,
                    actor_user_id,
                    comment
                )
                VALUES (
                    :submission_id,
                    'information_response',
                    :actor_user_id,
                    :comment
                )
                RETURNING id, created_at
            """),
            {
                "submission_id": submission["id"],
                "actor_user_id": str(current_user.id),
                "comment": comment,
            },
        ).mappings().first()

        db.execute(
            text("""
                UPDATE professional_profiles
                SET verification_status = 'pending'
                WHERE id = :profile_id
                  AND verification_status = 'needs_information'
            """),
            {"profile_id": profile["id"]},
        )

        db.commit()

        return {
            "message": "Verification response submitted successfully",
            "event_id": event["id"],
            "submission_id": submission["id"],
            "event_type": "information_response",
            "created_at": (
                event["created_at"].isoformat()
                if event["created_at"]
                else None
            ),
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not submit verification response",
        ) from exc


# ==================================================
# PROFESSIONAL VERIFICATION DOCUMENT UPLOAD
# ==================================================

@router.post("/profile/verification-documents")
async def upload_verification_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "professional":
        raise HTTPException(
            status_code=403,
            detail="Professional account required",
        )

    profile = db.execute(
        text("""
            SELECT id
            FROM professional_profiles
            WHERE user_id = :user_id
        """),
        {"user_id": str(current_user.id)},
    ).mappings().first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Professional profile not found",
        )

    allowed_types = {
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPEG, PNG and WEBP files are allowed",
        )

    max_file_size = 10 * 1024 * 1024
    file_bytes = await file.read(max_file_size + 1)

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="File is empty",
        )

    if len(file_bytes) > max_file_size:
        raise HTTPException(
            status_code=400,
            detail="Maximum file size is 10 MB",
        )

    document_id = uuid.uuid4().hex

    storage_path = (
        f"{profile['id']}/{document_id}"
    )

    try:
        supabase.storage.from_(
            "professional-verification-documents"
        ).upload(
            storage_path,
            file_bytes,
            {
                "content-type": file.content_type,
                "upsert": "false",
            },
        )

        db.execute(
            text("""
                INSERT INTO professional_verification_documents (
                    professional_profile_id,
                    submission_id,
                    storage_path,
                    original_filename,
                    content_type,
                    file_size,
                    evidence_status,
                    uploaded_by_user_id
                )
                VALUES (
                    :profile_id,
                    NULL,
                    :storage_path,
                    :filename,
                    :content_type,
                    :file_size,
                    'pending',
                    :user_id
                )
            """),
            {
                "profile_id": profile["id"],
                "storage_path": storage_path,
                "filename": file.filename or "document",
                "content_type": file.content_type,
                "file_size": len(file_bytes),
                "user_id": str(current_user.id),
            },
        )

        db.commit()

    except Exception as exc:
        db.rollback()

        try:
            supabase.storage.from_(
                "professional-verification-documents"
            ).remove([storage_path])
        except Exception:
            pass

        raise HTTPException(
            status_code=500,
            detail="Could not upload verification document",
        ) from exc

    return {
        "message": "Verification document uploaded successfully",
        "filename": file.filename,
        "file_size": len(file_bytes),
        "evidence_status": "pending",
    }


# ==================================================
# PROFESSIONAL VERIFICATION DOCUMENT LIST
# ==================================================

@router.get("/profile/verification-documents")
def get_verification_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "professional":
        raise HTTPException(
            status_code=403,
            detail="Professional account required",
        )

    profile = db.execute(
        text("""
            SELECT id
            FROM professional_profiles
            WHERE user_id = :user_id
        """),
        {"user_id": str(current_user.id)},
    ).mappings().first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Professional profile not found",
        )

    documents = db.execute(
        text("""
            SELECT
                id,
                submission_id,
                original_filename,
                content_type,
                file_size,
                evidence_status,
                uploaded_at
            FROM professional_verification_documents
            WHERE professional_profile_id = :profile_id
            ORDER BY uploaded_at DESC, id DESC
        """),
        {"profile_id": profile["id"]},
    ).mappings().all()

    return {
        "documents": [
            {
                "id": document["id"],
                "submission_id": document["submission_id"],
                "filename": document["original_filename"],
                "content_type": document["content_type"],
                "file_size": document["file_size"],
                "evidence_status": document["evidence_status"],
                "uploaded_at": (
                    document["uploaded_at"].isoformat()
                    if document["uploaded_at"]
                    else None
                ),
            }
            for document in documents
        ]
    }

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
                  phone_country_code,
                  country_code,
                  country,
                  city,
                  postal_code,
                  distance_unit,
                  business_type,
                  services_provided,
                  other_services,
                  verification_status
              FROM professional_profiles
              WHERE user_id = :user_id
              FOR UPDATE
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
        "professional_email": "Professional email",
        "professional_phone": "Phone",
        "country": "Country",
        "city": "City / Town",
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

    # ==========================================
    # CREATE VERIFICATION SUBMISSION SNAPSHOT
    # ==========================================

    service_areas = db.execute(
        text(
            """
            SELECT
                country,
                region,
                city,
                postal_code,
                center_latitude,
                center_longitude,
                radius_km,
                is_primary
            FROM professional_service_areas
            WHERE professional_profile_id = :profile_id
            ORDER BY id
            """
        ),
        {"profile_id": profile["id"]},
    ).mappings().all()

    submission_number = db.execute(
        text(
            """
            SELECT COALESCE(MAX(submission_number), 0) + 1
            FROM professional_verification_submissions
            WHERE professional_profile_id = :profile_id
            """
        ),
        {"profile_id": profile["id"]},
    ).scalar_one()

    profile_snapshot = dict(profile)
    profile_snapshot.pop("verification_status", None)
    profile_snapshot["service_areas"] = [
        dict(area) for area in service_areas
    ]

    submission_type = (
        "initial" if submission_number == 1
        else "resubmission"
    )

    submission_id = db.execute(
        text(
            """
            INSERT INTO professional_verification_submissions (
                professional_profile_id,
                submission_number,
                submission_type,
                profile_snapshot
            )
            VALUES (
                :profile_id,
                :submission_number,
                :submission_type,
                CAST(:profile_snapshot AS JSONB)
            )
            RETURNING id
            """
        ),
        {
            "profile_id": profile["id"],
            "submission_number": submission_number,
            "submission_type": submission_type,
            "profile_snapshot": json.dumps(
                profile_snapshot,
                default=str,
            ),
        },
    ).scalar_one()

    db.execute(
        text(
            """
            UPDATE professional_verification_documents
            SET submission_id = :submission_id
            WHERE professional_profile_id = :profile_id
              AND submission_id IS NULL
            """
        ),
        {
            "submission_id": submission_id,
            "profile_id": profile["id"],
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
                'submitted',
                :actor_user_id,
                NULL
            )
        """),
        {
            "submission_id": submission_id,
            "actor_user_id": str(current_user.id),
        },
    )

    db.commit()

    return get_professional_profile(
        current_user=current_user,
        db=db,
    )

# ==================================================
# PROFESSIONAL VERIFICATION DOCUMENT DELETE
# ==================================================

@router.delete("/profile/verification-documents/{document_id}")
def delete_verification_document(
    document_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "professional":
        raise HTTPException(
            status_code=403,
            detail="Professional account required",
        )

    profile = db.execute(
        text("""
            SELECT id
            FROM professional_profiles
            WHERE user_id = :user_id
        """),
        {"user_id": str(current_user.id)},
    ).mappings().first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Professional profile not found",
        )

    document = db.execute(
        text("""
            SELECT id, storage_path, submission_id
            FROM professional_verification_documents
            WHERE id = :document_id
              AND professional_profile_id = :profile_id
        """),
        {
            "document_id": document_id,
            "profile_id": profile["id"],
        },
    ).mappings().first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Verification document not found",
        )

    if document["submission_id"] is not None:
        raise HTTPException(
            status_code=409,
            detail="Submitted verification documents cannot be deleted",
        )

    try:
        supabase.storage.from_(
            "professional-verification-documents"
        ).remove([document["storage_path"]])

        db.execute(
            text("""
                DELETE FROM professional_verification_documents
                WHERE id = :document_id
                  AND professional_profile_id = :profile_id
                  AND submission_id IS NULL
            """),
            {
                "document_id": document_id,
                "profile_id": profile["id"],
            },
        )

        db.commit()

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete verification document",
        ) from exc

    return {
        "message": "Verification document deleted successfully",
        "document_id": document_id,
    }