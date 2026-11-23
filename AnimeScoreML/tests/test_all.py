import pytest
import numpy as np
import pandas as pd
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from src.preprocessing import AnimePreprocessor
from src.models import LinearRegressionModel, DecisionTreeRegressorCustom
from src.mlp import train_mlp, predict_mlp
from scripts.train_all import calculate_metrics
from fastapi.testclient import TestClient
from backend.main import app

@pytest.fixture
def sample_dataframe():
    return pd.DataFrame({
        'Name': ['Anime A', 'Anime B', 'Anime C', 'Anime D', 'Anime E'],
        'Type': ['TV', 'Movie', 'OVA', 'TV', 'Web'],
        'Episodes': [12.0, 1.0, 6.0, np.nan, 24.0],
        'Studio': ['Bones', 'MADHOUSE', 'Unknown', 'Bones', 'OtherStudio'],
        'Release_season': ['Spring', 'Summer', np.nan, 'Fall', 'Winter'],
        'Release_year': [2021.0, 2022.0, np.nan, 2023.0, 2020.0],
        'Tags': ['Action, Fantasy', 'Drama', 'Comedy, Romance', 'Action', 'Sci Fi'],
        'Rating': [3.5, 4.2, 2.8, 3.9, 3.1],
        'Rank': [100, 20, 500, 80, 400]
    })

def test_preprocessor_fit_transform(sample_dataframe):
    preprocessor = AnimePreprocessor()
    preprocessor.fit(sample_dataframe)
    X = preprocessor.transform(sample_dataframe)
    
    assert preprocessor.is_fitted
    assert isinstance(X, np.ndarray)
    assert X.shape[0] == len(sample_dataframe)
    assert not np.isnan(X).any(), "Матрица признаков не должна содержать NaN"

def test_target_leakage_absence(sample_dataframe):
    preprocessor = AnimePreprocessor()
    preprocessor.fit(sample_dataframe)
    feature_names = preprocessor.feature_names_out_
    
    assert 'Rating' not in feature_names
    assert 'Rank' not in feature_names
    for name in feature_names:
        assert 'Rating' not in name
        assert 'Rank' not in name

def test_linear_regression():
    # На стандартизованных данных
    np.random.seed(42)
    X = np.random.randn(50, 4).astype(np.float32)
    true_w = np.array([0.3, -0.2, 0.5, 0.1], dtype=np.float32)
    y = np.dot(X, true_w) + 3.3
    
    model = LinearRegressionModel(learning_rate=0.05, epochs=400, l2_reg=0.0)
    model.fit(X, y)
    preds = model.predict(X)
    
    assert len(preds) == len(y)
    assert np.all(preds >= 1.0) and np.all(preds <= 5.0)
    mse = np.mean((preds - y) ** 2)
    assert mse < 0.1, f"MSE должно быть < 0.1, получено {mse}"

def test_decision_tree_regressor():
    X = np.array([[10.0, 1.0], [12.0, 1.0], [50.0, 0.0], [52.0, 0.0]], dtype=np.float32)
    y = np.array([2.0, 2.2, 4.5, 4.7], dtype=np.float32)
    
    model = DecisionTreeRegressorCustom(max_depth=3, min_samples_split=2, min_samples_leaf=1)
    model.fit(X, y)
    preds = model.predict(X)
    
    assert len(preds) == len(y)
    assert np.all(preds >= 1.0) and np.all(preds <= 5.0)

def test_pytorch_mlp():
    X = np.random.randn(20, 10).astype(np.float32)
    y = np.random.uniform(2.0, 4.5, size=20).astype(np.float32)
    
    model, history = train_mlp(X, y, epochs=5, batch_size=4)
    preds = predict_mlp(model, X)
    
    assert len(preds) == len(y)
    assert len(history) == 5
    assert np.all(preds >= 1.0) and np.all(preds <= 5.0)

def test_metrics_calculation():
    y_true = np.array([3.0, 4.0, 5.0])
    y_pred = np.array([3.0, 4.0, 5.0])
    metrics = calculate_metrics(y_true, y_pred)
    assert metrics["mae"] == 0.0
    assert metrics["rmse"] == 0.0
    assert metrics["r2"] == 1.0

def test_fastapi_endpoints():
    client = TestClient(app)
    
    res_status = client.get("/status")
    assert res_status.status_code == 200
    assert "models_ready" in res_status.json()
    
    res_opts = client.get("/options")
    assert res_opts.status_code == 200
    assert "types" in res_opts.json()
    
    res_pred = client.post("/predict", json={
        "name": "Тест Тайтл",
        "type": "TV",
        "episodes": 12,
        "studio": "Bones",
        "release_year": 2023,
        "tags": "Action, Fantasy"
    })
    assert res_pred.status_code == 200
    data = res_pred.json()
    assert "predictions" in data
    assert "lr" in data["predictions"]
    assert "dt" in data["predictions"]
    assert "mlp" in data["predictions"]
    assert 1.0 <= data["predictions"]["lr"] <= 5.0
    assert 1.0 <= data["predictions"]["dt"] <= 5.0
    assert 1.0 <= data["predictions"]["mlp"] <= 5.0
    
    res_presets = client.get("/presets")
    assert res_presets.status_code == 200
    assert isinstance(res_presets.json(), list)
    
    res_analytics = client.get("/analytics")
    assert res_analytics.status_code == 200
    assert "metrics" in res_analytics.json()
