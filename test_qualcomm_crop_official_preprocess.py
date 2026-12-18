import sys
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort
import torch
from PIL import Image

ROOT = Path(r"C:\Users\YASMIN\Documents\colormate-mlops")
QUALCOMM_DIR = ROOT / "models/accessory_detector/qualcomm-face-attributes"

sys.path.insert(0, str(QUALCOMM_DIR))
from image_processing import app_to_net_image_inputs, resize_pad

FACE_MODEL = ROOT / "models/face_detection/face_detection_yunet_2023mar.onnx"
ATTRIBUTE_MODEL = (
    QUALCOMM_DIR
    / "face_attrib_net-onnx-float"
    / "face_attrib_net_onnx"
    / "face_attrib_net.onnx"
)

IMAGES = ["glasses-test.jpg", "no-glasses-test.jpg"]
FACTORS = [1.0, 1.25, 1.5, 1.75, 2.0]
LABELS = [
    "Left eye",
    "Right eye",
    "Glasses",
    "Face mask",
    "Sunglasses",
]

session = ort.InferenceSession(
    str(ATTRIBUTE_MODEL),
    providers=["CPUExecutionProvider"],
)

detector = cv2.FaceDetectorYN_create(
    str(FACE_MODEL), "", (320, 320), 0.6, 0.3, 5000
)

print("Preprocessing: Qualcomm official image_processing.py")
print("Runtime:", ort.__version__)
print("Provider:", session.get_providers())

for filename in IMAGES:
    image_path = ROOT / filename
    image = cv2.imread(str(image_path))

    print(f"\n===== {filename} =====")

    if image is None:
        print("GAGAL: gambar tidak dapat dibaca")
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

    print(
        f"Face bbox: x={x:.1f}, y={y:.1f}, "
        f"w={fw:.1f}, h={fh:.1f}, "
        f"confidence={face[-1]:.4f}"
    )

    for factor in FACTORS:
        side = int(max(fw, fh) * factor)

        left = max(0, int(cx - side / 2))
        top = max(0, int(cy - side / 2))
        right = min(width, int(cx + side / 2))
        bottom = min(height, int(cy + side / 2))

        crop_bgr = image[top:bottom, left:right]

        if crop_bgr.size == 0:
            print(f"Crop {factor:.2f}x: crop kosong")
            continue

        crop_rgb = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2RGB)
        pil_image = Image.fromarray(crop_rgb)

        tensor = app_to_net_image_inputs(pil_image)[1]

        if tuple(tensor.shape[-2:]) != (128, 128):
            tensor = resize_pad(tensor, (128, 128))[0]

        input_array = tensor.detach().cpu().numpy().astype(np.float32)

        probabilities = session.run(
            ["probability"],
            {"image": input_array},
        )[0][0]

        print(
            f"\nCrop {factor:.2f}x "
            f"(actual {right-left}x{bottom-top})"
        )

        for label, probability in zip(LABELS, probabilities):
            print(f"  {label:12s}: {probability:.4f}")
