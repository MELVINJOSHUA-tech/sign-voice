import os
from pathlib import Path
from typing import Annotated

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

MODEL_PATH = Path(os.environ.get("SIGN_VOICE_MODEL_PATH", "models/sign_classifier.joblib"))
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("SIGN_VOICE_ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]

app = FastAPI(title="Sign Voice Recognition API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

classifier = None
if MODEL_PATH.is_file():
    classifier = joblib.load(MODEL_PATH)


class PredictionRequest(BaseModel):
    landmarks: Annotated[list[float], Field(min_length=126, max_length=126)]


class PredictionResponse(BaseModel):
    word: str
    confidence: float


@app.get("/health")
def health():
    return {
        "status": "ready" if classifier is not None else "model_unavailable",
        "model_configured": classifier is not None,
    }


@app.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest):
    if classifier is None:
        raise HTTPException(
            status_code=503,
            detail=(
                "No trained classifier is configured. Set SIGN_VOICE_MODEL_PATH "
                "to a trusted scikit-learn model artifact."
            ),
        )
    if not hasattr(classifier, "predict_proba"):
        raise HTTPException(
            status_code=503,
            detail="The configured classifier must implement predict_proba for confidence scoring.",
        )

    features = np.asarray(request.landmarks, dtype=np.float32).reshape(1, 126)
    if not np.isfinite(features).all():
        raise HTTPException(status_code=422, detail="Landmark coordinates must be finite numbers.")

    try:
        probabilities = classifier.predict_proba(features)[0]
        class_index = int(np.argmax(probabilities))
        confidence = float(probabilities[class_index])
        word = str(classifier.classes_[class_index])
    except (AttributeError, IndexError, TypeError, ValueError) as error:
        raise HTTPException(status_code=503, detail="The configured classifier could not produce a valid prediction.") from error

    return PredictionResponse(word=word, confidence=confidence)
