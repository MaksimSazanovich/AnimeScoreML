import type { FC } from 'react';
import type { AnalyticsData, AppStatus } from '../api';

interface AnalyticsScreenProps {
  analytics: AnalyticsData | null;
  status: AppStatus | null;
  onTriggerRetrain: () => void;
}

export const AnalyticsScreen: FC<AnalyticsScreenProps> = ({
  analytics,
  status,
  onTriggerRetrain,
}) => {
  const isTraining = status?.is_training ?? false;
  const hasData = Boolean(analytics && analytics.status === 'ready');

  const rows = [
    {
      name: 'Baseline (среднее)',
      mae: analytics?.metrics?.baseline?.mae,
      rmse: analytics?.metrics?.baseline?.rmse,
      r2: analytics?.metrics?.baseline?.r2,
      trainTime: 0.0,
      state: hasData ? 'Готово' : 'Ожидает обучения',
    },
    {
      name: 'Linear Regression',
      mae: analytics?.metrics?.lr?.mae,
      rmse: analytics?.metrics?.lr?.rmse,
      r2: analytics?.metrics?.lr?.r2,
      trainTime: analytics?.metrics?.lr?.train_time,
      state: hasData ? 'Готово' : 'Ожидает обучения',
    },
    {
      name: 'Decision Tree',
      mae: analytics?.metrics?.dt?.mae,
      rmse: analytics?.metrics?.dt?.rmse,
      r2: analytics?.metrics?.dt?.r2,
      trainTime: analytics?.metrics?.dt?.train_time,
      state: hasData ? 'Готово' : 'Ожидает обучения',
    },
    {
      name: 'PyTorch MLP',
      mae: analytics?.metrics?.mlp?.mae,
      rmse: analytics?.metrics?.mlp?.rmse,
      r2: analytics?.metrics?.mlp?.r2,
      trainTime: analytics?.metrics?.mlp?.train_time,
      state: hasData ? 'Готово' : 'Ожидает обучения',
    },
  ];

  const maxDistCount = analytics?.rating_distribution
    ? Math.max(...analytics.rating_distribution.map((d) => d.count), 1)
    : 1;

  const topWeights = analytics?.lr_importance?.slice(0, 8) || [];
  const maxAbsWeight = topWeights.length
    ? Math.max(...topWeights.map((w) => Math.abs(w.weight)), 0.01)
    : 1;

  const mlpHistory = analytics?.history_mlp || [];
  const maxLoss = mlpHistory.length
    ? Math.max(...mlpHistory.map((h) => Math.max(h.train_loss, h.val_loss)), 0.1)
    : 1;

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <h1 className="text-[32px] font-semibold tracking-tight text-white leading-tight">
          Аналитика
        </h1>
        <p className="text-[14px] text-[#8E8E8E] mt-2">
          Качество моделей и ошибки на отложенной тестовой выборке.
        </p>
      </div>

      {/* Кнопка переобучения */}
      <div>
        <button
          onClick={onTriggerRetrain}
          disabled={isTraining}
          className="bg-[#1A1A1A] hover:bg-[#222222] disabled:opacity-60 border border-[#2A2A2A] text-[#E5E5E5] text-[13px] font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          {isTraining ? 'Обучение моделей...' : 'Обновить метрики'}
        </button>
      </div>

      {/* Плашка статуса */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl px-5 py-3.5 text-[13px] text-[#A0A0A0]">
        {hasData && analytics
          ? `Датасет: ${analytics.dataset_info.with_rating.toLocaleString('ru-RU')} записей с рейтингом · Train: ${analytics.dataset_info.train_size.toLocaleString('ru-RU')} · Test: ${analytics.dataset_info.test_size.toLocaleString('ru-RU')} · Признаков: ${analytics.dataset_info.features_count}`
          : 'Нет измерений. Для расчёта нужны обученные модели, фактические оценки и прогнозы на тестовой выборке.'}
      </div>

      {/* Таблица метрик */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-[#262626] text-[12px] text-[#8E8E8E]">
              <th className="py-3.5 px-5 font-medium">Модель</th>
              <th className="py-3.5 px-4 font-medium">MAE ↓</th>
              <th className="py-3.5 px-4 font-medium">RMSE ↓</th>
              <th className="py-3.5 px-4 font-medium">R² ↑</th>
              <th className="py-3.5 px-4 font-medium">Обучение, с</th>
              <th className="py-3.5 px-4 font-medium">Состояние</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-t border-[#222222] text-[13px]">
                <td className="py-4 px-5 font-medium text-white">{row.name}</td>
                <td className="py-4 px-4 text-[#E5E5E5]">
                  {row.mae !== undefined ? row.mae.toFixed(4) : '—'}
                </td>
                <td className="py-4 px-4 text-[#E5E5E5]">
                  {row.rmse !== undefined ? row.rmse.toFixed(4) : '—'}
                </td>
                <td className="py-4 px-4 text-[#E5E5E5]">
                  {row.r2 !== undefined ? row.r2.toFixed(4) : '—'}
                </td>
                <td className="py-4 px-4 text-[#E5E5E5]">
                  {row.trainTime !== undefined && hasData ? row.trainTime.toFixed(2) : '—'}
                </td>
                <td className="py-4 px-4 text-[#8E8E8E]">{row.state}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[12px] text-[#777777]">
        Время обучения замеряется при реальном запуске пайплайна. Загрузка сохранённых весов не считается обучением.
      </p>

      {/* 3 карточки графиков */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. Распределение оценок */}
        <div className="bg-[#181818] border border-[#262626] rounded-xl p-6 flex flex-col justify-between min-h-[240px]">
          <h3 className="text-[14px] font-semibold text-white">Распределение оценок</h3>

          {!hasData || !analytics?.rating_distribution?.length ? (
            <div className="my-auto py-8">
              <p className="text-[22px] font-semibold text-white">Нет данных</p>
              <p className="text-[12px] text-[#777777] mt-1">Появятся после обучения</p>
            </div>
          ) : (
            <div className="mt-5 flex items-end gap-2 h-36">
              {analytics.rating_distribution.map((bin) => {
                const heightPct = Math.max(6, (bin.count / maxDistCount) * 100);
                return (
                  <div key={bin.range} className="flex-1 flex flex-col items-center h-full justify-end">
                    <div
                      title={`${bin.range}: ${bin.count}`}
                      className="w-full bg-[#F25454]/85 hover:bg-[#F25454] rounded-t transition-colors"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[10px] text-[#777777] mt-1.5 truncate">
                      {bin.range.split('-')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 2. Кривая обучения PyTorch MLP */}
        <div className="bg-[#181818] border border-[#262626] rounded-xl p-6 flex flex-col justify-between min-h-[240px]">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-white">Сходимость PyTorch MLP</h3>
            {hasData && mlpHistory.length > 0 && (
              <span className="text-[11px] text-[#8E8E8E]">{mlpHistory.length} эпох</span>
            )}
          </div>

          {!hasData || !mlpHistory.length ? (
            <div className="my-auto py-8">
              <p className="text-[22px] font-semibold text-white">Нет данных</p>
              <p className="text-[12px] text-[#777777] mt-1">Появятся после обучения</p>
            </div>
          ) : (
            <div className="mt-4">
              <div className="flex items-end gap-0.5 h-32">
                {mlpHistory.map((pt) => {
                  const hPct = Math.max(8, (pt.val_loss / maxLoss) * 100);
                  return (
                    <div
                      key={pt.epoch}
                      title={`Эпоха ${pt.epoch}: train=${pt.train_loss}, val=${pt.val_loss}`}
                      className="flex-1 bg-[#3A3A3A] hover:bg-[#F25454] rounded-t transition-colors"
                      style={{ height: `${hPct}%` }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between text-[11px] text-[#777777] mt-2">
                <span>Нач: {mlpHistory[0].val_loss.toFixed(3)}</span>
                <span>Финал: {mlpHistory[mlpHistory.length - 1].val_loss.toFixed(3)}</span>
              </div>
            </div>
          )}
        </div>

        {/* 3. Важность признаков (веса LR) */}
        <div className="bg-[#181818] border border-[#262626] rounded-xl p-6 flex flex-col justify-between min-h-[240px]">
          <h3 className="text-[14px] font-semibold text-white">Ключевые признаки (LR)</h3>

          {!hasData || !topWeights.length ? (
            <div className="my-auto py-8">
              <p className="text-[22px] font-semibold text-white">Нет данных</p>
              <p className="text-[12px] text-[#777777] mt-1">Появятся после обучения</p>
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              {topWeights.map((item) => {
                const widthPct = Math.max(8, (Math.abs(item.weight) / maxAbsWeight) * 100);
                const isPos = item.weight >= 0;
                return (
                  <div key={item.feature} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#CCCCCC] truncate pr-2">{item.feature}</span>
                      <span className={isPos ? 'text-white' : 'text-[#F25454]'}>
                        {isPos ? '+' : ''}
                        {item.weight.toFixed(3)}
                      </span>
                    </div>
                    <div className="h-1 bg-[#262626] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isPos ? 'bg-white/80' : 'bg-[#F25454]'}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Нижние сноски */}
      <p className="text-[12px] text-[#777777] pt-1">
        Без фактической оценки наблюдение не участвует в расчёте ошибки. Демонстрационные значения не используются.
      </p>
    </div>
  );
};
