import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np

class AnimeMLP(nn.Module):
    """
    Полносвязная нейронная сеть для регрессии рейтинга аниме:
    - Несколько скрытых слоев с BatchNorm и Dropout для регуляризации
    - Нелинейная активация ReLU
    - Выходной слой со скалярной оценкой
    """
    def __init__(self, input_size: int):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_size, 128),
            nn.BatchNorm1d(128),
            nn.ReLU(),
            nn.Dropout(0.15),
            
            nn.Linear(128, 64),
            nn.BatchNorm1d(64),
            nn.ReLU(),
            nn.Dropout(0.1),
            
            nn.Linear(64, 32),
            nn.ReLU(),
            
            nn.Linear(32, 1)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)


def train_mlp(
    X_train: np.ndarray,
    y_train: np.ndarray,
    X_val: np.ndarray = None,
    y_val: np.ndarray = None,
    epochs: int = 40,
    batch_size: int = 64,
    lr: float = 0.001,
    seed: int = 42
):
    torch.manual_seed(seed)
    np.random.seed(seed)
    
    input_size = X_train.shape[1]
    model = AnimeMLP(input_size)
    criterion = nn.MSELoss()
    optimizer = optim.Adam(model.parameters(), lr=lr, weight_decay=1e-4)
    
    X_t = torch.tensor(X_train, dtype=torch.float32)
    y_t = torch.tensor(y_train, dtype=torch.float32).view(-1, 1)
    
    dataset = torch.utils.data.TensorDataset(X_t, y_t)
    dataloader = torch.utils.data.DataLoader(dataset, batch_size=batch_size, shuffle=True)
    
    history = []
    
    for epoch in range(epochs):
        model.train()
        epoch_losses = []
        for b_X, b_y in dataloader:
            optimizer.zero_grad()
            preds = model(b_X)
            loss = criterion(preds, b_y)
            loss.backward()
            optimizer.step()
            epoch_losses.append(loss.item())
            
        train_loss = float(np.mean(epoch_losses))
        val_loss = None
        
        if X_val is not None and y_val is not None:
            model.eval()
            with torch.no_grad():
                val_X_t = torch.tensor(X_val, dtype=torch.float32)
                val_y_t = torch.tensor(y_val, dtype=torch.float32).view(-1, 1)
                val_preds = model(val_X_t)
                val_loss = float(criterion(val_preds, val_y_t).item())
                
        history.append({
            "epoch": epoch + 1,
            "train_loss": round(train_loss, 4),
            "val_loss": round(val_loss, 4) if val_loss is not None else round(train_loss, 4)
        })
        
    return model, history


def predict_mlp(model: AnimeMLP, X: np.ndarray) -> np.ndarray:
    model.eval()
    with torch.no_grad():
        x_tensor = torch.tensor(X, dtype=torch.float32)
        preds = model(x_tensor).numpy().flatten()
    return np.clip(preds, 1.0, 5.0)
