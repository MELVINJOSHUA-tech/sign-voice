"""Shared by both scripts, so training and live data are prepared the same way."""
import cv2
import mediapipe as mp
import numpy as np

detector = mp.solutions.hands.Hands(max_num_hands=2, min_detection_confidence=0.7)

def get_features(frame):
    """Return 126 numbers (2 hands x 21 points x xyz), or None if no hand."""
    result = detector.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    if not result.multi_hand_landmarks:
        return None
    features = np.zeros((2, 63))
    for lm, side in zip(result.multi_hand_landmarks, result.multi_handedness):
        pts = np.array([[p.x, p.y, p.z] for p in lm.landmark])
        pts -= pts[0]                                  # position doesn't matter
        pts /= np.abs(pts).max() or 1                  # distance doesn't matter
        features[0 if side.classification[0].label == "Left" else 1] = pts.ravel()
        mp.solutions.drawing_utils.draw_landmarks(frame, lm, mp.solutions.hands.HAND_CONNECTIONS)
    return features.ravel()
