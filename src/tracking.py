import os
import mlflow

def setup_mlflow(experiment_name: str = "ticketrouter"):
    uri = os.environ.get("MLFLOW_TRACKING_URI", "sqlite:///mlflow.db")
    mlflow.set_tracking_uri(uri)
    mlflow.set_experiment(experiment_name)
    return uri
