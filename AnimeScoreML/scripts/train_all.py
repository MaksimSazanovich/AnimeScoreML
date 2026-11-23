import pandas as pd
import numpy as np
import pickle
import json
import time
import os
import sys

# Добавляем корневую директорию проекта в sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from sklearn.model_selection import train_test_split
from src.preprocessing import AnimePreprocessor
from src.models import LinearRegressionModel, DecisionTreeRegressorCustom
from src.mlp import train_mlp, predict_mlp, AnimeMLP
import torch

def calculate_metrics(y_true: np.ndarray, y_pred: np.ndarray):
    mae = float(np.mean(np.abs(y_true - y_pred)))
    rmse = float(np.sqrt(np.mean((y_true - y_pred) ** 2)))
    ss_tot = float(np.sum((y_true - np.mean(y_true)) ** 2))
    ss_res = float(np.sum((y_true - y_pred) ** 2))
    r2 = float(1.0 - (ss_res / ss_tot)) if ss_tot > 0 else 0.0
    return {
        "mae": round(mae, 4),
        "rmse": round(rmse, 4),
        "r2": round(r2, 4)
    }

def run_training_pipeline(csv_path: str = None, models_dir: str = None):
    if csv_path is None:
        csv_path = os.path.join(BASE_DIR, 'data', 'Anime.csv')
    if models_dir is None:
        models_dir = os.path.join(BASE_DIR, 'models')

    os.makedirs(models_dir, exist_ok=True)
    
    print(f"1. Загрузка датасета: {csv_path}")
    raw_df = pd.read_csv(csv_path)
    total_raw_rows = len(raw_df)
    
    # 2. Очистка от пустых значений целевого признака
    df = raw_df.dropna(subset=['Rating']).copy()
    valid_rows = len(df)
    missing_ratings = total_raw_rows - valid_rows
    print(f"   Всего строк: {total_raw_rows}, валидных с рейтингом: {valid_rows}, пропусков: {missing_ratings}")
    
    # 3. Воспроизводимое разбиение 80/20 с seed=42
    train_df, test_df = train_test_split(df, test_size=0.2, random_state=42)
    print(f"   Обучающая выборка (train): {len(train_df)}, Тестовая (test): {len(test_df)}")
    
    # 4. Обучение препроцессора ТОЛЬКО на train_df
    print("2. Обучение препроцессора признаков на обучающей выборке...")
    preprocessor = AnimePreprocessor()
    preprocessor.fit(train_df)
    
    X_train = preprocessor.transform(train_df)
    y_train = train_df['Rating'].values.astype(np.float32)
    
    X_test = preprocessor.transform(test_df)
    y_test = test_df['Rating'].values.astype(np.float32)
    
    feature_names = preprocessor.feature_names_out_
    print(f"   Количество сформированных признаков: {X_train.shape[1]}")
    
    # 5. Baseline: константное предсказание среднего обучающей выборки
    baseline_pred = np.full_like(y_test, np.mean(y_train))
    baseline_metrics = calculate_metrics(y_test, baseline_pred)
    print(f"   Baseline metrics (mean train rating): {baseline_metrics}")
    
    # 6. Модель A: Linear Regression (NumPy)
    print("3. Обучение Модели A (Linear Regression на NumPy)...")
    t0 = time.time()
    lr_model = LinearRegressionModel(learning_rate=0.05, epochs=500, l2_reg=0.01)
    lr_model.fit(X_train, y_train)
    lr_train_time = round(time.time() - t0, 3)
    
    t0 = time.time()
    lr_test_preds = lr_model.predict(X_test)
    lr_pred_time = round(time.time() - t0, 4)
    lr_metrics = calculate_metrics(y_test, lr_test_preds)
    lr_metrics["train_time"] = lr_train_time
    lr_metrics["pred_time"] = lr_pred_time
    print(f"   Linear Regression: {lr_metrics}")
    
    # 7. Модель B: Decision Tree Regressor (NumPy)
    print("4. Обучение Модели B (Decision Tree Regressor на NumPy)...")
    t0 = time.time()
    dt_model = DecisionTreeRegressorCustom(max_depth=6, min_samples_split=20, min_samples_leaf=10)
    dt_model.fit(X_train, y_train)
    dt_train_time = round(time.time() - t0, 3)
    
    t0 = time.time()
    dt_test_preds = dt_model.predict(X_test)
    dt_pred_time = round(time.time() - t0, 4)
    dt_metrics = calculate_metrics(y_test, dt_test_preds)
    dt_metrics["train_time"] = dt_train_time
    dt_metrics["pred_time"] = dt_pred_time
    print(f"   Decision Tree: {dt_metrics}")
    
    # 8. Модель C: PyTorch MLP
    print("5. Обучение Модели C (PyTorch MLP)...")
    t0 = time.time()
    mlp_model, mlp_history = train_mlp(
        X_train, y_train,
        X_val=X_test, y_val=y_test,
        epochs=35, batch_size=64, lr=0.001
    )
    mlp_train_time = round(time.time() - t0, 3)
    
    t0 = time.time()
    mlp_test_preds = predict_mlp(mlp_model, X_test)
    mlp_pred_time = round(time.time() - t0, 4)
    mlp_metrics = calculate_metrics(y_test, mlp_test_preds)
    mlp_metrics["train_time"] = mlp_train_time
    mlp_metrics["pred_time"] = mlp_pred_time
    print(f"   PyTorch MLP: {mlp_metrics}")
    
    # 9. Формирование 12-15 пресетов из тестовой выборки (post-2020)
    post_2020_test = test_df[test_df['Release_year'] > 2020].copy()
    presets_sample = post_2020_test.head(15).copy()
    presets_list = []
    
    for _, row in presets_sample.iterrows():
        # Предсказания для этого пресета
        row_df = pd.DataFrame([row])
        x_row = preprocessor.transform(row_df)
        pred_lr = float(lr_model.predict(x_row)[0])
        pred_dt = float(dt_model.predict(x_row)[0])
        pred_mlp = float(predict_mlp(mlp_model, x_row)[0])
        actual = float(row['Rating'])
        
        presets_list.append({
            "id": int(row['Rank']) if pd.notna(row['Rank']) else int(_),
            "name": str(row['Name']),
            "type": str(row['Type']) if pd.notna(row['Type']) else "TV",
            "episodes": int(row['Episodes']) if pd.notna(row['Episodes']) else 12,
            "studio": str(row['Studio']) if pd.notna(row['Studio']) else "Unknown",
            "release_year": int(row['Release_year']) if pd.notna(row['Release_year']) else 2022,
            "release_season": str(row['Release_season']) if pd.notna(row['Release_season']) else "Unknown",
            "tags": str(row['Tags']) if pd.notna(row['Tags']) else "",
            "actual_rating": round(actual, 2),
            "predictions": {
                "lr": round(pred_lr, 2),
                "dt": round(pred_dt, 2),
                "mlp": round(pred_mlp, 2)
            },
            "errors": {
                "lr": round(abs(pred_lr - actual), 2),
                "dt": round(abs(pred_dt - actual), 2),
                "mlp": round(abs(pred_mlp - actual), 2)
            }
        })
        
    # 10. Формирование подборки тестовой выборки для UI проверки моделей
    test_catalog = []
    for _, row in test_df.head(100).iterrows():
        row_df = pd.DataFrame([row])
        x_row = preprocessor.transform(row_df)
        pred_lr = float(lr_model.predict(x_row)[0])
        pred_dt = float(dt_model.predict(x_row)[0])
        pred_mlp = float(predict_mlp(mlp_model, x_row)[0])
        actual = float(row['Rating'])
        test_catalog.append({
            "id": int(row['Rank']) if pd.notna(row['Rank']) else int(_),
            "name": str(row['Name']),
            "type": str(row['Type']) if pd.notna(row['Type']) else "TV",
            "episodes": int(row['Episodes']) if pd.notna(row['Episodes']) else 12,
            "studio": str(row['Studio']) if pd.notna(row['Studio']) else "Unknown",
            "release_year": int(row['Release_year']) if pd.notna(row['Release_year']) else 2020,
            "release_season": str(row['Release_season']) if pd.notna(row['Release_season']) else "Unknown",
            "tags": str(row['Tags']) if pd.notna(row['Tags']) else "",
            "actual_rating": round(actual, 2),
            "predictions": {
                "lr": round(pred_lr, 2),
                "dt": round(pred_dt, 2),
                "mlp": round(pred_mlp, 2)
            },
            "errors": {
                "lr": round(abs(pred_lr - actual), 2),
                "dt": round(abs(pred_dt - actual), 2),
                "mlp": round(abs(pred_mlp - actual), 2)
            }
        })
        
    # 11. Подготовка данных для визуализаций (графиков)
    # Распределение фактических оценок в тесте (гистограмма по интервалам)
    bins = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0]
    hist_counts, _ = np.histogram(y_test, bins=bins)
    rating_distribution = [
        {"range": f"{bins[i]}-{bins[i+1]}", "count": int(hist_counts[i]), "rating": float((bins[i] + bins[i+1]) / 2)}
        for i in range(len(hist_counts))
    ]
    
    # Разброс Факт против прогноза (выборка 80 точек для графика)
    sample_indices = np.random.choice(len(y_test), min(80, len(y_test)), replace=False)
    scatter_data = []
    for idx in sample_indices:
        scatter_data.append({
            "actual": round(float(y_test[idx]), 2),
            "lr": round(float(lr_test_preds[idx]), 2),
            "dt": round(float(dt_test_preds[idx]), 2),
            "mlp": round(float(mlp_test_preds[idx]), 2)
        })
    scatter_data.sort(key=lambda x: x["actual"])
    
    # Feature importance для Linear Regression
    lr_importance = lr_model.get_feature_importance(feature_names, top_k=15)
    
    # Top splits для Decision Tree
    dt_splits = dt_model.get_top_splits(feature_names, max_depth=3)

    # 12. Сохранение всех артефактов
    print("6. Сохранение моделей и метаданных...")
    with open(os.path.join(models_dir, 'preprocessor.pkl'), 'wb') as f:
        pickle.dump(preprocessor, f)
        
    with open(os.path.join(models_dir, 'lr.pkl'), 'wb') as f:
        pickle.dump(lr_model, f)
        
    with open(os.path.join(models_dir, 'dt.pkl'), 'wb') as f:
        pickle.dump(dt_model, f)
        
    torch.save(mlp_model.state_dict(), os.path.join(models_dir, 'mlp.pth'))
    
    # Сводный отчет о качестве и аналитике
    analytics_payload = {
        "status": "ready",
        "dataset_info": {
            "total_raw": total_raw_rows,
            "with_rating": valid_rows,
            "missing_rating": missing_ratings,
            "train_size": len(train_df),
            "test_size": len(test_df),
            "features_count": X_train.shape[1],
            "feature_names": feature_names
        },
        "metrics": {
            "baseline": baseline_metrics,
            "lr": lr_metrics,
            "dt": dt_metrics,
            "mlp": ml_metrics if 'ml_metrics' in locals() else mlp_metrics
        },
        "history_mlp": mlp_history,
        "rating_distribution": rating_distribution,
        "scatter_data": scatter_data,
        "lr_importance": lr_importance,
        "dt_splits": dt_splits,
        "presets": presets_list,
        "test_sample_count": len(test_catalog)
    }
    
    with open(os.path.join(models_dir, 'analytics.json'), 'w', encoding='utf-8') as f:
        json.dump(analytics_payload, f, ensure_ascii=False, indent=2)
        
    with open(os.path.join(models_dir, 'test_catalog.json'), 'w', encoding='utf-8') as f:
        json.dump(test_catalog, f, ensure_ascii=False, indent=2)
        
    print("Обучение всех моделей успешно завершено! Все артефакты сохранены в папку 'models/'.")
    return analytics_payload

if __name__ == '__main__':
    run_training_pipeline()
