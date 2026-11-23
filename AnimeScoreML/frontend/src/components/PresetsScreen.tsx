import { useState } from 'react';
import type { FC } from 'react';
import { Search, Sparkles, Edit3, Image as ImageIcon, Info } from 'lucide-react';
import type { AnimeItem } from '../api';

interface PresetsScreenProps {
  presets: AnimeItem[];
  onSelectPresetForPrediction: (preset: AnimeItem) => void;
  onEditPreset: (preset: AnimeItem) => void;
}

export const PresetsScreen: FC<PresetsScreenProps> = ({
  presets,
  onSelectPresetForPrediction,
  onEditPreset,
}) => {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const tags = ['Все жанры', 'Фэнтези', 'Комедия', 'Драма', 'Экшен', 'Романтика'];

  const filteredPresets = presets.filter((item) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!item.name.toLowerCase().includes(q) && !item.studio.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (selectedTag && selectedTag !== 'Все жанры') {
      const mapTag: Record<string, string> = {
        'Фэнтези': 'Fantasy',
        'Комедия': 'Comedy',
        'Драма': 'Drama',
        'Экшен': 'Action',
        'Романтика': 'Romance'
      };
      const engTag = mapTag[selectedTag] || selectedTag;
      if (!item.tags || !item.tags.includes(engTag)) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-sky-400">
            БЫСТРЫЙ СТАРТ ИЗ ШАБЛОНА
          </span>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight mt-1 mb-1">
            Аниме-пресеты
          </h1>
          <p className="text-sm text-slate-400">
            Выберите структуру признаков, затем уточните метаданные. Реальные тайтлы после 2020 года из отложенной выборки.
          </p>
        </div>

        <div className="px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
          Шаблоны тайтлов ({presets.length})
        </div>
      </div>

      <div className="p-4 rounded-xl bg-sky-950/20 border border-sky-800/30 flex items-start gap-3">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 leading-relaxed">
          <strong className="text-sky-300 font-semibold">Тайтлы с годом выпуска после 2020 года. </strong>
          Сформирована коллекция из {presets.length} тайтлов из отложенной тестовой части данных с известным фактическим рейтингом.
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Найти шаблон или тайтл..."
            className="w-full bg-[#121A2C] border border-[#202D44] rounded-lg pl-10 pr-4 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 w-full sm:w-auto">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTag(selectedTag === t ? null : t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                (selectedTag === t || (!selectedTag && t === 'Все жанры'))
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'bg-[#121A2C] text-slate-400 border border-[#202D44] hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPresets.map((preset) => (
          <div
            key={preset.id}
            className="rounded-2xl bg-[#121A2C] border border-[#202D44] hover:border-sky-500/40 transition-all p-5 flex flex-col justify-between group shadow-sm"
          >
            <div>
              <div className="h-36 rounded-xl bg-[#0A0F1A] border border-[#1E293B] mb-4 flex flex-col items-center justify-center text-slate-500 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1A] via-transparent to-transparent opacity-60" />
                <ImageIcon className="w-8 h-8 text-slate-600 mb-1 z-10" />
                <span className="text-[10px] text-slate-500 z-10">Постер не добавлен</span>
                
                <div className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700/80 text-[10px] font-mono text-slate-300">
                  {preset.release_year}+
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 uppercase tracking-wider font-semibold">
                <span>Шаблон признаков</span>
                <span className="text-emerald-400 font-mono">Факт: {preset.actual_rating?.toFixed(2)}</span>
              </div>

              <h3 className="font-bold text-sm text-slate-100 group-hover:text-sky-300 transition-colors line-clamp-1">
                {preset.name}
              </h3>

              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                {preset.type} · {preset.studio} · {preset.episodes} эп. {preset.tags ? `· ${preset.tags}` : ''}
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-[#1E293B] space-y-2">
              <button
                onClick={() => onSelectPresetForPrediction(preset)}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-xs font-semibold text-sky-300 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Предсказать</span>
              </button>

              <button
                onClick={() => onEditPreset(preset)}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-[#162035] hover:bg-[#1E293B] border border-[#202D44] text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Редактировать признаки</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
