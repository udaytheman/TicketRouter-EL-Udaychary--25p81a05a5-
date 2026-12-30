import json
from pathlib import Path
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.pipeline import Pipeline

def main():
    train_df = pd.read_csv("data/processed/train.csv")
    test_df = pd.read_csv("data/processed/test.csv")

    pipe = Pipeline([
        ("tfidf", TfidfVectorizer(max_features=5000, ngram_range=(1, 2))),
        ("clf", LogisticRegression(max_iter=500, class_weight="balanced")),
    ])
    pipe.fit(train_df["text"], train_df["queue"])
    preds = pipe.predict(test_df["text"])

    metrics = {
        "accuracy": round(float(accuracy_score(test_df["queue"], preds)), 4),
        "macro_f1": round(float(f1_score(test_df["queue"], preds, average="macro")), 4),
    }
    Path("metrics").mkdir(exist_ok=True)
    Path("metrics/baseline.json").write_text(json.dumps(metrics, indent=2))
    print("Baseline metrics:", metrics)

if __name__ == "__main__":
    main()
