import os
import sys

# Ensure backend directory is on path
sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask
from flask_cors import CORS

# MongoDB client (optional - gracefully degrades if not running)
mongo_db = None

def create_app():
    global mongo_db

    app = Flask(__name__)
    CORS(app, origins=r"http://(localhost|127\.0\.0\.1)(:\d+)?$", supports_credentials=False)

    # --- MongoDB connection ---
    try:
        from pymongo import MongoClient
        from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
        client = MongoClient("mongodb://localhost:27017/", serverSelectionTimeoutMS=3000)
        client.admin.command("ping")  # test connection
        mongo_db = client["academic_predictor"]
        print("[MongoDB] Connected successfully.")
    except Exception as e:
        print(f"[MongoDB] Not available: {e}. History will be disabled.")
        mongo_db = None

    # --- Auto train models if not present ---
    models_dir = os.path.join(os.path.dirname(__file__), "models")
    if not os.path.exists(os.path.join(models_dir, "random_forest.pkl")):
        print("[App] Models not found. Training now (this may take ~30 seconds)...")
        try:
            from models.train_models import train_all
            train_all()
        except Exception as e:
            print(f"[App] Training failed: {e}")
    else:
        print("[App] Pre-trained models found. Skipping training.")

    # --- Register blueprints ---
    from routes.predict import predict_bp
    from routes.history import history_bp

    app.register_blueprint(predict_bp, url_prefix="/api")
    app.register_blueprint(history_bp, url_prefix="/api")

    @app.route("/api/health", methods=["GET"])
    def health():
        return {"status": "ok", "mongodb": mongo_db is not None}

    return app


if __name__ == "__main__":
    app = create_app()
    print("[App] Starting Flask on http://localhost:5001")
    app.run(host="0.0.0.0", port=5001, debug=False)
