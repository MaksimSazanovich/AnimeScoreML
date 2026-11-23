import pandas as pd
import pickle
from src.preprocessing import AnimePreprocessor

df = pd.read_csv('data/Anime.csv')
with open('models/preprocessor.pkl', 'rb') as f:
    p = pickle.load(f)
X = p.transform(df.dropna(subset=['Rating']).head(1))
print(X.shape[1])
