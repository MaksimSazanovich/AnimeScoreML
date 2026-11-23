import os
import sys
import pickle
import json
import pandas as pd
import numpy as np
import torch

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from src.preprocessing import AnimePreprocessor
from src.models import LinearRegressionModel, DecisionTreeRegressorCustom
from src.mlp import AnimeMLP, predict_mlp

app = FastAPI(
    title="AnimeScoreML API",
    description="REST API для прогнозирования пользовательских рейтингов аниме (1-5) по метаданным",
    version="1.0.0"
)

# Разрешаем CORS для локального фронтенда
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODELS_DIR = os.path.join(BASE_DIR, "models")
DATA_DIR = os.path.join(BASE_DIR, "data")

preprocessor: Optional[AnimePreprocessor] = None
lr_model: Optional[LinearRegressionModel] = None
dt_model: Optional[DecisionTreeRegressorCustom] = None
mlp_model: Optional[AnimeMLP] = None
analytics_cache: Optional[Dict[str, Any]] = None
test_catalog_cache: Optional[List[Dict[str, Any]]] = None
is_training: bool = False

def load_artifacts():
    global preprocessor, lr_model, dt_model, mlp_model, analytics_cache, test_catalog_cache
    try:
        prep_path = os.path.join(MODELS_DIR, "preprocessor.pkl")
        lr_path = os.path.join(MODELS_DIR, "lr.pkl")
        dt_path = os.path.join(MODELS_DIR, "dt.pkl")
        mlp_path = os.path.join(MODELS_DIR, "mlp.pth")
        analytics_path = os.path.join(MODELS_DIR, "analytics.json")
        test_cat_path = os.path.join(MODELS_DIR, "test_catalog.json")

        if os.path.exists(prep_path):
            with open(prep_path, "rb") as f:
                preprocessor = pickle.load(f)
        if os.path.exists(lr_path):
            with open(lr_path, "rb") as f:
                lr_model = pickle.load(f)
        if os.path.exists(dt_path):
            with open(dt_path, "rb") as f:
                dt_model = pickle.load(f)
        if os.path.exists(mlp_path) and preprocessor is not None:
            input_size = len(preprocessor.feature_names_out_)
            mlp = AnimeMLP(input_size)
            mlp.load_state_dict(torch.load(mlp_path, map_location="cpu"))
            mlp.eval()
            mlp_model = mlp
        if os.path.exists(analytics_path):
            with open(analytics_path, "r", encoding="utf-8") as f:
                analytics_cache = json.load(f)
        if os.path.exists(test_cat_path):
            with open(test_cat_path, "r", encoding="utf-8") as f:
                test_catalog_cache = json.load(f)
    except Exception as e:
        print(f"Ошибка при загрузке артефактов: {e}")

load_artifacts()

class PredictionRequest(BaseModel):
    name: Optional[str] = "Новое аниме"
    type: Optional[str] = "TV"
    episodes: Optional[float] = 12
    studio: Optional[str] = "Unknown"
    release_year: Optional[float] = 2024
    release_season: Optional[str] = "Unknown"
    tags: Optional[str] = ""

class RetrainResponse(BaseModel):
    message: str
    status: str

@app.get("/status")
def get_status():
    dataset_path = os.path.join(DATA_DIR, "Anime.csv")
    has_dataset = os.path.exists(dataset_path)
    models_ready = (
        preprocessor is not None
        and lr_model is not None
        and dt_model is not None
        and mlp_model is not None
    )
    return {
        "has_dataset": has_dataset,
        "models_ready": models_ready,
        "is_training": is_training,
        "features_count": len(preprocessor.feature_names_out_) if preprocessor else 0
    }

@app.get("/options")
def get_options():
    """Доступные типы, сезоны и студии для селектов в формах"""
    return {
        "types": ["TV", "Movie", "Web", "OVA", "Music", "TV Sp", "DVD S", "Other"],
        "seasons": ["Spring", "Summer", "Fall", "Winter", "Unknown"],
        "top_studios": sorted(list(preprocessor.top_studios)) if preprocessor else ["Toei Animation", "Sunrise", "J.C.Staff", "MADHOUSE", "Production I.G", "Bones", "MAPPA", "ufotable", "Unknown"],
        "top_tags": preprocessor.top_tags if preprocessor else ["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Romance", "Sci Fi", "Shounen"]
    }

@app.post("/predict")
def predict_score(req: PredictionRequest):
    if not (preprocessor and lr_model and dt_model and mlp_model):
        raise HTTPException(
            status_code=400,
            detail="Модели еще не обучены. Пожалуйста, запустите обучение."
        )
    
    # Формируем DataFrame с одной строкой
    row = {
        "Type": req.type or "TV",
        "Episodes": req.episodes if req.episodes is not None else 12,
        "Studio": req.studio or "Unknown",
        "Release_year": req.release_year if req.release_year is not None else 2024,
        "Release_season": req.release_season or "Unknown",
        "Tags": req.tags or ""
    }
    
    df_row = pd.DataFrame([row])
    X = preprocessor.transform(df_row)
    
    pred_lr = float(lr_model.predict(X)[0])
    pred_dt = float(dt_model.predict(X)[0])
    pred_mlp = float(predict_mlp(mlp_model, X)[0])
    
    return {
        "name": req.name,
        "features": row,
        "predictions": {
            "lr": round(pred_lr, 2),
            "dt": round(pred_dt, 2),
            "mlp": round(pred_mlp, 2)
        }
    }

@app.get("/presets")
def get_presets():
    if analytics_cache and "presets" in analytics_cache:
        return analytics_cache["presets"]
    return []

@app.get("/test-catalog")
def get_test_catalog(
    search: Optional[str] = None,
    genre: Optional[str] = None,
    anime_type: Optional[str] = None,
    year: Optional[int] = None
):
    if not test_catalog_cache:
        return []
    
    results = test_catalog_cache
    if search:
        s_lower = search.lower()
        results = [x for x in results if s_lower in x["name"].lower() or s_lower in x["studio"].lower()]
    if anime_type and anime_type != "Все типы":
        results = [x for x in results if x["type"] == anime_type]
    if year:
        results = [x for x in results if x["release_year"] == year]
    if genre and genre != "Все жанры":
        results = [x for x in results if genre.lower() in x["tags"].lower()]
        
    return results

@app.get("/analytics")
def get_analytics():
    if not analytics_cache:
        raise HTTPException(status_code=400, detail="Аналитика пока недоступна.")
    return analytics_cache

def bg_train():
    global is_training
    is_training = True
    try:
        from scripts.train_all import run_training_pipeline
        run_training_pipeline()
        load_artifacts()
    finally:
        is_training = False

@app.post("/retrain", response_model=RetrainResponse)
def retrain_models(background_tasks: BackgroundTasks):
    global is_training
    if is_training:
        return RetrainResponse(message="Обучение уже запущено в фоне", status="running")
    
    background_tasks.add_task(bg_train)
    return RetrainResponse(message="Обучение успешно запущено в фоне", status="started")
