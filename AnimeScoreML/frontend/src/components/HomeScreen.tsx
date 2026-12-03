import { useState, useRef, useEffect } from 'react';
import type { FC } from 'react';
import type { AppStatus, AnimeItem } from '../api';

interface HomeScreenProps {
  status: AppStatus | null;
  testCatalog: AnimeItem[];
  onSelectAnimeForPrediction: (item: AnimeItem) => void;
  onGoToPresets: () => void;
  onGoToCreate: () => void;
  onGoToAnalytics: () => void;
  onTriggerRetrain: () => void;
}

export const HomeScreen: FC<HomeScreenProps> = ({
  status,
  testCatalog,
  onSelectAnimeForPrediction,
  onGoToPresets,
  onGoToCreate,
  onGoToAnalytics,
  onTriggerRetrain,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<AnimeItem | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const modelsReady = status?.models_ready ?? false;
  const isTraining = status?.is_training ?? false;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setShowDropdown(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredItems = testCatalog
    .filter(
      (item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.studio.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .slice(0, 8);

  const handleChooseItem = (item: AnimeItem) => {
    setSelectedItem(item);
    setSearchQuery(item.name);
    setShowDropdown(false);
  };

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <h1 className="text-[32px] font-semibold tracking-tight text-white leading-tight">
          Какую оценку получит аниме?
        </h1>
        <p className="text-[14px] text-[#8E8E8E] mt-2">
          Выберите тайтл или задайте признаки. Сравните прогнозы трёх моделей.
        </p>
      </div>

      {/* Вкладки сценариев */}
      <div className="flex flex-wrap items-center gap-2">
        <button className="bg-white text-[#121212] px-4 py-2 rounded-lg text-[13px] font-medium cursor-pointer">
          Из тестовой выборки
        </button>
        <button
          onClick={onGoToPresets}
          className="text-[#A0A0A0] hover:text-white hover:bg-[#1A1A1A] px-4 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer"
        >
          Выбрать пресет
        </button>
        <button
          onClick={onGoToCreate}
          className="text-[#A0A0A0] hover:text-white hover:bg-[#1A1A1A] px-4 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer"
        >
          Своё аниме
        </button>
      </div>

      {/* Плашка статуса подготовки данных */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[14px] font-medium text-white">
            {isTraining
              ? 'Идёт обучение моделей...'
              : modelsReady
                ? 'Модели готовы к прогнозу'
                : 'Перед первым прогнозом'}
          </p>
          <p className="text-[12px] text-[#8E8E8E] mt-0.5">
            {modelsReady
              ? `Датасет подключён, тестовая выборка выделена (${testCatalog.length} записей в каталоге), три модели обучены.`
              : 'Подключите датасет, выделите тестовую выборку и обучите три модели.'}
          </p>
        </div>

        {!modelsReady ? (
          <button
            onClick={onTriggerRetrain}
            disabled={isTraining}
            className="bg-[#F25454] hover:bg-[#E04444] disabled:opacity-60 text-[#121212] font-medium text-[13px] px-4 py-2 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            {isTraining ? 'Обучение...' : 'Подготовить данные'}
          </button>
        ) : (
          <button
            onClick={onGoToAnalytics}
            className="bg-[#F25454] hover:bg-[#E04444] text-[#121212] font-medium text-[13px] px-4 py-2 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            Открыть аналитику
          </button>
        )}
      </div>

      {/* Основная сетка: выбор аниме + 3 модели */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Левая карточка */}
        <div className="lg:col-span-8 bg-[#181818] border border-[#262626] rounded-xl p-6">
          <h2 className="text-[16px] font-semibold text-white">Выберите аниме</h2>

          {/* Поиск */}
          <div className="relative mt-4">
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              disabled={!modelsReady}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filteredItems.length > 0) {
                  handleChooseItem(filteredItems[0]);
                }
              }}
              placeholder={
                modelsReady
                  ? 'Поиск по названию или студии (⌘K)'
                  : 'Поиск по названию · после загрузки выборки'
              }
              className="w-full bg-[#121212] border border-[#2A2A2A] focus:border-[#444444] rounded-lg px-3.5 py-2.5 text-[13px] text-white placeholder-[#666666] outline-none transition-colors disabled:opacity-60"
            />

            {showDropdown && modelsReady && filteredItems.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#181818] border border-[#2E2E2E] rounded-lg shadow-xl z-20 max-h-64 overflow-y-auto">
                {filteredItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleChooseItem(item)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-[#222222] flex items-center justify-between gap-3 border-b border-[#222222] last:border-b-0 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-white truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#8E8E8E] truncate">
                        {item.release_year} · {item.type} · {item.studio}
                      </p>
                    </div>
                    {item.actual_rating !== undefined && (
                      <span className="text-[12px] text-[#A0A0A0] shrink-0">
                        {item.actual_rating.toFixed(2)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Превью выбранного тайтла */}
          <div className="mt-5 flex flex-col sm:flex-row items-start gap-5">
            <div className="w-[116px] h-[160px] bg-[#222222] rounded-lg overflow-hidden flex flex-col items-center justify-center text-center shrink-0">
              {selectedItem?.poster_url ? (
                <img
                  src={selectedItem.poster_url}
                  alt={selectedItem.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[11px] text-[#777777] px-3">Нет постера</span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-[16px] font-semibold text-white">
                {selectedItem ? selectedItem.name : 'Тайтл не выбран'}
              </h3>

              <p className="text-[13px] text-[#8E8E8E] mt-1.5 leading-relaxed">
                {selectedItem
                  ? `${selectedItem.release_year} · ${selectedItem.type} · ${selectedItem.studio}${
                      selectedItem.tags ? ` · ${selectedItem.tags}` : ''
                    }`
                  : 'Год, тип и жанры появятся после выбора аниме.'}
              </p>

              <p className="text-[13px] text-[#8E8E8E] mt-3">
                Фактическая оценка:{' '}
                <span className="text-white font-medium">
                  {selectedItem?.actual_rating !== undefined
                    ? selectedItem.actual_rating.toFixed(2)
                    : '—'}
                </span>
              </p>

              <div className="mt-4">
                <button
                  onClick={() => selectedItem && onSelectAnimeForPrediction(selectedItem)}
                  disabled={!modelsReady || !selectedItem}
                  className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                    modelsReady && selectedItem
                      ? 'bg-[#F25454] hover:bg-[#E04444] text-[#121212] cursor-pointer'
                      : 'bg-[#242424] text-[#777777] cursor-not-allowed'
                  }`}
                >
                  Предсказать
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Правая колонка */}
        <div className="lg:col-span-4 pt-1">
          <h2 className="text-[16px] font-semibold text-white">Одна шкала. Три подхода.</h2>

          <div className="mt-5 space-y-4">
            <div>
              <p className="text-[13px] font-medium text-white">Linear Regression</p>
              <p className="text-[12px] text-[#8E8E8E] mt-0.5">Линейная зависимость признаков</p>
            </div>
            <div>
              <p className="text-[13px] font-medium text-white">Decision Tree</p>
              <p className="text-[12px] text-[#8E8E8E] mt-0.5">Правила и разбиения</p>
            </div>
            <div>
              <p className="text-[13px] font-medium text-white">PyTorch MLP</p>
              <p className="text-[12px] text-[#8E8E8E] mt-0.5">Нелинейные связи</p>
            </div>
          </div>

          <p className="mt-6 text-[12px] text-[#7A7A7A] leading-relaxed">
            Оценка от 1 до 5. Ошибка доступна только при наличии фактической оценки.
          </p>
        </div>
      </div>

      {/* Нижняя сноска */}
      <p className="text-[12px] text-[#777777] pt-2">
        {modelsReady
          ? 'Прогнозы рассчитываются обученными моделями без утечки целевой переменной.'
          : 'Прогнозы и метрики появятся после подготовки данных и обучения моделей.'}
      </p>
    </div>
  );
};
