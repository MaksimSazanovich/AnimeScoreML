import { useState } from 'react';
import type { FC } from 'react';
import { 
  Database, 
  Layers, 
  PlusSquare, 
  Search, 
  Image as ImageIcon, 
  Sparkles, 
  Info,
  ListFilter,
  Cpu
} from 'lucide-react';
import type { AnimeItem, AppStatus, OptionsData } from '../api';

interface HomeScreenProps {
  status: AppStatus | null;
  options: OptionsData | null;
  presets: AnimeItem[];
  testCatalog: AnimeItem[];
  onSelectAnimeForPrediction: (item: AnimeItem) => void;
  onGoToPresets: () => void;
  onGoToCreate: () => void;
  onGoToAnalytics: () => void;
}

export const HomeScreen: FC<HomeScreenProps> = ({
  status,
  presets,
  testCatalog,
  onSelectAnimeForPrediction,
  onGoToPresets,
  onGoToCreate,
  onGoToAnalytics,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAnime, setSelectedAnime] = useState<AnimeItem | null>(null);

  const filteredCatalog = searchQuery.trim()
    ? testCatalog.filter(a => 
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        a.studio.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleChooseAnime = (anime: AnimeItem) => {
    setSelectedAnime(anime);
    setSearchQuery(anime.name);
  };

  const handlePredictClick = () => {
    if (selectedAnime) {
      onSelectAnimeForPrediction(selectedAnime);
    } else if (presets.length > 0) {
      onSelectAnimeForPrediction(presets[0]);
    }
  };

  const modelsReady = status?.models_ready ?? false;

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <span className="text-[11px] font-bold tracking-wider uppercase text-sky-400">
          ПРОГНОЗ ОЦЕНКИ АНИМЕ
        </span>
        <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight mt-1 mb-2">
          Какую оценку получит аниме?
        </h1>
        <p className="text-sm text-slate-400">
          Выберите тайтл или задайте свои признаки. Сравните прогнозы трёх моделей по шкале от 1 до 5.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div 
          onClick={() => {
            if (testCatalog.length > 0) {
              handleChooseAnime(testCatalog[0]);
            }
          }}
          className="p-5 rounded-xl bg-[#121A2C] border border-sky-500/30 hover:border-sky-400/60 transition-all cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <Database className="w-5 h-5" />
            </div>
            <span className="text-slate-500 group-hover:text-slate-300 transition-colors text-xs font-mono">↗</span>
          </div>
          <h3 className="font-semibold text-sm text-slate-100 group-hover:text-sky-300 transition-colors">
            Из тестовой выборки
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Найти тайтл в отложенных данных
          </p>
        </div>

        <div 
          onClick={onGoToPresets}
          className="p-5 rounded-xl bg-[#121A2C] border border-[#202D44] hover:border-sky-500/40 transition-all cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 group-hover:text-sky-400 transition-colors">
              <Layers className="w-5 h-5" />
            </div>
            <span className="text-slate-500 group-hover:text-slate-300 transition-colors text-xs font-mono">↗</span>
          </div>
          <h3 className="font-semibold text-sm text-slate-100 group-hover:text-sky-300 transition-colors">
            Выбрать пресет
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Начать с шаблона метаданных
          </p>
        </div>

        <div 
          onClick={onGoToCreate}
          className="p-5 rounded-xl bg-[#121A2C] border border-[#202D44] hover:border-sky-500/40 transition-all cursor-pointer group shadow-sm"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 group-hover:text-sky-400 transition-colors">
              <PlusSquare className="w-5 h-5" />
            </div>
            <span className="text-slate-500 group-hover:text-slate-300 transition-colors text-xs font-mono">↗</span>
          </div>
          <h3 className="font-semibold text-sm text-slate-100 group-hover:text-sky-300 transition-colors">
            Своё аниме
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Заполнить признаки самостоятельно
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-100">Выберите аниме</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Поиск доступен по названию и студии из отложенной тестовой выборки.
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Введите название аниме (например, Horimiya, Demon Slayer)..."
              className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg pl-10 pr-12 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 font-mono px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700">
              ⌘ K
            </span>

            {filteredCatalog.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#0E1524] border border-[#202D44] rounded-xl shadow-xl z-20 overflow-hidden divide-y divide-[#1E293B]">
                {filteredCatalog.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleChooseAnime(item)}
                    className="p-3 hover:bg-[#162035] cursor-pointer flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <div className="font-semibold text-slate-200">{item.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {item.release_year} · {item.type} · {item.studio}
                      </div>
                    </div>
                    {item.actual_rating && (
                      <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 font-mono text-[11px]">
                        Факт: {item.actual_rating.toFixed(2)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-xl bg-[#0A0F1A]/80 border border-[#1E293B] flex items-center gap-5">
            <div className="w-20 h-24 rounded-lg bg-[#121A2C] border border-[#202D44] flex flex-col items-center justify-center text-slate-500 shrink-0">
              <ImageIcon className="w-6 h-6 mb-1 text-slate-600" />
              <span className="text-[10px]">Нет постера</span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                <span>{selectedAnime ? 'Тайтл выбран' : 'Тайтл не выбран'}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-100 truncate">
                {selectedAnime ? selectedAnime.name : 'Здесь появится ваше аниме'}
              </h3>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                {selectedAnime
                  ? `${selectedAnime.release_year} год, тип ${selectedAnime.type}, студия: ${selectedAnime.studio}. Жанры: ${selectedAnime.tags || 'не указаны'}`
                  : 'Год, тип, жанры и другие доступные признаки будут загружены из датасета.'}
              </p>
              <div className="text-xs text-slate-300 mt-2">
                Фактическая оценка:{' '}
                <span className="font-mono font-semibold text-sky-400">
                  {selectedAnime?.actual_rating !== undefined ? selectedAnime.actual_rating.toFixed(2) : '—'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-2">
            <button
              onClick={handlePredictClick}
              disabled={!modelsReady}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold shadow-sm transition-all ${
                modelsReady
                  ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer shadow-sky-500/20'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Предсказать</span>
            </button>
            <span className="text-xs text-slate-400">
              {modelsReady
                ? selectedAnime
                  ? 'Нажмите для расчета прогнозов 3 моделей.'
                  : 'Выберите тайтл выше или нажмите для теста на пресете.'
                : 'Сначала подготовьте данные и обучите модели.'}
            </span>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-100 mb-4">Перед первым прогнозом</h3>
            
            <div className="space-y-4 text-xs">
              <div className="flex gap-3">
                <Database className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-slate-200">Подключить датасет</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    {status?.has_dataset ? 'Датасет Anime.csv проверен и загружен' : 'Файл Anime.csv в папке data/'}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <ListFilter className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-slate-200">Выделить тестовую выборку</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    80/20 разбиение с фиксированным seed (3073 отложенных тайтла)
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Cpu className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-slate-200">Обучить три модели</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    {modelsReady ? 'Linear Regression, Decision Tree и PyTorch MLP готовы' : 'Обучение моделей по метаданным'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#1E293B]">
            <button
              onClick={onGoToAnalytics}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#162035] hover:bg-[#1E293B] border border-[#202D44] text-xs font-semibold text-slate-200 hover:text-white transition-all cursor-pointer"
            >
              <span>{modelsReady ? 'Посмотреть качество моделей' : 'Подготовить данные'}</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-sky-950/20 border border-sky-800/30 flex items-start gap-3">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed text-slate-300">
          <span className="font-semibold text-sky-200">Без вымышленных результатов. </span>
          <span>
            {modelsReady
              ? 'Модели обучены на 12,291 записи и проверены на 3,073 отложенных тестах. Шкала строгой оценки 1–5.'
              : 'Пока нет датасета и обученных моделей, прогнозы и ошибки не рассчитываются. Все значения останутся «—».'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#121A2C] border-l-2 border-l-sky-400 border border-[#202D44]">
          <div className="text-xs font-bold text-slate-100">Linear Regression</div>
          <div className="text-[11px] text-slate-400 mt-1">Линейная зависимость признаков (NumPy)</div>
        </div>

        <div className="p-4 rounded-xl bg-[#121A2C] border-l-2 border-l-teal-400 border border-[#202D44]">
          <div className="text-xs font-bold text-slate-100">Decision Tree</div>
          <div className="text-[11px] text-slate-400 mt-1">Правила и разбиения признаков (NumPy)</div>
        </div>

        <div className="p-4 rounded-xl bg-[#121A2C] border-l-2 border-l-purple-400 border border-[#202D44]">
          <div className="text-xs font-bold text-slate-100">PyTorch MLP</div>
          <div className="text-[11px] text-slate-400 mt-1">Нелинейные связи в признаках (Adam)</div>
        </div>
      </div>
    </div>
  );
};
