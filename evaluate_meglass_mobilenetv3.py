from pathlib import Path
import csv
import json
import time

import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from torchvision.models import mobilenet_v3_small

ROOT = Path(r"C:\Users\YASMIN\Documents\colormate-mlops")
IMAGE_ROOT = ROOT / "data/meglass/extracted/MeGlass_120x120"
MANIFEST = ROOT / "reports/experiments/meglass_split_manifest.csv"
CHECKPOINT = ROOT / "models/accessory_detector/meglass-mobilenetv3/best_model.pth"
OUTPUT_DIR = ROOT / "reports/experiments/meglass-mobilenetv3/test-evaluation"
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

class TestDataset(Dataset):
    def __init__(self):
        with MANIFEST.open("r", encoding="utf-8", newline="") as f:
            self.rows = [
                row for row in csv.DictReader(f)
                if row["split"] == "test"
            ]

        if not self.rows:
            raise RuntimeError("Test split kosong.")

        self.transform = transforms.Compose([
            transforms.ToTensor(),
            transforms.Normalize(
                mean=[0.485, 0.456, 0.406],
                std=[0.229, 0.224, 0.225]
            )
        ])

    def __len__(self):
        return len(self.rows)

    def __getitem__(self, index):
        row = self.rows[index]
        path = IMAGE_ROOT / row["filename"]

        with Image.open(path) as image:
            image = image.convert("RGB")

        return self.transform(image), int(row["label"]), row["filename"]


def main():
    if not CHECKPOINT.is_file():
        raise FileNotFoundError(CHECKPOINT)

    if not MANIFEST.is_file():
        raise FileNotFoundError(MANIFEST)

    if OUTPUT_DIR.exists():
        raise FileExistsError(
            f"Folder output sudah ada, tidak akan ditimpa: {OUTPUT_DIR}"
        )

    checkpoint = torch.load(
        CHECKPOINT,
        map_location="cpu",
        weights_only=True
    )
    config = checkpoint["config"]

    model = mobilenet_v3_small(weights=None)
    model.classifier[3] = nn.Linear(
        model.classifier[3].in_features,
        config["num_classes"]
    )
    model.load_state_dict(checkpoint["model_state_dict"])
    model = model.to(DEVICE)
    model.eval()

    dataset = TestDataset()
    loader = DataLoader(
        dataset,
        batch_size=config["batch_size"],
        shuffle=False,
        num_workers=0,
        pin_memory=(DEVICE.type == "cuda")
    )

    print("Device:", DEVICE)
    if DEVICE.type == "cuda":
        print("GPU:", torch.cuda.get_device_name(0))
    print("Checkpoint epoch:", checkpoint["epoch"])
    print("Test images:", len(dataset))
    print("Batch size:", config["batch_size"])

    targets = []
    predictions = []
    prediction_rows = []
    start = time.time()

    with torch.inference_mode():
        for batch_index, (images, labels, filenames) in enumerate(loader, 1):
            images = images.to(DEVICE, non_blocking=True)

            with torch.autocast(
                device_type="cuda",
                dtype=torch.float16,
                enabled=(DEVICE.type == "cuda")
            ):
                logits = model(images)

            batch_predictions = logits.argmax(dim=1).cpu().tolist()
            batch_targets = labels.tolist()

            targets.extend(batch_targets)
            predictions.extend(batch_predictions)

            for filename, target, prediction in zip(
                filenames, batch_targets, batch_predictions
            ):
                prediction_rows.append({
                    "filename": filename,
                    "actual": target,
                    "predicted": prediction,
                    "correct": int(target == prediction)
                })

            if batch_index % 20 == 0 or batch_index == len(loader):
                print(
                    f"Progress: {batch_index}/{len(loader)} batch",
                    flush=True
                )

    targets = np.asarray(targets)
    predictions = np.asarray(predictions)

    tn = int(np.sum((targets == 0) & (predictions == 0)))
    fp = int(np.sum((targets == 0) & (predictions == 1)))
    fn = int(np.sum((targets == 1) & (predictions == 0)))
    tp = int(np.sum((targets == 1) & (predictions == 1)))

    accuracy = (tp + tn) / len(targets)
    precision = tp / max(tp + fp, 1)
    recall = tp / max(tp + fn, 1)
    f1 = 2 * precision * recall / max(precision + recall, 1e-12)

    precision_no = tn / max(tn + fn, 1)
    recall_no = tn / max(tn + fp, 1)
    f1_no = (
        2 * precision_no * recall_no
        / max(precision_no + recall_no, 1e-12)
    )

    summary = {
        "experiment": config["experiment"],
        "checkpoint_epoch": checkpoint["epoch"],
        "checkpoint_validation_loss": checkpoint["val_loss"],
        "test_samples": len(targets),
        "accuracy": accuracy,
        "macro_precision": (precision_no + precision) / 2,
        "macro_recall": (recall_no + recall) / 2,
        "macro_f1": (f1_no + f1) / 2,
        "class_metrics": {
            "no_glasses": {
                "precision": precision_no,
                "recall": recall_no,
                "f1": f1_no
            },
            "glasses": {
                "precision": precision,
                "recall": recall,
                "f1": f1
            }
        },
        "confusion_matrix": {
            "tn": tn,
            "fp": fp,
            "fn": fn,
            "tp": tp
        },
        "evaluation_seconds": round(time.time() - start, 2)
    }

    OUTPUT_DIR.mkdir(parents=True, exist_ok=False)

    with (OUTPUT_DIR / "test_evaluation.json").open(
        "w", encoding="utf-8"
    ) as f:
        json.dump(summary, f, indent=2)

    with (OUTPUT_DIR / "test_predictions.csv").open(
        "w", encoding="utf-8", newline=""
    ) as f:
        writer = csv.DictWriter(
            f,
            fieldnames=["filename", "actual", "predicted", "correct"]
        )
        writer.writeheader()
        writer.writerows(prediction_rows)

    with (OUTPUT_DIR / "confusion_matrix.csv").open(
        "w", encoding="utf-8", newline=""
    ) as f:
        writer = csv.writer(f)
        writer.writerow(["actual/predicted", "no_glasses", "glasses"])
        writer.writerow(["no_glasses", tn, fp])
        writer.writerow(["glasses", fn, tp])

    print("\n=== HASIL TEST SET ===")
    print(json.dumps(summary, indent=2))
    print("\nOutput:", OUTPUT_DIR)


if __name__ == "__main__":
    main()
