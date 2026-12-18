import cv2
import numpy as np
import onnxruntime as ort
from pathlib import Path

root = Path(".")
face_model = root / "models/face_detection/face_detection_yunet_2023mar.onnx"
attribute_model = root / "models/accessory_detector/qualcomm-face-attributes/face_attrib_net-onnx-float/face_attrib_net_onnx/face_attrib_net.onnx"

session = ort.InferenceSession(str(attribute_model), providers=["CPUExecutionProvider"])
detector = cv2.FaceDetectorYN_create(str(face_model), "", (320, 320), 0.6, 0.3, 5000)

images = ["glasses-test.jpg", "no-glasses-test.jpg"]
factors = [1.0, 1.25, 1.5, 1.75, 2.0]

for filename in images:
    print(f"\n===== {filename} =====")
    image = cv2.imread(filename)
    h, w = image.shape[:2]

    detector.setInputSize((w, h))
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
        right = min(w, int(cx + side / 2))
        bottom = min(h, int(cy + side / 2))

        crop = image[top:bottom, left:right]
        rgb = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)
        resized = cv2.resize(rgb, (128, 128))
        tensor = resized.astype(np.float32) / 255.0
        tensor = np.transpose(tensor, (2, 0, 1))[None, ...]

        output = session.run(["probability"], {"image": tensor})[0][0]

        print(
            f"Crop {factor:.2f}x | "
            f"Glasses={output[2]:.4f} | "
            f"Mask={output[3]:.4f} | "
            f"Sunglasses={output[4]:.4f}"
        )
