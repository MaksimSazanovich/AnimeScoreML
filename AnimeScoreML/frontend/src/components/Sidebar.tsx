import type { FC, ComponentType } from 'react';
import { 
  Home, 
  ListFilter, 
  Layers, 
  PlusSquare, 
  BarChart3, 
  Database,
  ExternalLink,
  Activity
} from 'lucide-react';
import type { AppStatus } from '../api';

export type TabType = 'home' | 'prediction-results' | 'test-models' | 'presets' | 'edit-meta' | 'create' | 'analytics';

interface SidebarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  status: AppStatus | null;
}

export const Sidebar: FC<SidebarProps> = ({ currentTab, onSelectTab, status }) => {
  const navItems: Array<{ id: TabType; label: string; icon: ComponentType<{ className?: string }> }> = [
    { id: 'home', label: 'Главная', icon: Home },
    { id: 'test-models', label: 'Проверка моделей', icon: ListFilter },
    { id: 'presets', label: 'Аниме-пресеты', icon: Layers },
    { id: 'create', label: 'Создать аниме', icon: PlusSquare },
    { id: 'analytics', label: 'Аналитика', icon: BarChart3 },
  ];

  const modelsReady = status?.models_ready ?? false;
  const isTraining = status?.is_training ?? false;

  return (
    <aside className="w-64 min-w-[16rem] h-screen bg-[#0E1524] border-r border-[#1E293B] flex flex-col justify-between select-none fixed left-0 top-0 z-30">
      <div>
        <div className="p-6 pb-5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg text-slate-100 tracking-tight">AnimeScoreML</span>
        </div>

        <div className="px-6 pb-2 text-[11px] font-semibold tracking-wider uppercase text-slate-500">
          Рабочее пространство
        </div>

        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id || (item.id === 'home' && currentTab === 'prediction-results') || (item.id === 'presets' && currentTab === 'edit-meta');
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                  isActive
                    ? 'bg-[#1E293B]/80 text-sky-400 border border-sky-500/20 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#162035]/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 m-3 rounded-xl bg-[#121A2C] border border-[#202D44]">
        <div className="flex items-center gap-2 mb-2">
          <Database className={`w-4 h-4 ${modelsReady ? 'text-emerald-400' : 'text-sky-400'}`} />
          <span className="text-xs font-semibold text-slate-200">
            {modelsReady ? 'Модели обучены' : status?.has_dataset ? 'Датасет загружен' : 'Датасет не подключён'}
          </span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
          {isTraining
            ? 'Идёт процесс обучения моделей в фоне...'
            : modelsReady
            ? `3 модели готовы. Признаков: ${status?.features_count ?? 106}`
            : 'Предсказания станут доступны после подготовки данных.'}
        </p>
        <button
          onClick={() => onSelectTab('analytics')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
        >
          <span>{modelsReady ? 'Посмотреть аналитику' : 'Подготовить данные'}</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </aside>
  );
};
