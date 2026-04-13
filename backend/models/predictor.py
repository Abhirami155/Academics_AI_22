import os
import numpy as np
import joblib
import warnings
warnings.filterwarnings("ignore")

MODELS_DIR = os.path.dirname(__file__)
FEATURE_COLS = ["age", "attendance", "prev_marks", "study_hours", "internal_score", "extracurricular"]
FEATURE_LABELS = {
    "age": "Age",
    "attendance": "Attendance %",
    "prev_marks": "Previous Marks",
    "study_hours": "Study Hours/Day",
    "internal_score": "Internal Score",
    "extracurricular": "Extracurricular"
}

# Ensemble weights
WEIGHTS = {"lr": 0.20, "rf": 0.50, "nn": 0.30}

_models = {}

def _load_models():
    global _models
    if _models:
        return

    _models["scaler"] = joblib.load(os.path.join(MODELS_DIR, "scaler.pkl"))
    _models["lr"] = joblib.load(os.path.join(MODELS_DIR, "linear_regression.pkl"))
    _models["rf"] = joblib.load(os.path.join(MODELS_DIR, "random_forest.pkl"))
    _models["clf"] = joblib.load(os.path.join(MODELS_DIR, "classifier.pkl"))
    _models["le"] = joblib.load(os.path.join(MODELS_DIR, "label_encoder.pkl"))

    nn_path = os.path.join(MODELS_DIR, "neural_network.keras")
    if os.path.exists(nn_path):
        try:
            from tensorflow import keras
            _models["nn"] = keras.models.load_model(nn_path)
        except Exception as e:
            print(f"[Predictor] NN load failed: {e}")
            _models["nn"] = None
    else:
        _models["nn"] = None

    shap_path = os.path.join(MODELS_DIR, "shap_explainer.pkl")
    if os.path.exists(shap_path):
        try:
            _models["shap"] = joblib.load(shap_path)
        except Exception as e:
            print(f"[Predictor] SHAP load failed: {e}")
            _models["shap"] = None
    else:
        _models["shap"] = None

    print("[Predictor] All models loaded.")


def predict(student_data: dict) -> dict:
    _load_models()

    # Build feature vector
    x_raw = np.array([[
        float(student_data["age"]),
        float(student_data["attendance"]),
        float(student_data["prev_marks"]),
        float(student_data["study_hours"]),
        float(student_data["internal_score"]),
        1.0 if student_data["extracurricular"] else 0.0
    ]])

    x_scaled = _models["scaler"].transform(x_raw)

    # --- Individual predictions ---
    lr_pred = float(_models["lr"].predict(x_scaled)[0])
    rf_pred = float(_models["rf"].predict(x_scaled)[0])

    if _models["nn"] is not None:
        nn_pred = float(_models["nn"].predict(x_scaled, verbose=0)[0][0])
    else:
        nn_pred = (lr_pred + rf_pred) / 2

    # Clamp all predictions
    lr_pred = np.clip(lr_pred, 0, 100)
    rf_pred = np.clip(rf_pred, 0, 100)
    nn_pred = np.clip(nn_pred, 0, 100)

    # --- Ensemble ---
    final_score = (
        WEIGHTS["lr"] * lr_pred
        + WEIGHTS["rf"] * rf_pred
        + WEIGHTS["nn"] * nn_pred
    )
    final_score = float(np.clip(final_score, 0, 100))

    # --- Classification ---
    clf_proba = _models["clf"].predict_proba(x_scaled)[0]
    clf_idx = int(np.argmax(clf_proba))
    grade = _models["le"].inverse_transform([clf_idx])[0]
    max_prob = float(clf_proba[clf_idx])

    # --- Confidence score ---
    preds = np.array([lr_pred, rf_pred, nn_pred])
    spread = float(np.std(preds))
    mean_pred = float(np.mean(preds))
    # Normalise spread: low spread → high agreement
    agreement = max(0.0, 1.0 - (spread / (mean_pred + 1e-6)))
    confidence = round(0.6 * agreement + 0.4 * max_prob, 4)
    confidence = float(np.clip(confidence, 0, 1))

    # --- SHAP / Feature Importance ---
    feature_importance = _compute_feature_importance(x_scaled, x_raw)

    return {
        "predicted_percentage": round(final_score, 2),
        "grade": grade,
        "confidence": round(confidence, 4),
        "individual_predictions": {
            "linear_regression": round(lr_pred, 2),
            "random_forest": round(rf_pred, 2),
            "neural_network": round(nn_pred, 2)
        },
        "feature_importance": feature_importance,
        "grade_probabilities": {
            _models["le"].inverse_transform([i])[0]: round(float(p), 4)
            for i, p in enumerate(clf_proba)
        }
    }


def _compute_feature_importance(x_scaled, x_raw):
    importance_list = []

    # Try SHAP first
    if _models.get("shap"):
        try:
            import shap
            shap_values = _models["shap"].shap_values(x_scaled)
            vals = np.abs(shap_values[0]) if shap_values.ndim > 1 else np.abs(shap_values)
            total = vals.sum() + 1e-9
            for i, col in enumerate(FEATURE_COLS):
                importance_list.append({
                    "feature": col,
                    "label": FEATURE_LABELS[col],
                    "importance": round(float(vals[i] / total), 4)
                })
            importance_list.sort(key=lambda x: x["importance"], reverse=True)
            return importance_list
        except Exception as e:
            print(f"[Predictor] SHAP failed, falling back to RF importance: {e}")

    # Fallback: Random Forest feature importance
    rf_importance = _models["rf"].feature_importances_
    total = rf_importance.sum() + 1e-9
    for i, col in enumerate(FEATURE_COLS):
        importance_list.append({
            "feature": col,
            "label": FEATURE_LABELS[col],
            "importance": round(float(rf_importance[i] / total), 4)
        })
    importance_list.sort(key=lambda x: x["importance"], reverse=True)
    return importance_list
