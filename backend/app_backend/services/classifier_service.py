from pathlib import Path

import cv2
import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms


CLASS_NAMES = [
    "crazing",
    "inclusion",
    "patches",
    "pitted_surface",
    "rolled-in_scale",
    "scratches",
]

MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "best_classifier.pth"

MEAN = [0.485, 0.456, 0.406]
STD = [0.229, 0.224, 0.225]

TRANSFORM = transforms.Compose([
    transforms.Resize((320, 320)),
    transforms.ToTensor(),
    transforms.Normalize(MEAN, STD),
])


class ClassifierService:
    def __init__(self, model_path: str | Path = MODEL_PATH):
        self.device = torch.device(
            "cuda" if torch.cuda.is_available() else "cpu"
        )
        self.model = None
        self.model_path = Path(model_path)

        self.tta_transforms = [
            TRANSFORM,
            transforms.Compose([
                transforms.Resize((320, 320)),
                transforms.ColorJitter(brightness=0.5),
                transforms.ToTensor(),
                transforms.Normalize(MEAN, STD),
            ]),
            transforms.Compose([
                transforms.Resize((320, 320)),
                transforms.ColorJitter(brightness=0.2),
                transforms.ToTensor(),
                transforms.Normalize(MEAN, STD),
            ]),
            transforms.Compose([
                transforms.Resize((320, 320)),
                transforms.Grayscale(num_output_channels=3),
                transforms.ToTensor(),
                transforms.Normalize(MEAN, STD),
            ]),
        ]

        self._load_model()

    def _load_model(self):
        if not self.model_path.exists():
            raise FileNotFoundError(
                f"Classifier checkpoint not found: {self.model_path}"
            )

        model = models.efficientnet_b2(weights=None)

        model.classifier = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(
                model.classifier[1].in_features,
                len(CLASS_NAMES),
            ),
        )

        state_dict = torch.load(
            self.model_path,
            map_location=self.device,
            weights_only=True,
        )

        model.load_state_dict(state_dict, strict=True)
        model.to(self.device)
        model.eval()

        self.model = model

    def classify(self, image_bgr: np.ndarray, bbox: list) -> tuple[str, float]:
        if self.model is None:
            raise RuntimeError("Classifier model is not loaded.")

        if image_bgr is None or image_bgr.size == 0:
            return "unknown", 0.0

        height, width = image_bgr.shape[:2]

        if len(bbox) != 4:
            raise ValueError("Bounding box must contain four coordinates.")

        x1, y1, x2, y2 = [float(value) for value in bbox]

        # Convert normalized YOLO coordinates to pixel coordinates.
        if all(0.0 <= value <= 1.0 for value in (x1, y1, x2, y2)):
            x1, x2 = x1 * width, x2 * width
            y1, y2 = y1 * height, y2 * height

        x1 = max(0, min(width, int(x1)))
        x2 = max(0, min(width, int(x2)))
        y1 = max(0, min(height, int(y1)))
        y2 = max(0, min(height, int(y2)))

        if x2 <= x1 or y2 <= y1:
            return "unknown", 0.0

        crop_bgr = image_bgr[y1:y2, x1:x2]

        if crop_bgr.size == 0:
            return "unknown", 0.0

        crop_rgb = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2RGB)
        pil_image = Image.fromarray(crop_rgb)

        all_probabilities = []

        with torch.inference_mode():
            for transform in self.tta_transforms:
                tensor = transform(pil_image).unsqueeze(0).to(self.device)
                outputs = self.model(tensor)
                probabilities = torch.softmax(outputs / 1.2, dim=1)
                all_probabilities.append(probabilities)

        average_probabilities = torch.stack(all_probabilities).mean(dim=0)
        confidence, class_index = average_probabilities.max(dim=1)

        return (
            CLASS_NAMES[class_index.item()],
            float(confidence.item()),
        )

    @property
    def is_loaded(self) -> bool:
        return self.model is not None
