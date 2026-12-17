from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from backend.app.config import settings
from backend.app.services.image_service import validate_image
from backend.app.services.face_quality_service import check_face_quality
from backend.app.services.model_service import predict_image
from backend.app.services.catalog_recommendation_service import (
    get_catalog_makeup_recommendations,
)


router = APIRouter()


@router.get("/")
def root():
    return {
        "message": "Welcome to ColorMate API!",
        "project": "ColorMate MLOps",
        "version": settings.APP_VERSION,
        "status": "running",
    }


@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": settings.APP_NAME,
    }


@router.post("/api/v1/analyze/upload")
async def upload_customer_photo(
    file: UploadFile = File(...),
    processing_consent: bool = Form(...),
    storage_consent: bool = Form(False),
    consent_version: str = Form(...),
):
    """
    Validate photo quality before running personal color inference.
    Photos are processed in memory and are not stored.
    """

    if not processing_consent:
        raise HTTPException(
            status_code=403,
            detail="Photo processing consent is required.",
        )

    if not consent_version.strip():
        raise HTTPException(
            status_code=400,
            detail="Consent version is required.",
        )

    try:
        image_bytes = await file.read(5 * 1024 * 1024 + 1)

        image_info = validate_image(image_bytes)

        # Step 1: Check face quality before AI classification.
        face_quality = check_face_quality(image_bytes)

        if not face_quality["accepted"]:
            issues = face_quality.get("issues", [])
            message = " ".join(issues)

            raise HTTPException(
                status_code=422,
                detail=message or "Foto belum memenuhi pemeriksaan kualitas.",
            )

        # Step 2: Run ResNet18 only after photo quality passes.
        prediction = predict_image(image_bytes)

        # Step 3: Generate makeup recommendations.
        makeup_recommendations = get_catalog_makeup_recommendations(
            prediction["predicted_class"]
        )

        return {
            "status": "success",
            "message": "Photo analyzed successfully.",
            "image": image_info,
            "face_quality": face_quality,
            "analysis": prediction,
            "makeup_recommendations": makeup_recommendations,
            "consent": {
                "processing_consent": processing_consent,
                "storage_consent": storage_consent,
                "consent_version": consent_version,
            },
            "storage_status": "not_stored",
            "disclaimer": (
                "Experimental AI prediction. "
                "This result is not a definitive personal color assessment."
            ),
        }

    except ValueError as error:
        status_code = (
            413 if "size must not exceed" in str(error) else 400
        )

        raise HTTPException(
            status_code=status_code,
            detail=str(error),
        )

    except HTTPException:
        raise

    except Exception as error:
        print(f"ColorMate inference error: {error}")

        raise HTTPException(
            status_code=500,
            detail="The image could not be analyzed. Please try again.",
        )

    finally:
        await file.close()
@router.post("/api/v1/face-quality/live-check")
async def live_face_quality_check(
    file: UploadFile = File(...),
    processing_consent: bool = Form(...),
):
    """
    Check face quality and accessories for live camera preview.
    Frames are processed in memory and are not stored.
    """

    if not processing_consent:
        raise HTTPException(
            status_code=403,
            detail="Photo processing consent is required.",
        )

    try:
        image_bytes = await file.read(5 * 1024 * 1024 + 1)

        validate_image(image_bytes)
        face_quality = check_face_quality(image_bytes)

        return {
            "status": "success",
            "face_quality": face_quality,
            "processing": "live_preview",
            "storage_status": "not_stored",
        }

    except ValueError as error:
        status_code = (
            413 if "size must not exceed" in str(error) else 400
        )
        raise HTTPException(
            status_code=status_code,
            detail=str(error),
        )

    except Exception as error:
        print(f"Live face quality check error: {error}")
        raise HTTPException(
            status_code=500,
            detail="Live camera frame could not be checked.",
        )

    finally:
        await file.close()
