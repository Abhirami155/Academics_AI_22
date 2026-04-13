import os
import sys
import numpy as np
import pandas as pd
import joblib
import warnings
warnings.filterwarnings("ignore")

# Dataset path
DATASET_PATH = os.path.join(os.path.dirname(__file__), "..", "dataset", "students.csv")
MODELS_DIR = os.path.dirname(__file__)

FEATURE_COLS = ["age", "attendance", "prev_marks", "study_hours", "internal_score", "extracurricular"]
TARGET_REG = "score"
TARGET_CLS = "grade"

def load_data():
    from dataset.generate_data import generate_dataset
    if not os.path.exists(DATASET_PATH):
        print("[Train] Dataset not found, generating...")
        generate_dataset()
    df = pd.read_csv(DATASET_PATH)
    return df

def train_all():
    print("[Train] Starting model training...")
    df = load_data()

    X = df[FEATURE_COLS].values
    y_reg = df[TARGET_REG].values
    y_cls = df[TARGET_CLS].values

    from sklearn.model_selection import train_test_split
    from sklearn.preprocessing import StandardScaler, LabelEncoder

    X_train, X_test, y_train_reg, y_test_reg, y_train_cls, y_test_cls = train_test_split(
        X, y_reg, y_cls, test_size=0.2, random_state=42
    )

    # --- Scaler ---
    scaler = StandardScaler()
    X_train_sc = scaler.fit_transform(X_train)
    X_test_sc = scaler.transform(X_test)
    joblib.dump(scaler, os.path.join(MODELS_DIR, "scaler.pkl"))
    print("[Train] Scaler saved.")

    # --- Label Encoder ---
    le = LabelEncoder()
    le.fit(["Fail", "C", "B", "A"])
    joblib.dump(le, os.path.join(MODELS_DIR, "label_encoder.pkl"))

    # ---- Model 1: Linear Regression ----
    from sklearn.linear_model import LinearRegression
    lr = LinearRegression()
    lr.fit(X_train_sc, y_train_reg)
    joblib.dump(lr, os.path.join(MODELS_DIR, "linear_regression.pkl"))
    print(f"[Train] Linear Regression R²: {lr.score(X_test_sc, y_test_reg):.3f}")

    # ---- Model 2: Random Forest ----
    from sklearn.ensemble import RandomForestRegressor
    rf = RandomForestRegressor(n_estimators=150, max_depth=10, random_state=42, n_jobs=-1)
    rf.fit(X_train_sc, y_train_reg)
    joblib.dump(rf, os.path.join(MODELS_DIR, "random_forest.pkl"))
    print(f"[Train] Random Forest R²: {rf.score(X_test_sc, y_test_reg):.3f}")

    # ---- Model 3: Neural Network (Keras) ----
    try:
        import tensorflow as tf
        from tensorflow import keras

        tf.random.set_seed(42)
        nn_model = keras.Sequential([
            keras.layers.Input(shape=(len(FEATURE_COLS),)),
            keras.layers.Dense(64, activation="relu"),
            keras.layers.Dropout(0.2),
            keras.layers.Dense(32, activation="relu"),
            keras.layers.Dropout(0.1),
            keras.layers.Dense(1, activation="linear")
        ])
        nn_model.compile(optimizer="adam", loss="mse", metrics=["mae"])
        nn_model.fit(
            X_train_sc, y_train_reg,
            epochs=80, batch_size=32,
            validation_split=0.1,
            verbose=0
        )
        nn_path = os.path.join(MODELS_DIR, "neural_network.keras")
        nn_model.save(nn_path)
        print(f"[Train] Neural Network saved → {nn_path}")
    except Exception as e:
        print(f"[Train] Neural Network skipped: {e}")

    # ---- Model 4: Logistic Regression (Classifier) ----
    from sklearn.linear_model import LogisticRegression
    y_train_cls_enc = le.transform(y_train_cls)
    clf = LogisticRegression(max_iter=500, random_state=42)
    clf.fit(X_train_sc, y_train_cls_enc)
    joblib.dump(clf, os.path.join(MODELS_DIR, "classifier.pkl"))
    y_pred_cls = clf.predict(X_test_sc)
    acc = (y_pred_cls == le.transform(y_test_cls)).mean()
    print(f"[Train] Classifier Accuracy: {acc:.3f}")

    # ---- SHAP Explainer (Tree-based → Random Forest) ----
    try:
        import shap
        explainer = shap.TreeExplainer(rf)
        joblib.dump(explainer, os.path.join(MODELS_DIR, "shap_explainer.pkl"))
        print("[Train] SHAP explainer saved.")
    except Exception as e:
        print(f"[Train] SHAP skipped: {e}")

    # Save feature names
    joblib.dump(FEATURE_COLS, os.path.join(MODELS_DIR, "feature_cols.pkl"))
    print("[Train] All models trained and saved successfully!")

if __name__ == "__main__":
    train_all()
