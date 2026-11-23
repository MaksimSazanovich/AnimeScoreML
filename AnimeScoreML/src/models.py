import numpy as np

class LinearRegressionModel:
    """
    Линейная регрессия на NumPy:
    - веса W и смещение b
    - функция потерь MSE с L2-регуляризацией (Ridge) для предотвращения взрыва весов
    - градиентный спуск с отслеживанием потерь
    - сохранение/загрузка весов
    """
    def __init__(self, learning_rate=0.05, epochs=600, l2_reg=0.01):
        self.lr = learning_rate
        self.epochs = epochs
        self.l2_reg = l2_reg
        self.weights = None
        self.bias = 0.0
        self.loss_history = []

    def fit(self, X: np.ndarray, y: np.ndarray):
        n_samples, n_features = X.shape
        self.weights = np.zeros(n_features, dtype=np.float32)
        self.bias = float(np.mean(y))
        self.loss_history = []

        for epoch in range(self.epochs):
            # Прогноз: y_pred = X * W + b
            y_pred = np.dot(X, self.weights) + self.bias
            error = y_pred - y
            
            mse_loss = float(np.mean(error ** 2) + 0.5 * self.l2_reg * np.sum(self.weights ** 2))
            self.loss_history.append(mse_loss)
            
            # Вычисление градиентов
            # dLoss/dW = (2/N) * X.T * error + l2_reg * W
            # dLoss/db = (2/N) * sum(error)
            dw = (2.0 / n_samples) * np.dot(X.T, error) + self.l2_reg * self.weights
            db = (2.0 / n_samples) * np.sum(error)
            
            # Градиентный шаг с клиппингом для стабильности
            dw_clipped = np.clip(dw, -5.0, 5.0)
            db_clipped = np.clip(db, -5.0, 5.0)
            
            self.weights -= self.lr * dw_clipped
            self.bias -= self.lr * db_clipped

        return self

    def predict(self, X: np.ndarray) -> np.ndarray:
        raw = np.dot(X, self.weights) + self.bias
        # Ограничиваем шкалой от 1.0 до 5.0 согласно условиям задачи
        return np.clip(raw, 1.0, 5.0)

    def get_feature_importance(self, feature_names: list, top_k=15):
        """Возвращает коэффициенты с наибольшим абсолютным весом"""
        if self.weights is None or len(feature_names) != len(self.weights):
            return []
        items = list(zip(feature_names, self.weights))
        items.sort(key=lambda x: abs(x[1]), reverse=True)
        return [{"feature": name, "weight": round(float(w), 4)} for name, w in items[:top_k]]


class DecisionTreeRegressorCustom:
    """
    Дерево решений для регрессии на NumPy:
    - рекурсивное построение
    - эффективный поиск лучшего разбиения по MSE reduction
    - ограничения max_depth, min_samples_split, min_samples_leaf
    - субдискретизация признаков/порогов для быстрого обучения на матрицах признаков
    """
    def __init__(self, max_depth=6, min_samples_split=20, min_samples_leaf=10, max_features=None):
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.min_samples_leaf = min_samples_leaf
        self.max_features = max_features
        self.tree = None
        self.feature_importances_raw = None

    def _mse(self, y: np.ndarray) -> float:
        if len(y) == 0:
            return 0.0
        mean = np.mean(y)
        return float(np.mean((y - mean) ** 2))

    def _find_best_split(self, X: np.ndarray, y: np.ndarray):
        n_samples, n_features = X.shape
        if n_samples < self.min_samples_split:
            return None, None

        current_mse = self._mse(y)
        best_gain = -1.0
        best_feat = None
        best_thresh = None

        # Выбираем подмножество признаков для скорости
        if self.max_features is not None and self.max_features < n_features:
            feat_indices = np.random.choice(n_features, self.max_features, replace=False)
        else:
            feat_indices = np.arange(n_features)

        for feat_idx in feat_indices:
            vals = X[:, feat_idx]
            unique_vals = np.unique(vals)
            if len(unique_vals) <= 1:
                continue

            # Для непрерывных числовых признаков берем до 15 квантилей вместо всех значений
            if len(unique_vals) > 15:
                thresholds = np.quantile(unique_vals, np.linspace(0.1, 0.9, 10))
            else:
                thresholds = (unique_vals[:-1] + unique_vals[1:]) / 2.0

            for thresh in thresholds:
                left_mask = vals <= thresh
                right_mask = ~left_mask
                
                n_l = np.sum(left_mask)
                n_r = n_samples - n_l
                
                if n_l < self.min_samples_leaf or n_r < self.min_samples_leaf:
                    continue

                mse_l = self._mse(y[left_mask])
                mse_r = self._mse(y[right_mask])
                
                weighted_mse = (n_l * mse_l + n_r * mse_r) / n_samples
                gain = current_mse - weighted_mse

                if gain > best_gain:
                    best_gain = gain
                    best_feat = feat_idx
                    best_thresh = thresh

        return best_feat, best_thresh

    def _build_tree(self, X: np.ndarray, y: np.ndarray, depth=0):
        n_samples = len(y)
        leaf_val = float(np.mean(y)) if n_samples > 0 else 3.35

        if depth >= self.max_depth or n_samples < self.min_samples_split:
            return {"leaf": True, "value": leaf_val}

        feat_idx, thresh = self._find_best_split(X, y)
        if feat_idx is None:
            return {"leaf": True, "value": leaf_val}

        left_mask = X[:, feat_idx] <= thresh
        right_mask = ~left_mask

        left_child = self._build_tree(X[left_mask], y[left_mask], depth + 1)
        right_child = self._build_tree(X[right_mask], y[right_mask], depth + 1)

        return {
            "leaf": False,
            "feature": feat_idx,
            "threshold": float(thresh),
            "left": left_child,
            "right": right_child,
            "value": leaf_val
        }

    def fit(self, X: np.ndarray, y: np.ndarray):
        np.random.seed(42)
        self.tree = self._build_tree(X, y, depth=0)
        return self

    def _predict_row(self, node, x):
        while not node.get("leaf", False):
            if x[node["feature"]] <= node["threshold"]:
                node = node["left"]
            else:
                node = node["right"]
        return node["value"]

    def predict(self, X: np.ndarray) -> np.ndarray:
        if self.tree is None:
            raise RuntimeError("DecisionTree not fitted.")
        preds = np.array([self._predict_row(self.tree, row) for row in X], dtype=np.float32)
        return np.clip(preds, 1.0, 5.0)

    def get_top_splits(self, feature_names: list, max_depth=3):
        """Рекурсивно извлекает узлы верхних уровней дерева для визуализации"""
        splits = []
        def traverse(node, depth, path="Корень"):
            if node.get("leaf", False) or depth > max_depth:
                return
            feat_idx = node["feature"]
            feat_name = feature_names[feat_idx] if feat_idx < len(feature_names) else f"Feature {feat_idx}"
            splits.append({
                "depth": depth,
                "path": path,
                "feature": feat_name,
                "threshold": round(float(node["threshold"]), 3),
                "value": round(float(node["value"]), 3)
            })
            traverse(node["left"], depth + 1, f"{path} -> Лево")
            traverse(node["right"], depth + 1, f"{path} -> Право")
        traverse(self.tree, 0)
        return splits
