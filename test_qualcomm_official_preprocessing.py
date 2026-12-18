import cv2
import numpy as np
import onnxruntime as ort
from pathlib import Path

ROOT = Path(".")
FACE_MODEL = ROOT / "models/face_detection/face_detection_yunet_2023mar.onnx"
ATTRIBUTE_MODEL = ROOT / "models/accessory_detector/qualcomm-face-attributes/face_attrib_net-onnx-float/face_attrib_net_onnx/face_attrib_net.onnx"

def official_resize_pad(rgb, size=128):
    height, width = rgb.shape[:2]

    scale = min(size / height, size / width)
    new_height = int(height * scale)
    new_width = int(width * scale)

    resized = cv2.resize(
        rgb,
        (new_width, new_height),
        interpolation=cv2.INTER_LINEAR
    )

    canvas = np.zeros((size, size, 3), dtype=np.uint8)

    top = (size - new_height) // 2
    left = (size - new_width) // 2

    canvas[top:top + new_height, left:left + new_width] = resized

    tensor = canvas.astype(np.float32) / 255.0
    tensor = np.transpose(tensor, (2, 0, 1))[None, ...]

    return tensor

session = ort.InferenceSession(
    str(ATTRIBUTE_MODEL),
    providers=["CPUExecutionProvider"]
)

detector = cv2.FaceDetectorYN_create(
    str(FACE_MODEL), "", (320, 320), 0.6, 0.3, 5000
)

images = ["glasses-test.jpg", "no-glasses-test.jpg"]
factors = [1.0, 1.25, 1.5, 1.75, 2.0]

for filename in images:
    print(f"\n===== {filename} =====")

    image = cv2.imread(filename)
    if image is None:
        print("Gambar tidak ditemukan")
        continue

    height, width = image.shape[:2]
    detector.setInputSize((width, height))
    _, faces = detector.detect(image)

    if faces is None or len(faces) == 0:
        print("Wajah tidak ditemukan")
        continue

    face = faces[np.argmax(faces[:, -1])]
    x, y, fw, fh = face[:4]
    cx, cy = x + fw / 2, y + fh / 2

    for factor in factors:
        side = int(max(fw, fh) * factor)

        left = max(0, int(cx - side / 2))
        top = max(0, int(cy - side / 2))
        right = min(width, int(cx + side / 2))
        bottom = min(height, int(cy + side / 2))

        crop = image[top:bottom, left:right]
        rgb = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)

        tensor = official_resize_pad(rgb)

        output = session.run(
            ["probability"],
            {"image": tensor}
        )[0][0]

        print(
            f"Crop {factor:.2f}x | "
            f"Glasses={output[2]:.4f} | "
            f"Mask={output[3]:.4f} | "
            f"Sunglasses={output[4]:.4f}"
        )
