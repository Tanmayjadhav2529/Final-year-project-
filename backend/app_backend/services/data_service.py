import json
import os
import tempfile
from threading import Lock

from config import DATA_DIR


DATA_FILE = os.path.join(DATA_DIR, "inspections.json")
DATA_LOCK = Lock()


def save_inspection(record: dict):
    """
    Save an inspection record to the local JSON file.
    """

    os.makedirs(DATA_DIR, exist_ok=True)

    with DATA_LOCK:
        if os.path.exists(DATA_FILE):
            with open(DATA_FILE, "r", encoding="utf-8") as file:
                inspections = json.load(file)
        else:
            inspections = []

        inspections.append(record)

        temp_path = None
        try:
            with tempfile.NamedTemporaryFile(
                mode="w",
                encoding="utf-8",
                dir=DATA_DIR,
                delete=False,
            ) as temp_file:
                temp_path = temp_file.name
                json.dump(inspections, temp_file, indent=4)

            os.replace(temp_path, DATA_FILE)
            temp_path = None
        finally:
            if temp_path and os.path.exists(temp_path):
                os.remove(temp_path)


def get_all_inspections():
    """
    Return all saved inspection records.
    """

    if not os.path.exists(DATA_FILE):
        return []

    with open(DATA_FILE, "r") as file:
        return json.load(file)