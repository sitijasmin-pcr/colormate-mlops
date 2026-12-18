from pathlib import Path
import csv
import json
import random
import time

import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from torchvision.models import mobilenet_v3_small, MobileNet_V3_Small_Weights


ROOT = Path(r"C:\Users\YASMIN\Documents\colormate-mlops")
IMAGE_ROOT = ROOT / "data/meglass/extracted/MeGlass_120x120"
MANIFEST = ROOT / "reports/experiments/meglass_split_manifest.csv"
EXPERIMENT_DIR = ROOT / "reports/experiments/meglass-mobilenetv3"
MODEL_DIR = ROOT / "models/accessory_detector/meglass-mobilenetv3"
CONFIG_PATH = EXPERIMENT_DIR / "training_config.json"

with CONFIG_PATH.open("r", encoding="utf-8") as f:
    config = json.load(f)

SEED = config["seed"]
BATCH_SIZE = config["batch_size"]
MAX_EPOCHS = config["max_epochs"]
PATIENCE = config["early_stopping_patience"]
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

random.seed(SEED)
np.random.seed(SEED)
torch.manual_seed(SEED)
if torch.cuda.is_available():
    torch.cuda.manual_seed_all(SEED)

torch.backends.cudnn.benchmark = True
torch.set_num_threads(4)


class MeGlassDataset(Dataset):
    def __init__(self, split):
        with MANIFEST.open("r", encoding="utf-8", newline="") as f:
            self.rows = [
                row for row in csv.DictReader(f)
                if row["split"] == split
            ]

        if not self.rows:
            raise RuntimeError(f"Dataset split kosong: {split}")

        if split == "train":
            self.transform = transforms.Compose([
                transforms.RandomHorizontalFlip(p=0.5),
                transforms.ColorJitter(
                    brightness=0.12,
                    contrast=0.12,
                    saturation=0.10,
                    hue=0.02
                ),
                transforms.ToTensor(),
                transforms.Normalize(
                    mean=[0.485, 0.456, 0.406],
                    std=[0.229, 0.224, 0.225]
                )
            ])
        else:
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
        image_path = IMAGE_ROOT / row["filename"]

        with Image.open(image_path) as image:
            image = image.convert("RGB")

        return self.transform(image), int(row["label"])


def calculate_metrics(all_targets, all_predictions):
    targets = np.asarray(all_targets)
    predictions = np.asarray(all_predictions)

    tp = int(np.sum((targets == 1) & (predictions == 1)))
    tn = int(np.sum((targets == 0) & (predictions == 0)))
    fp = int(np.sum((targets == 0) & (predictions == 1)))
    fn = int(np.sum((targets == 1) & (predictions == 0)))

    accuracy = (tp + tn) / max(tp + tn + fp + fn, 1)
    precision = tp / max(tp + fp, 1)
    recall = tp / max(tp + fn, 1)
    f1 = 2 * precision * recall / max(precision + recall, 1e-12)

    return {
        "accuracy": accuracy,
        "precision_glasses": precision,
        "recall_glasses": recall,
        "f1_glasses": f1,
        "tn": tn,
        "fp": fp,
        "fn": fn,
        "tp": tp
    }


def run_epoch(model, loader, criterion, optimizer=None, scaler=None):
    training = optimizer is not None
    model.train(training)

    total_loss = 0.0
    total_samples = 0
    all_targets = []
    all_predictions = []
    num_batches = len(loader)
    epoch_start = time.time()

    for batch_index, (images, labels) in enumerate(loader, start=1):
        images = images.to(DEVICE, non_blocking=True)
        labels = labels.to(DEVICE, non_blocking=True)

        if training:
            optimizer.zero_grad(set_to_none=True)

        with torch.set_grad_enabled(training):
            with torch.autocast(
                device_type="cuda",
                dtype=torch.float16,
                enabled=(DEVICE.type == "cuda")
            ):
                outputs = model(images)
                loss = criterion(outputs, labels)

            if training:
                scaler.scale(loss).backward()
                scaler.step(optimizer)
                scaler.update()

        batch_weights = criterion.weight[labels] if criterion.weight is not None else torch.ones_like(labels, dtype=torch.float32)
        loss_denominator = batch_weights.sum().item()
        total_loss += loss.item() * loss_denominator
        total_samples += loss_denominator

        predictions = outputs.argmax(dim=1)
        all_targets.extend(labels.detach().cpu().tolist())
        all_predictions.extend(predictions.detach().cpu().tolist())

        if batch_index % 20 == 0 or batch_index == num_batches:
            elapsed = time.time() - epoch_start
            print(f"  Progress: {batch_index}/{num_batches} batch | {elapsed:.1f} detik", flush=True)

    metrics = calculate_metrics(all_targets, all_predictions)
    metrics["loss"] = total_loss / max(total_samples, 1)
    return metrics


def main():
    EXPERIMENT_DIR.mkdir(parents=True, exist_ok=True)
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    protected_outputs = [
        EXPERIMENT_DIR / "training_history.csv",
        EXPERIMENT_DIR / "training_summary.json",
        MODEL_DIR / "best_model.pth",
        MODEL_DIR / "last_model.pth"
    ]
    existing_outputs = [str(p) for p in protected_outputs if p.exists()]
    if existing_outputs:
        raise FileExistsError(
            "Training dihentikan agar hasil lama tidak tertimpa: "
            + ", ".join(existing_outputs)
        )

    if DEVICE.type != "cuda":
        raise RuntimeError("CUDA tidak tersedia. Training dihentikan.")

    print("Device:", DEVICE)
    print("GPU:", torch.cuda.get_device_name(0))
    print("PyTorch:", torch.__version__)
    print("Batch size:", BATCH_SIZE)
    print("Max epochs:", MAX_EPOCHS)

    train_dataset = MeGlassDataset("train")
    val_dataset = MeGlassDataset("validation")

    train_loader = DataLoader(
        train_dataset,
        batch_size=BATCH_SIZE,
        shuffle=True,
        num_workers=config["num_workers"],
        pin_memory=True
    )
    val_loader = DataLoader(
        val_dataset,
        batch_size=BATCH_SIZE,
        shuffle=False,
        num_workers=config["num_workers"],
        pin_memory=True
    )

    model = mobilenet_v3_small(
        weights=MobileNet_V3_Small_Weights.DEFAULT
    )
    model.classifier[3] = nn.Linear(
        model.classifier[3].in_features,
        config["num_classes"]
    )
    model = model.to(DEVICE)

    class_weights = torch.tensor(
        config["class_weights"],
        dtype=torch.float32,
        device=DEVICE
    )
    criterion = nn.CrossEntropyLoss(weight=class_weights)

    optimizer = torch.optim.AdamW(
        model.parameters(),
        lr=config["learning_rate"],
        weight_decay=config["weight_decay"]
    )

    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(
        optimizer,
        mode="min",
        factor=0.5,
        patience=2,
        min_lr=1e-6
    )

    scaler = torch.amp.GradScaler(
        "cuda",
        enabled=True
    )

    history_path = EXPERIMENT_DIR / "training_history.csv"
    best_path = MODEL_DIR / "best_model.pth"
    last_path = MODEL_DIR / "last_model.pth"

    fields = [
        "epoch", "train_loss", "train_accuracy",
        "val_loss", "val_accuracy", "val_precision_glasses",
        "val_recall_glasses", "val_f1_glasses",
        "tn", "fp", "fn", "tp", "learning_rate",
        "epoch_seconds"
    ]

    best_val_loss = float("inf")
    best_epoch = 0
    epochs_without_improvement = 0

    with history_path.open("w", newline="", encoding="utf-8") as history_file:
        writer = csv.DictWriter(history_file, fieldnames=fields)
        writer.writeheader()

        for epoch in range(1, MAX_EPOCHS + 1):
            epoch_start = time.time()

            train_metrics = run_epoch(
                model, train_loader, criterion,
                optimizer=optimizer, scaler=scaler
            )
            val_metrics = run_epoch(
                model, val_loader, criterion
            )

            scheduler.step(val_metrics["loss"])
            current_lr = optimizer.param_groups[0]["lr"]
            epoch_seconds = time.time() - epoch_start

            row = {
                "epoch": epoch,
                "train_loss": train_metrics["loss"],
                "train_accuracy": train_metrics["accuracy"],
                "val_loss": val_metrics["loss"],
                "val_accuracy": val_metrics["accuracy"],
                "val_precision_glasses": val_metrics["precision_glasses"],
                "val_recall_glasses": val_metrics["recall_glasses"],
                "val_f1_glasses": val_metrics["f1_glasses"],
                "tn": val_metrics["tn"],
                "fp": val_metrics["fp"],
                "fn": val_metrics["fn"],
                "tp": val_metrics["tp"],
                "learning_rate": current_lr,
                "epoch_seconds": round(epoch_seconds, 2)
            }
            writer.writerow(row)
            history_file.flush()

            torch.save({
                "epoch": epoch,
                "model_state_dict": model.state_dict(),
                "optimizer_state_dict": optimizer.state_dict(),
                "val_loss": val_metrics["loss"],
                "config": config
            }, last_path)

            print(
                f"Epoch {epoch:02d}/{MAX_EPOCHS} | "
                f"train_loss={train_metrics['loss']:.4f} | "
                f"val_loss={val_metrics['loss']:.4f} | "
                f"val_acc={val_metrics['accuracy']:.4f} | "
                f"precision={val_metrics['precision_glasses']:.4f} | "
                f"recall={val_metrics['recall_glasses']:.4f} | "
                f"f1={val_metrics['f1_glasses']:.4f} | "
                f"lr={current_lr:.7f} | "
                f"time={epoch_seconds:.1f}s"
            )

            if val_metrics["loss"] < best_val_loss:
                best_val_loss = val_metrics["loss"]
                best_epoch = epoch
                epochs_without_improvement = 0

                torch.save({
                    "epoch": epoch,
                    "model_state_dict": model.state_dict(),
                    "val_loss": best_val_loss,
                    "config": config
                }, best_path)

                print("  -> Best checkpoint disimpan.")
            else:
                epochs_without_improvement += 1
                print(
                    "  -> Tidak membaik:",
                    epochs_without_improvement,
                    "/",
                    PATIENCE
                )

            if epochs_without_improvement >= PATIENCE:
                print("Early stopping aktif.")
                break

    summary = {
        "experiment": config["experiment"],
        "best_epoch": best_epoch,
        "best_validation_loss": best_val_loss,
        "epochs_completed": epoch,
        "best_checkpoint": str(best_path),
        "history": str(history_path)
    }

    with (EXPERIMENT_DIR / "training_summary.json").open(
        "w", encoding="utf-8"
    ) as f:
        json.dump(summary, f, indent=2)

    print("\nTraining selesai.")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
