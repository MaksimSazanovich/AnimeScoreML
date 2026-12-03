import type { FC } from 'react';
import type { AnimeItem, Predictions, PredictionErrors } from '../api';

interface PredictionResultsScreenProps {
  anime: AnimeItem | null;
  predictions: Predictions | null;
  errors: PredictionErrors | null;
  onBackToSelection: () => void;
}

export const PredictionResultsScreen: FC<PredictionResultsScreenProps> = ({
  anime,
  predictions,
  errors,
  onBackToSelection,
}) => {
  const actual = anime?.actual_rating;

  const modelCards = [
    {
      name: 'Linear Regression',
      score: predictions?.lr,
      error: errors?.lr,
    },
    {
      name: 'Decision Tree',
      score: predictions?.dt,
      error: errors?.dt,
    },
    {
      name: 'PyTorch MLP',
      score: predictions?.mlp,
      error: errors?.mlp,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <h1 className="text-[32px] font-semibold tracking-tight text-white leading-tight">
          Сравнение прогнозов
        </h1>
        <p className="text-[14px] text-[#8E8E8E] mt-2">
          Linear Regression, Decision Tree и PyTorch MLP · единая шкала от 1 до 5
        </p>
      </div>

      {/* Кнопка назад */}
      <div>
        <button
          onClick={onBackToSelection}
          className="bg-[#1A1A1A] hover:bg-[#222222] border border-[#2A2A2A] text-[#E5E5E5] text-[13px] font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          К выбору аниме
        </button>
      </div>

      {/* Карточка выбранного тайтла */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-5 min-w-0">
          <div className="w-[72px] h-[96px] bg-[#222222] rounded-lg overflow-hidden flex items-center justify-center text-[11px] text-[#777777] shrink-0">
            {anime?.poster_url ? (
              <img
                src={anime.poster_url}
                alt={anime.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>Нет постера</span>
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold text-white truncate">
              {anime ? anime.name : 'Тайтл не выбран'}
            </h2>
            <p className="text-[13px] text-[#8E8E8E] mt-1.5 leading-relaxed">
              {anime
                ? `Год: ${anime.release_year} · Тип: ${anime.type} · Студия: ${anime.studio} · Эпизоды: ${anime.episodes}${
                    anime.tags ? ` · Жанры: ${anime.tags}` : ''
                  }`
                : 'Год: — · Тип: — · Жанры: — · Эпизоды: —'}
            </p>
          </div>
        </div>

        <div className="sm:text-right shrink-0">
          <p className="text-[12px] text-[#8E8E8E]">Фактическая оценка</p>
          <p className="text-[28px] font-semibold text-white mt-1 tracking-tight">
            {actual !== undefined ? `${actual.toFixed(2)} / 5` : '— / 5'}
          </p>
          <p className="text-[12px] text-[#777777] mt-0.5">
            {actual !== undefined ? 'Из тестовой выборки' : 'Не предоставлена'}
          </p>
        </div>
      </div>

      {/* Статусная плашка, если прогнозов ещё нет */}
      {!predictions && (
        <div className="bg-[#181818] border border-[#262626] rounded-xl px-5 py-4">
          <p className="text-[14px] font-medium text-white">Прогнозы ещё не рассчитаны</p>
          <p className="text-[12px] text-[#8E8E8E] mt-1">
            Выберите тайтл после подготовки данных и обучения моделей.
          </p>
        </div>
      )}

      {/* 3 карточки моделей */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modelCards.map((m) => {
          const pct = m.score !== undefined ? Math.min(100, Math.max(0, (m.score / 5) * 100)) : 0;
          return (
            <div
              key={m.name}
              className="bg-[#181818] border border-[#262626] rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-[14px] font-semibold text-white">{m.name}</h3>
                <p className="text-[36px] font-semibold text-white mt-5 tracking-tight">
                  {m.score !== undefined ? `${m.score.toFixed(2)} / 5` : '— / 5'}
                </p>
                {m.score !== undefined && (
                  <div className="h-1 bg-[#262626] rounded-full mt-3 overflow-hidden">
                    <div
                      className="h-full bg-[#F25454] rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-[#222222] space-y-2">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-[#8E8E8E]">Абсолютная ошибка</span>
                  <span className="text-white font-medium">
                    {m.error !== undefined ? m.error.toFixed(2) : '—'}
                  </span>
                </div>
                <p className="text-[12px] text-[#777777]">
                  {m.score !== undefined ? 'Расчёт выполнен' : 'Ожидает обучения'}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Сноски */}
      <div className="space-y-1.5 text-[12px] text-[#777777] pt-1">
        <p>Без фактической оценки абсолютная ошибка не рассчитывается.</p>
        {!predictions && (
          <p>Прогнозы и метрики появятся после подготовки данных и обучения моделей.</p>
        )}
      </div>
    </div>
  );
};
