import os

from functools import lru_cache
from io import BytesIO
from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image
from torchvision import transforms
from torchvision.models import resnet18


ROOT = Path(__file__).resolve().parents[3]

DEFAULT_CHECKPOINT_PATH = (
    ROOT / "models"
    / "checkpoints"
    / "colormate_resnet18_experiment03.pt"
)

CHECKPOINT_PATH = Path(
    os.getenv(
        "COLORMATE_CHECKPOINT_PATH",
        str(DEFAULT_CHECKPOINT_PATH),
    )
)

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

EXPECTED_CLASS_NAMES = [
    "autumn_deep",
    "autumn_soft",
    "autumn_warm",
    "spring_bright",
    "spring_light",
    "spring_warm",
    "summer_cool",
    "summer_light",
    "summer_soft",
    "winter_bright",
    "winter_cool",
    "winter_deep",
]

IMAGE_TRANSFORM = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=(0.485, 0.456, 0.406),
        std=(0.229, 0.224, 0.225),
    ),
])


@lru_cache(maxsize=1)
def load_model():
    """Load the ColorMate ResNet18 Experiment 03 checkpoint once."""

    if not CHECKPOINT_PATH.exists():
        raise FileNotFoundError(
            f"Checkpoint not found: {CHECKPOINT_PATH}"
        )

    checkpoint = torch.load(
        CHECKPOINT_PATH,
        map_location=DEVICE,
        weights_only=True,
    )

    if checkpoint.get("experiment") != "resnet18_experiment03":
        raise ValueError("Unexpected checkpoint experiment.")

    if checkpoint.get("architecture") != "resnet18":
        raise ValueError("Unexpected model architecture.")

    class_names = checkpoint["class_names"]
    num_classes = checkpoint["num_classes"]

    if num_classes != len(EXPECTED_CLASS_NAMES):
        raise ValueError("Unexpected number of classes.")

    if class_names != EXPECTED_CLASS_NAMES:
        raise ValueError(
            "Checkpoint class names or their order do not match."
        )

    if len(class_names) != num_classes:
        raise ValueError(
            "Checkpoint class names do not match num_classes."
        )

    config = checkpoint.get("config", {})
    dropout_rate = float(config.get("dropout_rate", 0.4))

    if not 0.0 <= dropout_rate < 1.0:
        raise ValueError("Invalid dropout rate in checkpoint config.")

    model = resnet18(weights=None)

    model.fc = nn.Sequential(
        nn.Dropout(p=dropout_rate),
        nn.Linear(model.fc.in_features, num_classes),
    )

    model.load_state_dict(
        checkpoint["model_state_dict"],
        strict=True,
    )

    model = model.to(DEVICE)
    model.eval()

    return model, class_names, checkpoint


def predict_image(image_bytes: bytes) -> dict:
    """Run ResNet18 inference on an uploaded image."""

    model, class_names, checkpoint = load_model()

    with Image.open(BytesIO(image_bytes)) as image:
        image = image.convert("RGB")
        image_tensor = IMAGE_TRANSFORM(image).unsqueeze(0)

    image_tensor = image_tensor.to(DEVICE)

    with torch.inference_mode():
        logits = model(image_tensor)
        probabilities = torch.softmax(logits, dim=1)

        confidence, predicted_index = probabilities.max(dim=1)

    class_index = int(predicted_index.item())
    predicted_class = class_names[class_index]

    return {
        "predicted_class": predicted_class,
        "season": predicted_class.split("_")[0],
        "confidence_score": float(confidence.item()),
        "class_index": class_index,
        "model": "ResNet18",
        "experiment": checkpoint["experiment"],
        "checkpoint_epoch": int(checkpoint["epoch"]),
        "device": str(DEVICE),
    }