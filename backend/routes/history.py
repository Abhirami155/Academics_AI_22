from flask import Blueprint, jsonify
import traceback

history_bp = Blueprint("history", __name__)

@history_bp.route("/history", methods=["GET"])
def get_history():
    try:
        from app import mongo_db
        if mongo_db is None:
            return jsonify([]), 200

        records = list(
            mongo_db.predictions
            .find({}, {"_id": 0})
            .sort("timestamp", -1)
            .limit(50)
        )
        return jsonify(records), 200

    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
