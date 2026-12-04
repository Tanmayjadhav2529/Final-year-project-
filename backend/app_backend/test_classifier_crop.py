from pathlib import Path
import cv2
from services.classifier_service import ClassifierService

image_path = Path.home() / "Downloads" / "Diagonal Scratch on Brushed Steel.png"

image = cv2.imread(str(image_path))

if image is None:
    raise SystemExit(f"Could not read image: {image_path}")

height, width = image.shape[:2]

print(f"Image dimensions: {width} x {height}")
print("\nEnter bounding box coordinates.")
print("Format: x1, y1, x2, y2")

x1, y1, x2, y2 = map(
    int,
    input("Enter coordinates: ").split(",")
)

x1 = max(0, min(width, x1))
x2 = max(0, min(width, x2))
y1 = max(0, min(height, y1))
y2 = max(0, min(height, y2))

classifier = ClassifierService()

predicted_class, confidence = classifier.classify(
    image,
    [x1, y1, x2, y2]
)

print("\n========== CROP CLASSIFICATION ==========")
print(f"Predicted defect: {predicted_class}")
print(f"Confidence: {confidence * 100:.2f}%")
print("=========================================")
