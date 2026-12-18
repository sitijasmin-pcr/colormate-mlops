from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from backend.app.services.accessory_detection_service import predict_accessory
from backend.app.services.qualcomm_face_attribute_service import predict_face_attributes


PROJECT_ROOT = Path(__file__).resolve().parents[3]
YUNET_MODEL_PATH = (
    PROJECT_ROOT
    / "models"
    / "face_detection"
    / "face_detection_yunet_2023mar.onnx"
)

# Ignore tiny false-positive detections while retaining smaller real faces.
MIN_FACE_AREA_RATIO = 0.01
MIN_FACE_WIDTH_RATIO = 0.05
MIN_FACE_HEIGHT_RATIO = 0.05

MIN_BRIGHTNESS = 45
MAX_BRIGHTNESS = 210
MIN_BLUR_SCORE = 30
MIN_FACE_CONFIDENCE = 0.60
ACCESSORY_CROP_SCALE = 1.25
GLASSES_REJECTION_THRESHOLD = 0.90
FACE_MASK_ADVISORY_THRESHOLD = 0.90

_FACE_DETECTOR = None


def _get_face_detector():
    global _FACE_DETECTOR

    if _FACE_DETECTOR is not None:
        return _FACE_DETECTOR

    if not YUNET_MODEL_PATH.is_file():
        raise RuntimeError(
            f"YuNet model file not found: {YUNET_MODEL_PATH}"
        )

    if not hasattr(cv2, "FaceDetectorYN"):
        raise RuntimeError(
            "This OpenCV installation does not provide FaceDetectorYN."
        )

    _FACE_DETECTOR = cv2.FaceDetectorYN.create(
        str(YUNET_MODEL_PATH),
        "",
        (320, 320),
        0.60,
        0.30,
        5000,
    )

    if _FACE_DETECTOR is None:
        raise RuntimeError("YuNet face detector could not be initialized.")

    return _FACE_DETECTOR


def _base_result(accepted, face_count, issues, message):
    return {
        "accepted": accepted,
        "face_count": face_count,
        "issues": issues,
        "message": message,
        "accessory_check": "not_checked",
        "accessory_message": "Pemeriksaan kacamata belum dijalankan.",
        "face_detector": "YuNet",
        "face_attributes_check": "not_checked",
        "face_mask_assessment": "not_assessed",
        "face_mask_probability": None,
        "face_mask_threshold": FACE_MASK_ADVISORY_THRESHOLD,
        "face_attributes_model": "Qualcomm FaceAttribNet",
        "face_attributes_provider": None,
        "face_sunglasses_probability": None,
        "qualcomm_glasses_probability": None,
    }


def check_face_quality(image_bytes: bytes) -> dict:
    if not image_bytes:
        raise ValueError("Image file is empty.")

    image_array = np.frombuffer(image_bytes, dtype=np.uint8)
    image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    if image is None:
        raise ValueError("Unable to read image for face quality checking.")

    image_height, image_width = image.shape[:2]
    image_area = image_height * image_width

    if image_area <= 0:
        raise ValueError("Invalid image dimensions.")

    # Resize only the detector input to keep YuNet inference stable
    # across high-resolution webcam and uploaded images.
    detector_max_dimension = 800
    detector_scale = min(
        1.0,
        detector_max_dimension / max(image_width, image_height),
    )

    if detector_scale < 1.0:
        detector_width = max(1, int(round(image_width * detector_scale)))
        detector_height = max(1, int(round(image_height * detector_scale)))
        detector_image = cv2.resize(
            image,
            (detector_width, detector_height),
            interpolation=cv2.INTER_AREA,
        )
    else:
        detector_image = image
        detector_width = image_width
        detector_height = image_height

    detector = _get_face_detector()
    detector.setInputSize((detector_width, detector_height))

    _, detections = detector.detect(detector_image)

    # Map detection coordinates back to the original image.
    scale_x = image_width / detector_width
    scale_y = image_height / detector_height

    valid_faces = []

    if detections is not None:
        for detection in detections:
            x, y, width, height = map(float, detection[:4])

            x *= scale_x
            y *= scale_y
            width *= scale_x
            height *= scale_y

            confidence = float(detection[-1])

            area_ratio = (width * height) / image_area
            width_ratio = width / image_width
            height_ratio = height / image_height

            if confidence < MIN_FACE_CONFIDENCE:
                continue

            if area_ratio < MIN_FACE_AREA_RATIO:
                continue

            if width_ratio < MIN_FACE_WIDTH_RATIO:
                continue

            if height_ratio < MIN_FACE_HEIGHT_RATIO:
                continue

            valid_faces.append(
                {
                    "x": x,
                    "y": y,
                    "width": width,
                    "height": height,
                    "confidence": confidence,
                    "area_ratio": area_ratio,
                }
            )

    if len(valid_faces) == 0:
        return _base_result(
            False,
            0,
            [
                "Wajah tidak terdeteksi dengan jelas. "
                "Posisikan satu wajah menghadap kamera."
            ],
            "Wajah belum terdeteksi.",
        )

    if len(valid_faces) > 1:
        result = _base_result(
            False,
            len(valid_faces),
            [
                "Terdeteksi lebih dari satu wajah. "
                "Pastikan hanya satu orang di depan kamera."
            ],
            "Foto harus menampilkan satu wajah saja.",
        )
        result["detected_faces"] = len(valid_faces)
        return result

    face = valid_faces[0]

    x1 = max(0, int(round(face["x"])))
    y1 = max(0, int(round(face["y"])))
    x2 = min(image_width, int(round(face["x"] + face["width"])))
    y2 = min(image_height, int(round(face["y"] + face["height"])))

    if x2 <= x1 or y2 <= y1:
        return _base_result(
            False,
            0,
            ["Area wajah tidak valid. Silakan ambil foto ulang."],
            "Area wajah tidak dapat diperiksa.",
        )

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    face_gray = gray[y1:y2, x1:x2]

    if face_gray.size == 0:
        return _base_result(
            False,
            0,
            ["Area wajah tidak dapat dibaca. Silakan ambil foto ulang."],
            "Area wajah tidak dapat diperiksa.",
        )

    # Expand the YuNet face box slightly to include the eyeglass frame.
    center_x = face["x"] + face["width"] / 2
    center_y = face["y"] + face["height"] / 2
    crop_width = face["width"] * ACCESSORY_CROP_SCALE
    crop_height = face["height"] * ACCESSORY_CROP_SCALE

    accessory_x1 = max(0, int(round(center_x - crop_width / 2)))
    accessory_y1 = max(0, int(round(center_y - crop_height / 2)))
    accessory_x2 = min(
        image_width, int(round(center_x + crop_width / 2))
    )
    accessory_y2 = min(
        image_height, int(round(center_y + crop_height / 2))
    )

    accessory_crop = image[
        accessory_y1:accessory_y2,
        accessory_x1:accessory_x2,
    ]

    if accessory_crop.size == 0:
        return _base_result(
            False,
            0,
            ["Area pemeriksaan kacamata tidak valid. Silakan ambil foto ulang."],
            "Area aksesori tidak dapat diperiksa.",
        )

    accessory_rgb = cv2.cvtColor(accessory_crop, cv2.COLOR_BGR2RGB)
    accessory_result = predict_accessory(Image.fromarray(accessory_rgb))
    glasses_probability = accessory_result["probabilities"]["glasses"]
    glasses_detected = (
        glasses_probability >= GLASSES_REJECTION_THRESHOLD
    )

    # Qualcomm attributes are advisory only; they never reject a photo.
    face_attributes_result = None
    face_attributes_probabilities = None

    try:
        face_attributes_result = predict_face_attributes(accessory_rgb)
        face_attributes_probabilities = face_attributes_result["probabilities"]
        face_attributes_check = "available"
    except Exception as exc:
        face_attributes_check = "unavailable"
        print(
            "[FACE ATTRIBUTES] Qualcomm advisory unavailable: "
            f"{type(exc).__name__}: {exc}"
        )

    face_mask_probability = (
        face_attributes_probabilities["face_mask"]
        if face_attributes_probabilities is not None
        else None
    )
    face_mask_assessment = (
        "possible_mask"
        if face_mask_probability is not None
        and face_mask_probability >= FACE_MASK_ADVISORY_THRESHOLD
        else "not_detected"
        if face_mask_probability is not None
        else "unavailable"
    )

    brightness = float(np.mean(face_gray))
    blur_score = float(cv2.Laplacian(face_gray, cv2.CV_64F).var())
    face_area_ratio = float(face["area_ratio"])

    issues = []

    if glasses_detected:
        issues.append(
            "Kacamata terdeteksi. Lepaskan kacamata, lalu ambil foto ulang "
            "dengan area mata terlihat jelas."
        )

    if face_area_ratio < 0.04:
        issues.append("Wajah terlalu jauh. Dekatkan wajah ke kamera.")

    if brightness < MIN_BRIGHTNESS:
        issues.append(
            "Wajah terlalu gelap. Cari pencahayaan yang lebih terang."
        )
    elif brightness > MAX_BRIGHTNESS:
        issues.append(
            "Wajah terlalu terang. Hindari cahaya yang berlebihan."
        )

    if blur_score < MIN_BLUR_SCORE:
        issues.append(
            "Foto terlihat buram. Pegang kamera dengan stabil."
        )

    accepted = len(issues) == 0

    print(
        f"[FACE QUALITY] detector=YuNet, "
        f"confidence={face['confidence']:.3f}, "
        f"face_area={face_area_ratio:.4f}, "
        f"brightness={brightness:.2f}, "
        f"blur_score={blur_score:.2f}, "
        f"glasses_probability={glasses_probability:.4f}, "
        f"accessory_threshold={GLASSES_REJECTION_THRESHOLD:.2f}"
    )

    result = _base_result(
        accepted,
        1,
        issues,
        (
            "Foto memenuhi pemeriksaan kualitas awal."
            if accepted
            else "Foto belum memenuhi pemeriksaan kualitas."
        ),
    )

    result.update(
        {
            "face_area_ratio": round(face_area_ratio, 4),
            "brightness": round(brightness, 2),
            "blur_score": round(blur_score, 2),
            "face_confidence": round(face["confidence"], 4),
            "accessory_check": (
                "rejected" if glasses_detected else "passed"
            ),
            "accessory_message": (
                "Kacamata terdeteksi. Lepaskan kacamata dan ambil foto ulang."
                if glasses_detected
                else "Tidak terdeteksi kacamata pada pemeriksaan ini."
            ),
            "accessory_prediction": accessory_result["predicted_class"],
            "glasses_probability": round(glasses_probability, 4),
            "accessory_threshold": GLASSES_REJECTION_THRESHOLD,
            "accessory_model": accessory_result["model"],
            "accessory_checkpoint_epoch": accessory_result["checkpoint_epoch"],
            "accessory_crop_scale": ACCESSORY_CROP_SCALE,
            "face_attributes_check": face_attributes_check,
            "face_mask_assessment": face_mask_assessment,
            "face_mask_probability": (
                round(face_mask_probability, 4)
                if face_mask_probability is not None
                else None
            ),
            "face_mask_threshold": FACE_MASK_ADVISORY_THRESHOLD,
            "face_attributes_model": "Qualcomm FaceAttribNet",
            "face_attributes_provider": (
                face_attributes_result["provider"]
                if face_attributes_result is not None
                else None
            ),
            "face_sunglasses_probability": (
                round(face_attributes_probabilities["sunglasses"], 4)
                if face_attributes_probabilities is not None
                else None
            ),
            "qualcomm_glasses_probability": (
                round(face_attributes_probabilities["glasses"], 4)
                if face_attributes_probabilities is not None
                else None
            ),
        }
    )

    return result
