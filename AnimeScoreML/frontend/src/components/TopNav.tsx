import type { FC } from 'react';
import type { AppStatus } from '../api';

export type TabType =
  | 'home'
  | 'prediction-results'
  | 'test-models'
  | 'presets'
  | 'edit-meta'
  | 'create'
  | 'analytics';

interface TopNavProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  status: AppStatus | null;
}

const NAV_ITEMS: Array<{ id: TabType; label: string }> = [
  { id: 'home', label: 'Главная' },
  { id: 'test-models', label: 'Проверка моделей' },
  { id: 'presets', label: 'Аниме-пресеты' },
  { id: 'create', label: 'Создать аниме' },
  { id: 'analytics', label: 'Аналитика' },
];

export const TopNav: FC<TopNavProps> = ({ currentTab, onSelectTab, status }) => {
  const isNavActive = (id: TabType) => {
    if (id === 'home' && currentTab === 'prediction-results') return true;
    if (id === 'presets' && currentTab === 'edit-meta') return true;
    return currentTab === id;
  };

  const statusText = status?.is_training
    ? 'Обучение моделей...'
    : status?.models_ready
      ? `Данные подключены · ${status.features_count} признаков`
      : 'Данные не подключены';

  return (
    <header className="sticky top-0 z-30 bg-[#121212]/95 backdrop-blur-sm border-b border-[#222222]">
      <div className="max-w-[1160px] mx-auto px-6 h-14 flex items-center justify-between gap-4">
        <button
          onClick={() => onSelectTab('home')}
          className="text-[15px] font-semibold tracking-tight text-white hover:opacity-90 transition-opacity cursor-pointer"
        >
          AnimeScoreML
        </button>

        <nav className="flex items-center gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#222222] text-[#F25454]'
                    : 'text-[#A0A0A0] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:block text-[12px] text-[#7A7A7A] whitespace-nowrap">
          {statusText}
        </div>
      </div>
    </header>
  );
};
