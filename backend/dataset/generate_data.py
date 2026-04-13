import numpy as np
import pandas as pd
import os

def generate_dataset(n_samples=2000, seed=42):
    np.random.seed(seed)

    age = np.random.randint(17, 26, n_samples)
    attendance = np.clip(np.random.normal(75, 15, n_samples), 30, 100)
    prev_marks = np.clip(np.random.normal(65, 18, n_samples), 20, 100)
    study_hours = np.clip(np.random.normal(4.5, 2, n_samples), 0.5, 12)
    internal_score = np.clip(np.random.normal(70, 15, n_samples), 10, 100)
    extracurricular = np.random.choice([0, 1], n_samples, p=[0.45, 0.55])

    # Compute performance score with realistic weights + noise
    score = (
        0.30 * prev_marks
        + 0.25 * attendance
        + 0.20 * internal_score
        + 0.15 * study_hours * 8   # scale study hours (max ~96 -> normalise)
        + 0.05 * extracurricular * 10
        + np.random.normal(0, 3, n_samples)
    )

    # Normalise to 0-100
    score = score - score.min()
    score = score / score.max() * 80 + 10  # keep between 10-90
    score = np.clip(score, 0, 100)

    # Grade labels
    def assign_grade(s):
        if s >= 75:
            return "A"
        elif s >= 60:
            return "B"
        elif s >= 40:
            return "C"
        else:
            return "Fail"

    grades = np.array([assign_grade(s) for s in score])

    df = pd.DataFrame({
        "age": age,
        "attendance": attendance.round(1),
        "prev_marks": prev_marks.round(1),
        "study_hours": study_hours.round(1),
        "internal_score": internal_score.round(1),
        "extracurricular": extracurricular,
        "score": score.round(2),
        "grade": grades
    })

    out_path = os.path.join(os.path.dirname(__file__), "students.csv")
    df.to_csv(out_path, index=False)
    print(f"[Dataset] Generated {n_samples} records -> {out_path}")
    return df

if __name__ == "__main__":
    generate_dataset()
