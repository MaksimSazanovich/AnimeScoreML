#!/bin/bash
set -e

# Переход в директорию проекта AnimeScoreML (важно при запуске двойным кликом из Finder)
ROOT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
APP_DIR="$ROOT_DIR/AnimeScoreML"

# Добавляем стандартные пути macOS (Homebrew, nvm), чтобы npm и python3 находились из Finder
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  source "$HOME/.nvm/nvm.sh"
fi

if [ ! -f "$APP_DIR/run.sh" ]; then
  echo "Ошибка: не найден скрипт $APP_DIR/run.sh"
  read -p "Нажмите Enter для выхода..."
  exit 1
fi

cd "$APP_DIR"
chmod +x ./run.sh
exec ./run.sh
