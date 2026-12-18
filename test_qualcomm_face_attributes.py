import cv2
import numpy as np
import onnxruntime as ort
import time
from pathlib import Path

root = Path(".")
face_model = root / "models/face_detection/face_detection_yunet_2023mar.onnx"
attribute_model = (
    root / "models/accessory_detector/qualcomm-face-attributes/"
    "face_attrib_net-onnx-float/face_attrib_net_onnx/face_attrib_net.onnx"
)

images = [
    root / "glasses-test.jpg",
    root / "no-glasses-test.jpg",
    root / "glasses-test-face-crop.jpg",
]

labels = [
    "Left eye open",
    "Right eye open",
    "Eyeglasses",
    "Face mask",
    "Sunglasses",
]

session = ort.InferenceSession(
    str(attribute_model),
    providers=["CPUExecutionProvider"]
)

detector_model = cv2.FaceDetectorYN_create(
    str(face_model), "", (320, 320), 0.6, 0.3, 5000
)

for path in images:
    print(f"\n===== {path.name} =====")

    image = cv2.imread(str(path))
    if image is None:
        print("Gambar gagal dibaca")
        continue

    h, w = image.shape[:2]
    detector_model.setInputSize((w, h))
    _, faces = detector_model.detect(image)

    if faces is None or len(faces) == 0:
        print("Wajah tidak ditemukan")
        continue

    face = faces[np.argmax(faces[:, -1])]
    x, y, fw, fh = face[:4]

    # Crop wajah dengan sedikit ruang tambahan.
    side = int(max(fw, fh) * 1.25)
    cx = x + fw / 2
    cy = y + fh / 2

    left = max(0, int(cx - side / 2))
    top = max(0, int(cy - side / 2))
    right = min(w, int(cx + side / 2))
    bottom = min(h, int(cy + side / 2))

    crop = image[top:bottom, left:right]

    if crop.size == 0:
        print("Crop wajah kosong")
        continue

    rgb = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)
    resized = cv2.resize(rgb, (128, 128))
    tensor = resized.astype(np.float32) / 255.0
    tensor = np.transpose(tensor, (2, 0, 1))[None, ...]

    start = time.perf_counter()
    output = session.run(["probability"], {"image": tensor})[0]
    elapsed = (time.perf_counter() - start) * 1000

    print(f"Crop wajah: {crop.shape[1]}x{crop.shape[0]}")
    print(f"YuNet confidence: {face[-1]:.4f}")
    print(f"Inference: {elapsed:.2f} ms")
    print("Attribute probabilities:")

    for label, probability in zip(labels, output[0]):
        print(f"  {label:18s}: {probability:.4f} ({probability*100:.2f}%)")
