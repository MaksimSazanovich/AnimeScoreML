import { useState } from 'react';
import type { FC } from 'react';
import { Search, AlertCircle, ArrowUpRight, RotateCcw } from 'lucide-react';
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
  const [selectedGenre, setSelectedGenre] = useState('Все жанры');
  const [selectedType, setSelectedType] = useState('Все типы');
  const [selectedYear, setSelectedYear] = useState('Все годы');

  const genres = ['Все жанры', 'Action', 'Comedy', 'Drama', 'Fantasy', 'Romance', 'Sci Fi', 'Shounen'];
  const types = ['Все типы', 'TV', 'Movie', 'OVA', 'Web'];
  const years = ['Все годы', '2024', '2023', '2022', '2021', '2020'];

  const filteredList = testCatalog.filter((item) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!item.name.toLowerCase().includes(q) && !item.studio.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (selectedGenre !== 'Все жанры' && (!item.tags || !item.tags.includes(selectedGenre))) {
      return false;
    }
    if (selectedType !== 'Все типы' && item.type !== selectedType) {
      return false;
    }
    if (selectedYear !== 'Все годы' && item.release_year.toString() !== selectedYear) {
      return false;
    }
    return true;
  });

  const handleResetFilters = () => {
    setSearch('');
    setSelectedGenre('Все жанры');
    setSelectedType('Все типы');
    setSelectedYear('Все годы');
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-sky-400">
            ОТЛОЖЕННАЯ ТЕСТОВАЯ ВЫБОРКА
          </span>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight mt-1 mb-1">
            Проверка моделей
          </h1>
          <p className="text-sm text-slate-400">
            Сопоставьте прогнозы с фактом на данных, которые не использовались при обучении.
          </p>
        </div>

        <div className="px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
          Выборка загружена ({testCatalog.length} тайтлов)
        </div>
      </div>

      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-200/90 leading-relaxed">
          <strong className="text-amber-300 font-semibold">Строго отложенные данные. </strong>
          Каждый тайтл ниже никогда не участвовал в подборе весов моделей. Выберите любую строку для детального разбора ошибок.
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[#121A2C] border border-[#202D44] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию..."
              className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              {genres.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-[#1E293B]">
          <span className="text-slate-400">
            Найдено тайтлов: <strong className="text-slate-200 font-semibold">{filteredList.length}</strong>
          </span>
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Сбросить фильтры</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-[#121A2C] border border-[#202D44] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#1E293B] bg-[#0E1524]/70 text-slate-400 font-medium">
                <th className="py-3.5 px-4 font-semibold">Тайтл / метаданные</th>
                <th className="py-3.5 px-4 font-semibold text-center">Факт (1–5)</th>
                <th className="py-3.5 px-4 font-semibold text-center">Linear Reg (прогноз / ош.)</th>
                <th className="py-3.5 px-4 font-semibold text-center">Decision Tree (прогноз / ош.)</th>
                <th className="py-3.5 px-4 font-semibold text-center">PyTorch MLP (прогноз / ош.)</th>
                <th className="py-3.5 px-4 text-right">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]">
              {filteredList.slice(0, 40).map((anime) => {
                const preds = anime.predictions;
                const errors = anime.errors;
                return (
                  <tr 
                    key={anime.id} 
                    className="hover:bg-[#162035]/60 transition-colors group cursor-pointer"
                    onClick={() => onSelectAnimeForPrediction(anime)}
                  >
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-slate-100 group-hover:text-sky-300 transition-colors truncate">
                        {anime.name}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {anime.release_year} · {anime.type} · {anime.studio}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-400">
                      {anime.actual_rating?.toFixed(2) ?? '—'}
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono">
                      <span className="text-slate-200">{preds?.lr.toFixed(2) ?? '—'}</span>
                      <span className="text-[10px] text-slate-500 ml-1.5">
                        ({errors?.lr ? `±${errors.lr.toFixed(2)}` : '—'})
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono">
                      <span className="text-slate-200">{preds?.dt.toFixed(2) ?? '—'}</span>
                      <span className="text-[10px] text-slate-500 ml-1.5">
                        ({errors?.dt ? `±${errors.dt.toFixed(2)}` : '—'})
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono">
                      <span className="text-slate-200">{preds?.mlp.toFixed(2) ?? '—'}</span>
                      <span className="text-[10px] text-slate-500 ml-1.5">
                        ({errors?.mlp ? `±${errors.mlp.toFixed(2)}` : '—'})
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAnimeForPrediction(anime);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 font-medium transition-colors"
                      >
                        <span>Открыть</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="p-3 bg-[#0E1524]/50 border-t border-[#1E293B] text-[11px] text-slate-500 flex justify-between items-center px-4">
          <span>Показано первых 40 строк из отложенного каталога</span>
          <span>Объём выборки: {testCatalog.length} аниме</span>
        </div>
      </div>
    </div>
  );
};
