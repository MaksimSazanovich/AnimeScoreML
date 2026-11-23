import pandas as pd
from src.preprocessing import AnimePreprocessor
import pickle

try:
    df = pd.read_csv('data/Anime.csv')
    with open('models/preprocessor.pkl', 'rb') as f:
        p = pickle.load(f)
    X = p.transform(df.dropna(subset=['Rating']).head(1))
    print(f"Pipeline works, output shape: {X.shape}")
except Exception as e:
    print(f"Pipeline error: {e}")
