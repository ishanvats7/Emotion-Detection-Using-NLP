from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
from blend_logic import get_blend_result

app = Flask(__name__)

# Load model
pipe_lr = joblib.load(open("./models/emotion_classifier_pipe_lr.pkl", "rb"))

def predict_emotions(docx):
    results = pipe_lr.predict([docx])
    return results[0]

def get_prediction_proba(docx):
    results = pipe_lr.predict_proba([docx])
    return results[0]

def analyze_emotion(docx):
    prediction = predict_emotions(docx)
    probabilities = get_prediction_proba(docx)
    classes = pipe_lr.classes_

    emotion_scores = dict(zip(classes, probabilities))
    sorted_emotions = sorted(emotion_scores.items(), key=lambda x: x[1], reverse=True)

    primary_emotion, primary_score = sorted_emotions[0]
    secondary_emotion, secondary_score = sorted_emotions[1]

    confidence = float(primary_score)
    score_gap = float(primary_score - secondary_score)

    blend_detected = secondary_score >= 0.20 and score_gap <= 0.15
    blend_result = get_blend_result(primary_emotion, secondary_emotion, blend_detected)

    return {
        "prediction": prediction,
        "primary_emotion": primary_emotion,
        "primary_score": round(float(primary_score) * 100, 2),
        "secondary_emotion": secondary_emotion,
        "secondary_score": round(float(secondary_score) * 100, 2),
        "confidence": round(confidence * 100, 2),
        "blend_detected": blend_detected,
        "blend_title": blend_result["title"],
        "blend_summary": blend_result["summary"],
        "all_emotions": [
            {"emotion": emotion, "score": round(float(score) * 100, 2)}
            for emotion, score in sorted_emotions
        ]
    }

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    raw_text = data.get("text", "").strip()

    if not raw_text:
        return jsonify({"error": "Please enter some text."}), 400

    result = analyze_emotion(raw_text)
    return jsonify(result)

if __name__ == "__main__":
    app.run(debug=True)