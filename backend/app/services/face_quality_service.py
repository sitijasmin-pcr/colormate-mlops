from io import BytesIO

import cv2
import numpy as np


FACE_CASCADE = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)


def check_face_quality(image_bytes: bytes) -> dict:
    """
    Check face presence, face count, face size, blur, and lighting.
    This is an initial computer-vision quality gate, not an
    accessory detector.
    """

    if FACE_CASCADE.empty():
        raise RuntimeError("OpenCV face detection model could not be loaded.")

    image_array = np.frombuffer(image_bytes, dtype=np.uint8)
    image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

    if image is None:
        raise ValueError("Unable to read image for face quality checking.")

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    faces = FACE_CASCADE.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(60, 60),
    )

    issues = []

    if len(faces) == 0:
        return {
            "accepted": False,
            "face_count": 0,
            "issues": ["Wajah tidak terdeteksi. Posisikan wajah menghadap kamera."],
            "message": "Wajah belum terdeteksi.",
            "accessory_check": "not_implemented",
        }

    if len(faces) > 1:
        return {
            "accepted": False,
            "face_count": int(len(faces)),
            "issues": ["Terdeteksi lebih dari satu wajah. Pastikan hanya satu orang di depan kamera."],
            "message": "Foto harus menampilkan satu wajah saja.",
            "accessory_check": "not_implemented",
        }

    x, y, width, height = faces[0]
    face_area_ratio = (width * height) / (image.shape[0] * image.shape[1])

    face_gray = gray[y:y + height, x:x + width]

    brightness = float(np.mean(face_gray))
    blur_score = float(cv2.Laplacian(face_gray, cv2.CV_64F).var())

    print(
        f"[FACE QUALITY] face_area={face_area_ratio:.4f}, "
        f"brightness={brightness:.2f}, blur_score={blur_score:.2f}"
    )

    if face_area_ratio < 0.08:
        issues.append("Wajah terlalu jauh. Dekatkan wajah ke kamera.")

    if brightness < 45:
        issues.append("Wajah terlalu gelap. Cari pencahayaan yang lebih terang.")

    elif brightness > 210:
        issues.append("Wajah terlalu terang. Hindari cahaya yang berlebihan.")

    if blur_score < 35:
        issues.append("Foto terlihat buram. Pegang kamera dengan stabil.")

    accepted = len(issues) == 0

    return {
        "accepted": accepted,
        "face_count": 1,
        "face_area_ratio": round(float(face_area_ratio), 4),
        "brightness": round(brightness, 2),
        "blur_score": round(blur_score, 2),
        "issues": issues,
        "message": (
            "Foto memenuhi pemeriksaan awal."
            if accepted
            else "Foto belum memenuhi pemeriksaan kualitas."
        ),
        "accessory_check": "not_implemented",
    }

