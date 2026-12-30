from pathlib import Path
import yaml
import pandas as pd
from sklearn.model_selection import train_test_split

def main():
    params = yaml.safe_load(Path("params.yaml").read_text())["data"]
    df = pd.read_csv(params["raw_path"])
    df["text"] = (df["subject"].fillna("") + " " + df["body"].fillna("")).str.strip()
    train_df, test_df = train_test_split(
        df[["ticket_id", "text", "queue"]],
        test_size=params["test_size"],
        random_state=params["random_state"],
        stratify=df["queue"],
    )
    Path(params["train_path"]).parent.mkdir(parents=True, exist_ok=True)
    train_df.to_csv(params["train_path"], index=False)
    test_df.to_csv(params["test_path"], index=False)
    train_df.to_csv("reference_monitoring.csv", index=False)
    print(f"Prepared train={len(train_df)}, test={len(test_df)}")

if __name__ == "__main__":
    main()
