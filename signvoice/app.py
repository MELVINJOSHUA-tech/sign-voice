import cv2
import numpy as np
from hands import get_features

K = 7             # neighbours that vote
MAX_DIST = 1.5    # lower = stricter, raise it if signs are not detected

rows = np.loadtxt("signs.csv", delimiter=",", dtype=str, encoding="utf-8", ndmin=2)
labels, X = rows[:, 0], rows[:, 1:].astype(float)
if len(set(labels)) < 2:
    raise SystemExit("Record at least 2 signs with collect.py first")


def predict(features):
    """k-nearest neighbours: the closest recorded samples vote for a word."""
    dist = np.linalg.norm(X - features, axis=1)
    nearest = np.argsort(dist)[:K]
    words, votes = np.unique(labels[nearest], return_counts=True)
    best = votes.argmax()
    if votes[best] / len(nearest) < 0.7 or dist[nearest[0]] > MAX_DIST:
        return None
    return str(words[best])


cam = cv2.VideoCapture(0)
last, count, sentence = None, 0, []
print("Q = quit, C = clear")

while True:
    ok, frame = cam.read()
    if not ok:
        print("Camera not available")
        break
    features = get_features(frame)
    word = predict(features) if features is not None else None
    count = count + 1 if word == last else 1
    last = word
    if word and count == 15 and (not sentence or sentence[-1] != word):
        sentence.append(word)
        print(word)
    cv2.putText(frame, word or "...", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
    cv2.putText(frame, " ".join(sentence[-6:]), (10, frame.shape[0] - 20),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
    cv2.imshow("Sign Voice", frame)
    key = cv2.waitKey(1) & 0xFF
    if key == ord("q"):
        break
    if key == ord("c"):
        sentence = []

cam.release()
cv2.destroyAllWindows()