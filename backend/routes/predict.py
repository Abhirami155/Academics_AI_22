from flask import Blueprint, request, jsonify
from datetime import datetime, timezone
import traceback

predict_bp = Blueprint("predict", __name__)

@predict_bp.route("/predict", methods=["POST"])
def predict_route():
    try:
        data = request.get_json(force=True)

        # Validate required fields
        required = ["name", "age", "attendance", "prev_marks", "study_hours", "internal_score", "extracurricular"]
        missing = [f for f in required if f not in data]
        if missing:
            return jsonify({"error": f"Missing fields: {missing}"}), 400

        # Range validation
        errors = {}
        age = float(data["age"])
        attendance = float(data["attendance"])
        prev_marks = float(data["prev_marks"])
        study_hours = float(data["study_hours"])
        internal_score = float(data["internal_score"])

        if not (10 <= age <= 60):
            errors["age"] = "Must be between 10 and 60"
        if not (0 <= attendance <= 100):
            errors["attendance"] = "Must be 0–100"
        if not (0 <= prev_marks <= 100):
            errors["prev_marks"] = "Must be 0–100"
        if not (0 <= study_hours <= 24):
            errors["study_hours"] = "Must be 0–24"
        if not (0 <= internal_score <= 100):
            errors["internal_score"] = "Must be 0–100"

        if errors:
            return jsonify({"error": "Validation failed", "details": errors}), 422

        # Run prediction
        from models.predictor import predict
        result = predict({
            "age": age,
            "attendance": attendance,
            "prev_marks": prev_marks,
            "study_hours": study_hours,
            "internal_score": internal_score,
            "extracurricular": bool(data["extracurricular"])
        })

        # Save to MongoDB
        try:
            from app import mongo_db
            if mongo_db is not None:
                record = {
                    "name": str(data["name"]),
                    "age": age,
                    "attendance": attendance,
                    "prev_marks": prev_marks,
                    "study_hours": study_hours,
                    "internal_score": internal_score,
                    "extracurricular": bool(data["extracurricular"]),
                    "predicted_percentage": result["predicted_percentage"],
                    "grade": result["grade"],
                    "confidence": result["confidence"],
                    "timestamp": datetime.now(timezone.utc).isoformat()
                }
                mongo_db.predictions.insert_one(record)
        except Exception as db_err:
            print(f"[MongoDB] Insert failed: {db_err}")

        result["name"] = str(data["name"])
        result["timestamp"] = datetime.now(timezone.utc).isoformat()

        return jsonify(result), 200

    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
