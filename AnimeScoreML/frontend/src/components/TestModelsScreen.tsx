import { useState, useMemo } from 'react';
import type { FC } from 'react';
import type { AnimeItem } from '../api';

interface TestModelsScreenProps {
  testCatalog: AnimeItem[];
  onSelectAnimeForPrediction: (item: AnimeItem) => void;
}

export const TestModelsScreen: FC<TestModelsScreenProps> = ({
  testCatalog,
  onSelectAnimeForPrediction,
}) => {
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('Все жанры');
  const [typeFilter, setTypeFilter] = useState('Все типы');
  const [yearFilter, setYearFilter] = useState('Все годы');
  const [visibleCount, setVisibleCount] = useState(50);

  const hasData = testCatalog.length > 0;

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    testCatalog.forEach((item) => {
      if (item.tags) {
        item.tags.split(',').forEach((t) => {
          const clean = t.trim();
          if (clean) set.add(clean);
        });
      }
    });
    return ['Все жанры', ...Array.from(set).sort().slice(0, 25)];
  }, [testCatalog]);

  const availableTypes = useMemo(() => {
    const set = new Set<string>(testCatalog.map((i) => i.type).filter(Boolean));
    return ['Все типы', ...Array.from(set).sort()];
  }, [testCatalog]);

  const availableYears = useMemo(() => {
    const set = new Set<number>(testCatalog.map((i) => i.release_year).filter(Boolean));
    return ['Все годы', ...Array.from(set).sort((a, b) => b - a).map(String)];
  }, [testCatalog]);

  const filteredCatalog = useMemo(() => {
    return testCatalog.filter((item) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.studio.toLowerCase().includes(q);
      const matchGenre =
        genreFilter === 'Все жанры' ||
        (item.tags && item.tags.toLowerCase().includes(genreFilter.toLowerCase()));
      const matchType = typeFilter === 'Все типы' || item.type === typeFilter;
      const matchYear =
        yearFilter === 'Все годы' || String(item.release_year) === yearFilter;
      return matchSearch && matchGenre && matchType && matchYear;
    });
  }, [testCatalog, search, genreFilter, typeFilter, yearFilter]);

  const handleReset = () => {
    setSearch('');
    setGenreFilter('Все жанры');
    setTypeFilter('Все типы');
    setYearFilter('Все годы');
    setVisibleCount(50);
  };

  const visibleCatalog = filteredCatalog.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <h1 className="text-[32px] font-semibold tracking-tight text-white leading-tight">
          Проверка моделей
        </h1>
        <p className="text-[14px] text-[#8E8E8E] mt-2">
          Сравните прогнозы с фактом на отложенной тестовой выборке.
        </p>
      </div>

      {/* Плашка статуса */}
      {!hasData && (
        <div className="bg-[#181818] border border-[#262626] rounded-xl px-5 py-3.5 text-[13px] text-[#A0A0A0]">
          Выборка не загружена. Подготовьте данные и обучите модели на главной странице.
        </div>
      )}

      {/* Фильтры */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6">
          <label className="block text-[12px] text-[#8E8E8E] mb-1.5">Название</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию"
            className="w-full bg-[#181818] border border-[#2A2A2A] focus:border-[#444444] rounded-lg px-3.5 py-2 text-[13px] text-white placeholder-[#666666] outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-[12px] text-[#8E8E8E] mb-1.5">Жанр</label>
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-[13px] text-white outline-none"
          >
            {availableGenres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-[12px] text-[#8E8E8E] mb-1.5">Тип</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-[13px] text-white outline-none"
          >
            {availableTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-[12px] text-[#8E8E8E] mb-1.5">Год</label>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3 py-2 text-[13px] text-white outline-none"
          >
            {availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Заголовок таблицы и сброс */}
      <div className="flex items-center justify-between pt-1">
        <h2 className="text-[16px] font-semibold text-white">
          {hasData ? 'Каталог тестовой выборки' : 'Структура каталога'}
        </h2>
        <button
          onClick={handleReset}
          className="bg-[#1A1A1A] hover:bg-[#222222] border border-[#2A2A2A] text-[#E5E5E5] text-[13px] font-medium px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          Сбросить фильтры
        </button>
      </div>

      {/* Таблица */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-[#262626] text-[12px] text-[#8E8E8E]">
              <th className="py-3.5 px-5 font-medium">Тайтл / метаданные</th>
              <th className="py-3.5 px-4 font-medium">Факт</th>
              <th className="py-3.5 px-4 font-medium">
                <div>Linear Regression</div>
                <div className="text-[11px] font-normal text-[#666666]">Прогноз / абс. ошибка</div>
              </th>
              <th className="py-3.5 px-4 font-medium">
                <div>Decision Tree</div>
                <div className="text-[11px] font-normal text-[#666666]">Прогноз / абс. ошибка</div>
              </th>
              <th className="py-3.5 px-4 font-medium">
                <div>PyTorch MLP</div>
                <div className="text-[11px] font-normal text-[#666666]">Прогноз / абс. ошибка</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {!hasData ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[13px] text-[#777777]">
                  Данные выборки ещё не загружены.
                </td>
              </tr>
            ) : filteredCatalog.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[13px] text-[#777777]">
                  По заданным фильтрам ничего не найдено.
                </td>
              </tr>
            ) : (
              visibleCatalog.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => onSelectAnimeForPrediction(item)}
                  className="border-t border-[#222222] hover:bg-[#1E1E1E] transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-5">
                    <p className="text-[13px] font-medium text-white">{item.name}</p>
                    <p className="text-[12px] text-[#8E8E8E] mt-0.5">
                      {item.release_year} · {item.type} · {item.studio}
                      {item.tags ? ` · ${item.tags.split(',').slice(0, 2).join(', ')}` : ''}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-[13px] font-medium text-white">
                    {item.actual_rating !== undefined ? item.actual_rating.toFixed(2) : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-[13px] text-[#E5E5E5]">
                    {item.predictions?.lr !== undefined
                      ? `${item.predictions.lr.toFixed(2)} / ${item.errors?.lr.toFixed(2) ?? '—'}`
                      : '— / —'}
                  </td>
                  <td className="py-3.5 px-4 text-[13px] text-[#E5E5E5]">
                    {item.predictions?.dt !== undefined
                      ? `${item.predictions.dt.toFixed(2)} / ${item.errors?.dt.toFixed(2) ?? '—'}`
                      : '— / —'}
                  </td>
                  <td className="py-3.5 px-4 text-[13px] text-[#E5E5E5]">
                    {item.predictions?.mlp !== undefined
                      ? `${item.predictions.mlp.toFixed(2)} / ${item.errors?.mlp.toFixed(2) ?? '—'}`
                      : '— / —'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Пагинация и сноски */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[12px] text-[#777777]">
          Объём выборки: {hasData ? `${filteredCatalog.length} из ${testCatalog.length}` : '—'}.
          Нажмите на любую строку для детального сравнения прогнозов.
        </p>
        {visibleCount < filteredCatalog.length && (
          <button
            onClick={() => setVisibleCount((prev) => prev + 50)}
            className="bg-[#1A1A1A] hover:bg-[#222222] border border-[#2A2A2A] text-[#E5E5E5] text-[12px] font-medium px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer self-start sm:self-auto"
          >
            Показать ещё 50 ({filteredCatalog.length - visibleCount} осталось)
          </button>
        )}
      </div>
    </div>
  );
};
