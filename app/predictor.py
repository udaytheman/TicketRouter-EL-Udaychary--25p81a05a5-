import json
from pathlib import Path
import torch
from src.features import TextFeaturizer
from src.model import FastTextClassifier

class TicketPredictor:
    def __init__(self, model_dir: str = "models"):
        m_dir = Path(model_dir)
        cfg = json.loads((m_dir / "config.json").read_text())
        self.labels = cfg["labels"]
        self.featurizer = TextFeaturizer.load(str(m_dir / "featurizer.json"))
        self.model = FastTextClassifier(cfg["vocab_size"], cfg["embed_dim"], len(self.labels))
        self.model.load_state_dict(torch.load(m_dir / "model.pt", map_location="cpu"))
        self.model.eval()

    def predict(self, text: str):
        ids = self.featurizer.encode(text)
        t = torch.tensor(ids, dtype=torch.long)
        off = torch.tensor([0], dtype=torch.long)
        with torch.no_grad():
            probs = torch.softmax(self.model(t, off), dim=1)[0]
            conf, idx = torch.max(probs, dim=0)
        return self.labels[int(idx)], round(float(conf), 4)
