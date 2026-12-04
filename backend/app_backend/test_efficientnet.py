from pathlib import Path
import sys
import cv2
from services.classifier_service import ClassifierService

if len(sys.argv) < 2:
    print("Usage: python test_efficientnet.py path_to_image")
    sys.exit(1)

image_path = Path(sys.argv[1])

if not image_path.exists():
    print(f"Image not found: {image_path}")
    sys.exit(1)

print("Loading EfficientNet-B2...")
classifier = ClassifierService()
print("EfficientNet loaded successfully!")

image = cv2.imread(str(image_path))

if image is None:
    print("Could not read image.")
    sys.exit(1)

height, width = image.shape[:2]
bbox = [0, 0, width, height]

predicted_class, confidence = classifier.classify(image, bbox)

print("\n========== EFFICIENTNET RESULT ==========")
print(f"Image: {image_path.name}")
print(f"Predicted defect: {predicted_class}")
print(f"Confidence: {confidence * 100:.2f}%")
print("=========================================")
