import csv
from pathlib import Path

import joblib
from sklearn.ensemble import RandomForestClassifier

DATA_PATH = Path(__file__).resolve().parent.parent / "signvoice" / "signs.csv"
MODEL_PATH = Path(__file__).resolve().parent / "models" / "sign_classifier.joblib"


def main() -> None:
    if not DATA_PATH.is_file() or DATA_PATH.stat().st_size == 0:
        raise SystemExit(f"No training data found at {DATA_PATH}")

    labels: list[str] = []
    features: list[list[float]] = []
    with DATA_PATH.open("r", newline="", encoding="utf-8") as source:
        for row in csv.reader(source):
            if not row:
                continue
            if len(row) < 64:
                raise SystemExit("Each CSV row must contain a label and at least 63 landmark values")
            labels.append(row[0])
            features.append([float(value) for value in row[1:64]])

    if len(set(labels)) < 2:
        raise SystemExit("Record at least two different signs before training")

    classifier = RandomForestClassifier(n_estimators=250, random_state=42)
    classifier.fit(features, labels)
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(classifier, MODEL_PATH)
    print(f"Trained {len(set(labels))} signs from {len(labels)} samples")
    print(f"Saved model to {MODEL_PATH}")


if __name__ == "__main__":
    main()
