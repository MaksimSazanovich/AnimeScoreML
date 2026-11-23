import type { FC } from 'react';
import { ArrowLeft, Image as ImageIcon, Info } from 'lucide-react';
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
  const actualRating = anime?.actual_rating;
  const hasActual = actualRating !== undefined && actualRating !== null;

  return (
    <div className="space-y-8 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-sky-400">
            ПРЕДСКАЗАНИЕ / РЕЗУЛЬТАТ
          </span>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight mt-1 mb-1">
            Сравнение прогнозов
          </h1>
          <p className="text-sm text-slate-400">
            Три модели, единая шкала 1–5.{' '}
            {predictions ? 'Прогнозы рассчитаны по входным метаданным.' : 'Результаты ещё не рассчитаны.'}
          </p>
        </div>

        <button
          onClick={onBackToSelection}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121A2C] hover:bg-[#162035] border border-[#202D44] text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>К выбору аниме</span>
        </button>
      </div>

      <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5 min-w-0">
          <div className="w-16 h-20 rounded-lg bg-[#0A0F1A] border border-[#1E293B] flex flex-col items-center justify-center text-slate-500 shrink-0">
            <ImageIcon className="w-5 h-5 mb-1 text-slate-600" />
            <span className="text-[9px]">Нет постера</span>
          </div>

          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700 mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              <span>{anime ? 'Тайтл выбран' : 'Тайтл не выбран'}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-100 truncate">
              {anime ? anime.name : 'Метаданные ожидают загрузки'}
            </h2>
            <div className="text-xs text-slate-400 mt-1 flex flex-wrap gap-x-3 gap-y-1">
              <span>Год: <strong className="text-slate-300 font-normal">{anime?.release_year ?? '—'}</strong></span>
              <span>Тип: <strong className="text-slate-300 font-normal">{anime?.type ?? '—'}</strong></span>
              <span>Студия: <strong className="text-slate-300 font-normal">{anime?.studio ?? '—'}</strong></span>
              <span>Эпизоды: <strong className="text-slate-300 font-normal">{anime?.episodes ?? '—'}</strong></span>
            </div>
          </div>
        </div>

        <div className="text-left md:text-right border-t md:border-t-0 md:border-l border-[#1E293B] pt-4 md:pt-0 md:pl-6 shrink-0">
          <div className="text-xs text-slate-400">Фактическая оценка</div>
          <div className="text-2xl font-bold font-mono text-sky-400 mt-0.5">
            {hasActual ? actualRating.toFixed(2) : '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {hasActual ? 'Из отложенной тестовой выборки' : 'Не предоставлена (пользовательский ввод)'}
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-sky-950/20 border border-sky-800/30 flex items-start gap-3">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed text-slate-300">
          {predictions ? (
            <span>
              Прогнозы получены на основе одной и той же матрицы предобработанных метаданных. Шкала ограничена интервалом [1.0, 5.0].
            </span>
          ) : (
            <span>
              <strong className="text-sky-300">Предсказание пока недоступно. </strong>
              Выберите тайтл после подготовки данных и обучения моделей.
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] relative flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-100">Linear Regression</h3>
              <span className="w-2 h-2 rounded-full bg-sky-400" />
            </div>

            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>{predictions ? 'Прогноз рассчитан' : 'Ожидает обучения'}</span>
            </div>

            <div className="my-2">
              <div className="text-3xl font-extrabold font-mono text-slate-100">
                {predictions ? predictions.lr.toFixed(2) : '—'}
                <span className="text-sm font-normal text-slate-500 ml-1">/ 5</span>
              </div>
            </div>

            <div className="w-full bg-[#0A0F1A] h-1.5 rounded-full overflow-hidden mt-3 mb-1">
              <div 
                className="bg-sky-400 h-full rounded-full transition-all duration-500"
                style={{ width: predictions ? `${((predictions.lr - 1) / 4) * 100}%` : '0%' }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-600 font-mono">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-[#1E293B] text-xs">
            <div className="flex justify-between items-center text-slate-400">
              <span>Абсолютная ошибка:</span>
              <span className="font-mono font-semibold text-slate-200">
                {errors ? errors.lr.toFixed(2) : '—'}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              {hasActual ? '|Факт - Прогноз|' : 'Доступно только при известном факте'}
            </p>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] relative flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-100">Decision Tree</h3>
              <span className="w-2 h-2 rounded-full bg-teal-400" />
            </div>

            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
              <span>{predictions ? 'Прогноз рассчитан' : 'Ожидает обучения'}</span>
            </div>

            <div className="my-2">
              <div className="text-3xl font-extrabold font-mono text-slate-100">
                {predictions ? predictions.dt.toFixed(2) : '—'}
                <span className="text-sm font-normal text-slate-500 ml-1">/ 5</span>
              </div>
            </div>

            <div className="w-full bg-[#0A0F1A] h-1.5 rounded-full overflow-hidden mt-3 mb-1">
              <div 
                className="bg-teal-400 h-full rounded-full transition-all duration-500"
                style={{ width: predictions ? `${((predictions.dt - 1) / 4) * 100}%` : '0%' }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-600 font-mono">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-[#1E293B] text-xs">
            <div className="flex justify-between items-center text-slate-400">
              <span>Абсолютная ошибка:</span>
              <span className="font-mono font-semibold text-slate-200">
                {errors ? errors.dt.toFixed(2) : '—'}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              {hasActual ? '|Факт - Прогноз|' : 'Доступно только при известном факте'}
            </p>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] relative flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-100">PyTorch MLP</h3>
              <span className="w-2 h-2 rounded-full bg-purple-400" />
            </div>

            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              <span>{predictions ? 'Прогноз рассчитан' : 'Ожидает обучения'}</span>
            </div>

            <div className="my-2">
              <div className="text-3xl font-extrabold font-mono text-slate-100">
                {predictions ? predictions.mlp.toFixed(2) : '—'}
                <span className="text-sm font-normal text-slate-500 ml-1">/ 5</span>
              </div>
            </div>

            <div className="w-full bg-[#0A0F1A] h-1.5 rounded-full overflow-hidden mt-3 mb-1">
              <div 
                className="bg-purple-400 h-full rounded-full transition-all duration-500"
                style={{ width: predictions ? `${((predictions.mlp - 1) / 4) * 100}%` : '0%' }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-600 font-mono">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-[#1E293B] text-xs">
            <div className="flex justify-between items-center text-slate-400">
              <span>Абсолютная ошибка:</span>
              <span className="font-mono font-semibold text-slate-200">
                {errors ? errors.mlp.toFixed(2) : '—'}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              {hasActual ? '|Факт - Прогноз|' : 'Доступно только при известном факте'}
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-sm text-slate-100">Прогнозы моделей и фактическая оценка</h3>
            <p className="text-xs text-slate-400 mt-0.5">Оценка · шкала 1–5</p>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {predictions ? '3 прогноза' : 'Нет данных'}
          </span>
        </div>

        {predictions ? (
          <div className="space-y-4 py-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-sky-300 font-medium">Linear Regression</span>
                <span className="font-mono text-slate-200">{predictions.lr.toFixed(2)}</span>
              </div>
              <div className="w-full bg-[#0A0F1A] h-3 rounded-md overflow-hidden">
                <div 
                  className="bg-sky-400 h-full rounded-md transition-all duration-500"
                  style={{ width: `${((predictions.lr - 1) / 4) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-teal-300 font-medium">Decision Tree</span>
                <span className="font-mono text-slate-200">{predictions.dt.toFixed(2)}</span>
              </div>
              <div className="w-full bg-[#0A0F1A] h-3 rounded-md overflow-hidden">
                <div 
                  className="bg-teal-400 h-full rounded-md transition-all duration-500"
                  style={{ width: `${((predictions.dt - 1) / 4) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-purple-300 font-medium">PyTorch MLP</span>
                <span className="font-mono text-slate-200">{predictions.mlp.toFixed(2)}</span>
              </div>
              <div className="w-full bg-[#0A0F1A] h-3 rounded-md overflow-hidden">
                <div 
                  className="bg-purple-400 h-full rounded-md transition-all duration-500"
                  style={{ width: `${((predictions.mlp - 1) / 4) * 100}%` }}
                />
              </div>
            </div>

            {hasActual && (
              <div className="pt-2 border-t border-[#1E293B]">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-emerald-400 font-semibold">Фактическая оценка (Истина)</span>
                  <span className="font-mono font-bold text-emerald-400">{actualRating.toFixed(2)}</span>
                </div>
                <div className="w-full bg-[#0A0F1A] h-3 rounded-md overflow-hidden">
                  <div 
                    className="bg-emerald-400 h-full rounded-md transition-all duration-500"
                    style={{ width: `${((actualRating - 1) / 4) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-44 border border-dashed border-[#1E293B] rounded-xl flex flex-col items-center justify-center text-slate-500">
            <span className="text-xs">Данные появятся после предсказания</span>
            <span className="text-[11px] text-slate-600 mt-1">Прогнозы и факт ещё не рассчитаны</span>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-[#1E293B] flex items-center justify-between text-[11px] text-slate-500">
          <span>Фактическая оценка и её линия отображаются только при наличии реального значения.</span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-sky-400" /> Linear Reg</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-teal-400" /> Decision Tree</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-purple-400" /> MLP</span>
          </div>
        </div>
      </div>
    </div>
  );
};
