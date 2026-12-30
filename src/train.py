import json
from pathlib import Path
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import yaml
import mlflow
from sklearn.metrics import accuracy_score, f1_score

from src.features import TextFeaturizer
from src.model import FastTextClassifier
from src.tracking import setup_mlflow

def collate_batch(batch_ids, batch_labels=None):
    offsets, flat = [], []
    cur = 0
    for seq in batch_ids:
        offsets.append(cur)
        flat.extend(seq)
        cur += len(seq)
    text_t = torch.tensor(flat, dtype=torch.long)
    off_t = torch.tensor(offsets, dtype=torch.long)
    if batch_labels is None:
        return text_t, off_t
    return text_t, off_t, torch.tensor(batch_labels, dtype=torch.long)

def main():
    params = yaml.safe_load(Path("params.yaml").read_text())["model"]
    train_df = pd.read_csv("data/processed/train.csv")
    test_df = pd.read_csv("data/processed/test.csv")

    labels = sorted(train_df["queue"].unique().tolist())
    label_to_idx = {l: i for i, l in enumerate(labels)}

    feat = TextFeaturizer(max_features=params["max_features"]).fit(train_df["text"].tolist())
    X_train = [feat.encode(t) for t in train_df["text"]]
    y_train = [label_to_idx[q] for q in train_df["queue"]]
    X_test = [feat.encode(t) for t in test_df["text"]]
    y_test = [label_to_idx[q] for q in test_df["queue"]]

    torch.manual_seed(42)
    model = FastTextClassifier(len(feat.vocab), params["embed_dim"], len(labels))
    opt = torch.optim.Adam(model.parameters(), lr=params["lr"])
    criterion = nn.CrossEntropyLoss()

    setup_mlflow("ticketrouter")
    with mlflow.start_run(run_name="fasttext-scratch"):
        mlflow.log_params(params)
        bs = params["batch_size"]
        for epoch in range(params["epochs"]):
            model.train()
            idx = np.random.permutation(len(X_train))
            for start in range(0, len(idx), bs):
                b = idx[start:start + bs]
                t_in, off_in, y_in = collate_batch([X_train[i] for i in b], [y_train[i] for i in b])
                opt.zero_grad()
                loss = criterion(model(t_in, off_in), y_in)
                loss.backward()
                opt.step()

        model.eval()
        with torch.no_grad():
            t_in, off_in = collate_batch(X_test)
            preds = model(t_in, off_in).argmax(dim=1).tolist()

        metrics = {
            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
            "macro_f1": round(float(f1_score(y_test, preds, average="macro")), 4),
            "num_classes": len(labels),
        }
        mlflow.log_metrics({"accuracy": metrics["accuracy"], "macro_f1": metrics["macro_f1"]})

    Path("models").mkdir(exist_ok=True)
    Path("metrics").mkdir(exist_ok=True)
    torch.save(model.state_dict(), "models/model.pt")
    feat.save("models/featurizer.json")
    Path("models/config.json").write_text(json.dumps({
        "vocab_size": len(feat.vocab),
        "embed_dim": params["embed_dim"],
        "labels": labels,
    }, indent=2))
    Path("metrics/fasttext.json").write_text(json.dumps(metrics, indent=2))
    print("Trained FastText model:", metrics)

if __name__ == "__main__":
    main()
