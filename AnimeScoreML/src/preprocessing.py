import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
import re

class AnimePreprocessor:
    """
    Препроцессор признаков аниме.
    Обучается ТОЛЬКО на обучающей выборке (train).
    Входные признаки:
      - Episodes: числовой (медиана + StandardScaler)
      - Release_year: числовой (медиана + StandardScaler)
      - Type: категориальный OneHot (TV, Movie, OVA, Web, Music и т.д.)
      - Studio: категориальный OneHot (топ-50 студий, остальные 'Other')
      - Release_season: категориальный OneHot (Spring, Summer, Fall, Winter, Unknown)
      - Tags: мультилейбл бинарные признаки для топ-40 жанров/тегов
    Целевой признак 'Rating' и рейтинг-ранги 'Rank' категорически исключены из входных признаков.
    """
    
    TOP_STUDIOS_COUNT = 50
    TOP_TAGS_COUNT = 40
    
    FEATURE_NAMES_BASE = ['Episodes', 'Release_year', 'Type', 'Studio', 'Release_season', 'Tags']
    
    def __init__(self):
        self.numeric_features = ['Episodes', 'Release_year']
        self.categorical_features = ['Type', 'Studio_clean', 'Release_season']
        
        self.top_studios = set()
        self.top_tags = []
        self.num_imputer = SimpleImputer(strategy='median')
        self.scaler = StandardScaler()
        self.onehot = OneHotEncoder(handle_unknown='ignore', sparse_output=False)
        self.is_fitted = False
        self.feature_names_out_ = []

    def _extract_tags(self, tags_series):
        def parse(t):
            if pd.isna(t) or not str(t).strip():
                return set()
            return set(re.split(r',\s*', str(t).strip()))
        return tags_series.apply(parse)

    def fit(self, df: pd.DataFrame):
        df_copy = df.copy()
        
        # 1. Студии - фиксируем топ-N
        studio_counts = df_copy['Studio'].fillna('Unknown').value_counts()
        self.top_studios = set(studio_counts.head(self.TOP_STUDIOS_COUNT).index)
        
        # 2. Теги/жанры - фиксируем топ-N
        parsed_tags = self._extract_tags(df_copy['Tags'])
        all_tags_list = [tag for sublist in parsed_tags for tag in sublist if tag]
        from collections import Counter
        tag_counts = Counter(all_tags_list)
        self.top_tags = [t for t, _ in tag_counts.most_common(self.TOP_TAGS_COUNT)]
        
        # 3. Числовые
        num_data = df_copy[self.numeric_features].values
        num_imputed = self.num_imputer.fit_transform(num_data)
        self.scaler.fit(num_imputed)
        
        # 4. Категориальные
        df_copy['Studio_clean'] = df_copy['Studio'].fillna('Unknown').apply(
            lambda s: s if s in self.top_studios else 'Other'
        )
        df_copy['Type'] = df_copy['Type'].fillna('Unknown')
        df_copy['Release_season'] = df_copy['Release_season'].fillna('Unknown')
        
        cat_data = df_copy[self.categorical_features].astype(str)
        self.onehot.fit(cat_data)
        
        # Формируем список имен признаков
        cat_names = list(self.onehot.get_feature_names_out(self.categorical_features))
        tag_names = [f"tag_{t}" for t in self.top_tags]
        self.feature_names_out_ = self.numeric_features + cat_names + tag_names
        
        self.is_fitted = True
        return self

    def transform(self, df: pd.DataFrame) -> np.ndarray:
        if not self.is_fitted:
            raise RuntimeError("AnimePreprocessor must be fitted before transforming data.")
        
        df_copy = df.copy()
        
        # Проверяем наличие всех колонок
        for col in self.numeric_features:
            if col not in df_copy.columns:
                df_copy[col] = np.nan
        for col in ['Type', 'Studio', 'Release_season', 'Tags']:
            if col not in df_copy.columns:
                df_copy[col] = np.nan
                
        # 1. Числовые признаки
        num_data = df_copy[self.numeric_features].values
        num_imputed = self.num_imputer.transform(num_data)
        num_scaled = self.scaler.transform(num_imputed)
        
        # 2. Категориальные
        df_copy['Studio_clean'] = df_copy['Studio'].fillna('Unknown').apply(
            lambda s: s if s in self.top_studios else 'Other'
        )
        df_copy['Type'] = df_copy['Type'].fillna('Unknown')
        df_copy['Release_season'] = df_copy['Release_season'].fillna('Unknown')
        
        cat_data = df_copy[self.categorical_features].astype(str)
        cat_encoded = self.onehot.transform(cat_data)
        
        # 3. Теги/жанры
        parsed_tags = self._extract_tags(df_copy['Tags'])
        tag_matrix = np.zeros((len(df_copy), len(self.top_tags)), dtype=np.float32)
        for i, tags_set in enumerate(parsed_tags):
            for j, target_tag in enumerate(self.top_tags):
                if target_tag in tags_set:
                    tag_matrix[i, j] = 1.0
                    
        X_all = np.hstack([num_scaled, cat_encoded, tag_matrix])
        return X_all.astype(np.float32)

    def fit_transform(self, df: pd.DataFrame) -> np.ndarray:
        return self.fit(df).transform(df)
