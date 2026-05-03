"""
Sprint Oracle — Python Analytical Engine (Flask)

POST /predict
  body: { "text_description": str, "historical_avg": float, "workload": float (0..1) }
  response: { complexity, story_points, hours, confidence }

Run:
  pip install -r requirements.txt
  python app.py     # serves on http://0.0.0.0:5001
"""
from __future__ import annotations

import logging
import os
from typing import Any, Dict

from flask import Flask, jsonify, request

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)

# Tunable coefficients
ALPHA = float(os.getenv("ALPHA", 1.4))   # complexity weight
BETA  = float(os.getenv("BETA",  0.6))   # historical-avg weight
GAMMA = float(os.getenv("GAMMA", 0.5))   # workload pressure

# Placeholder NLP — keyword weights drive a 1..10 complexity score
KEYWORDS: Dict[str, float] = {
    "database": 2.0, "refactor": 3.0, "api": 1.5, "migration": 3.0,
    "security": 2.5, "auth": 2.0, "integration": 2.0, "performance": 2.0,
    "optimize": 1.5, "ui": 1.0, "bug": 1.0, "test": 1.0, "deploy": 1.5,
    "schema": 2.0, "microservice": 2.5,
}

def complexity_score(text: str) -> float:
    if not text:
        return 1.0
    t = text.lower()
    score = 1.0
    for kw, w in KEYWORDS.items():
        if kw in t:
            score += w
    score += min(3.0, len(t.split()) / 25.0)
    return round(min(10.0, score), 2)

def calculate_estimate(text: str, historical_avg: float, workload: float) -> Dict[str, Any]:
    complexity = complexity_score(text)
    hours = (ALPHA * complexity) + (BETA * historical_avg) * (1 + GAMMA * workload)
    story_points = max(1, round(hours / 4.0))
    confidence = max(35.0, 95.0 - (workload * 30.0) - (complexity * 3.0))
    return {
        "complexity": complexity,
        "story_points": story_points,
        "hours": round(hours, 2),
        "confidence": round(confidence, 1),
    }

@app.errorhandler(400)
def bad_request(e):  # noqa: ANN001
    return jsonify({"error": str(e)}), 400

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})

@app.route("/predict", methods=["POST"])
def predict():
    payload = request.get_json(silent=True) or {}
    try:
        text = str(payload.get("text_description", "")).strip()
        historical_avg = float(payload.get("historical_avg", 8.0))
        workload = float(payload.get("workload", 0.0))
    except (TypeError, ValueError) as exc:
        return jsonify({"error": f"Invalid payload: {exc}"}), 400

    if not text:
        return jsonify({"error": "text_description is required"}), 400
    if not (0.0 <= workload <= 1.0):
        return jsonify({"error": "workload must be between 0 and 1"}), 400
    if historical_avg < 0:
        return jsonify({"error": "historical_avg must be >= 0"}), 400

    result = calculate_estimate(text, historical_avg, workload)
    app.logger.info("predict: %s -> %s", text[:60], result)
    return jsonify(result)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5001)), debug=True)
