import csv
import cv2
from hands import get_features

SAMPLES = 100
cam = cv2.VideoCapture(0)

while True:
    word = input("Word for this sign (Enter to quit): ").strip()
    if not word:
        break
    print("Click the camera window. Press S to start recording, Q to cancel.")
    rows, recording = [], False
    while len(rows) < SAMPLES:
        ok, frame = cam.read()
        if not ok:
            raise SystemExit("Camera not available")
        features = get_features(frame)
        if recording and features is not None:
            rows.append([word, *features])
        cv2.putText(frame, f"{word}: {len(rows)}/{SAMPLES}", (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
        cv2.imshow("Collect", frame)
        key = cv2.waitKey(30) & 0xFF
        if key == ord("s"):
            recording = True
        elif key == ord("q"):
            rows = []
            break
    if rows:
        with open("signs.csv", "a", newline="", encoding="utf-8") as f:
            csv.writer(f).writerows(rows)
        print(f"Saved {len(rows)} samples for '{word}'")
    cv2.destroyAllWindows()

cam.release()
