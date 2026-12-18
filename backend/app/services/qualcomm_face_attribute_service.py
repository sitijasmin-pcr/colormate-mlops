from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort


PROJECT_ROOT = Path(__file__).resolve().parents[3]

MODEL_PATH = (
    PROJECT_ROOT
    / "models"
    / "accessory_detector"
    / "qualcomm-face-attributes"
    / "face_attrib_net-onnx-float"
    / "face_attrib_net_onnx"
    / "face_attrib_net.onnx"
)

MODEL_INPUT_SIZE = 128

ATTRIBUTE_NAMES = (
    "left_eye_openness",
    "right_eye_openness",
    "glasses",
    "face_mask",
    "sunglasses",
)


@lru_cache(maxsize=1)
def _get_session():
    if not MODEL_PATH.is_file():
        raise FileNotFoundError(
            f"Qualcomm face attribute model not found: {MODEL_PATH}"
        )

    session = ort.InferenceSession(
        str(MODEL_PATH),
        providers=["CPUExecutionProvider"],
    )

    inputs = session.get_inputs()
    outputs = session.get_outputs()

    if len(inputs) != 1 or inputs[0].shape != [1, 3, 128, 128]:
        raise RuntimeError("Unexpected Qualcomm model input specification.")

    if len(outputs) != 1 or outputs[0].shape != [1, 5]:
        raise RuntimeError("Unexpected Qualcomm model output specification.")

    return session


def _preprocess_rgb(rgb_image: np.ndarray) -> np.ndarray:
    if not isinstance(rgb_image, np.ndarray):
        raise TypeError("Input image must be a NumPy RGB array.")

    if rgb_image.ndim != 3 or rgb_image.shape[2] != 3:
        raise ValueError("Input image must have three RGB channels.")

    if rgb_image.size == 0:
        raise ValueError("Input face crop is empty.")

    if rgb_image.dtype != np.uint8:
        raise TypeError("Input RGB image must use uint8 values.")

    height, width = rgb_image.shape[:2]

    scale = min(
        MODEL_INPUT_SIZE / height,
        MODEL_INPUT_SIZE / width,
    )

    new_height = max(1, int(height * scale))
    new_width = max(1, int(width * scale))

    resized = cv2.resize(
        rgb_image,
        (new_width, new_height),
        interpolation=cv2.INTER_LINEAR,
    )

    canvas = np.zeros(
        (MODEL_INPUT_SIZE, MODEL_INPUT_SIZE, 3),
        dtype=np.uint8,
    )

    top = (MODEL_INPUT_SIZE - new_height) // 2
    left = (MODEL_INPUT_SIZE - new_width) // 2

    canvas[
        top:top + new_height,
        left:left + new_width,
    ] = resized

    tensor = canvas.astype(np.float32) / 255.0
    tensor = np.transpose(tensor, (2, 0, 1))[None, ...]

    return np.ascontiguousarray(tensor, dtype=np.float32)


def predict_face_attributes(rgb_image: np.ndarray) -> dict:
    session = _get_session()
    input_tensor = _preprocess_rgb(rgb_image)

    input_name = session.get_inputs()[0].name
    output_name = session.get_outputs()[0].name

    output = session.run(
        [output_name],
        {input_name: input_tensor},
    )[0]

    probabilities = np.asarray(output, dtype=np.float32)

    if probabilities.shape != (1, 5):
        raise RuntimeError("Qualcomm model returned an unexpected output shape.")

    probabilities = probabilities[0]

    if not np.all(np.isfinite(probabilities)):
        raise RuntimeError("Qualcomm model returned non-finite probabilities.")

    if np.any(probabilities < 0.0) or np.any(probabilities > 1.0):
        raise RuntimeError("Qualcomm model returned values outside [0, 1].")

    values = {
        name: float(probability)
        for name, probability in zip(
            ATTRIBUTE_NAMES,
            probabilities,
            strict=True,
        )
    }

    return {
        "probabilities": values,
        "model": "Qualcomm FaceAttribNet",
        "input_size": MODEL_INPUT_SIZE,
        "provider": session.get_providers()[0],
        "decision_status": "advisory_only",
    }