import json
import re
from collections import Counter
from pathlib import Path
from typing import Dict, List

TOKEN_RE = re.compile(r"[a-z0-9]+")

def tokenize(text: str) -> List[str]:
    return TOKEN_RE.findall((text or "").lower())

class TextFeaturizer:
    def __init__(self, max_features: int = 10000):
        self.max_features = max_features
        self.vocab: Dict[str, int] = {"<pad>": 0, "<unk>": 1}

    def fit(self, texts: List[str]):
        counts = Counter()
        for t in texts:
            counts.update(tokenize(t))
        for tok, _ in counts.most_common(self.max_features - 2):
            self.vocab[tok] = len(self.vocab)
        return self

    def encode(self, text: str) -> List[int]:
        unk = self.vocab["<unk>"]
        return [self.vocab.get(tok, unk) for tok in tokenize(text)] or [unk]

    def save(self, path: str):
        Path(path).write_text(json.dumps({
            "max_features": self.max_features,
            "vocab": self.vocab,
        }))

    @classmethod
    def load(cls, path: str) -> "TextFeaturizer":
        data = json.loads(Path(path).read_text())
        obj = cls(max_features=data["max_features"])
        obj.vocab = data["vocab"]
        return obj
