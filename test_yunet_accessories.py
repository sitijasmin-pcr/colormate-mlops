import cv2
from pathlib import Path

root = Path(".")
model = root / "models/face_detection/face_detection_yunet_2023mar.onnx"

images = [
    root / "glasses-test.jpg",
    root / "no-glasses-test.jpg",
    root / "glasses-test-face-crop.jpg",
]

for path in images:
    print(f"\n===== {path.name} =====")

    image = cv2.imread(str(path))
    if image is None:
        print("GAGAL: gambar tidak bisa dibaca")
        continue

    h, w = image.shape[:2]

    detector = cv2.FaceDetectorYN_create(
        str(model),
        "",
        (w, h),
        0.6,
        0.3,
        5000
    )

    _, faces = detector.detect(image)

    print(f"Ukuran gambar: {w}x{h}")

    if faces is None or len(faces) == 0:
        print("Wajah tidak ditemukan")
        continue

    print(f"Jumlah wajah: {len(faces)}")

    for i, face in enumerate(faces):
        x, y, fw, fh = face[:4]
        confidence = face[-1]
        print(
            f"Wajah {i+1}: "
            f"x={x:.1f}, y={y:.1f}, "
            f"w={fw:.1f}, h={fh:.1f}, "
            f"confidence={confidence:.4f}"
        )
