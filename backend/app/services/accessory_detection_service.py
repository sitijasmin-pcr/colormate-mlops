from functools import lru_cache
from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image
from torchvision import transforms
from torchvision.models import mobilenet_v3_small


ROOT = Path(__file__).resolve().parents[3]
CHECKPOINT_PATH = (
    ROOT
    / "models"
    / "accessory_detector"
    / "meglass-mobilenetv3"
    / "best_model.pth"
)

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

IMAGE_TRANSFORM = transforms.Compose([
    transforms.Resize((120, 120)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225],
    ),
])


@lru_cache(maxsize=1)
def load_accessory_model():
    """Load the MeGlass MobileNetV3-Small checkpoint once."""

    if not CHECKPOINT_PATH.exists():
        raise FileNotFoundError(
            f"Accessory checkpoint not found: {CHECKPOINT_PATH}"
        )

    checkpoint = torch.load(
        CHECKPOINT_PATH,
        map_location="cpu",
        weights_only=True,
    )

    config = checkpoint["config"]
    class_names = config["class_names"]

    if config["architecture"] != "mobilenet_v3_small":
        raise ValueError("Unexpected accessory model architecture.")

    if config["input_size"] != 120:
        raise ValueError("Unexpected accessory model input size.")

    if class_names != ["no_glasses", "glasses"]:
        raise ValueError("Unexpected accessory class order.")

    model = mobilenet_v3_small(weights=None)
    model.classifier[3] = nn.Linear(
        model.classifier[3].in_features,
        config["num_classes"],
    )

    model.load_state_dict(checkpoint["model_state_dict"])
    model = model.to(DEVICE)
    model.eval()

    return model, class_names, checkpoint


def predict_accessory(face_crop: Image.Image) -> dict:
    """
    Predict glasses presence from a cropped face image.

    This function returns model evidence only. It does not make
    an automatic photo acceptance or rejection decision.
    """

    if not isinstance(face_crop, Image.Image):
        raise TypeError("face_crop must be a PIL Image.")

    image = face_crop.convert("RGB")
    image_tensor = IMAGE_TRANSFORM(image).unsqueeze(0).to(DEVICE)

    model, class_names, checkpoint = load_accessory_model()

    with torch.inference_mode():
        logits = model(image_tensor)
        probabilities = torch.softmax(logits, dim=1)
        confidence, predicted_index = probabilities.max(dim=1)

    class_index = int(predicted_index.item())

    return {
        "predicted_class": class_names[class_index],
        "class_index": class_index,
        "confidence_score": float(confidence.item()),
        "probabilities": {
            class_names[index]: float(probabilities[0, index].item())
            for index in range(len(class_names))
        },
        "model": "MobileNetV3-Small",
        "experiment": checkpoint["config"]["experiment"],
        "checkpoint_epoch": int(checkpoint["epoch"]),
        "device": str(DEVICE),
        "decision_status": "advisory_only",
    }
