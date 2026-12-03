import { useState, useMemo } from 'react';
import type { FC } from 'react';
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
  const [genreFilter, setGenreFilter] = useState('Все жанры');

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    presets.forEach((p) => {
      if (p.tags) {
        p.tags.split(',').forEach((t) => {
          const clean = t.trim();
          if (clean) set.add(clean);
        });
      }
    });
    return ['Все жанры', ...Array.from(set).sort().slice(0, 20)];
  }, [presets]);

  const filteredPresets = useMemo(() => {
    return presets.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.studio.toLowerCase().includes(q);
      const matchGenre =
        genreFilter === 'Все жанры' ||
        (p.tags && p.tags.toLowerCase().includes(genreFilter.toLowerCase()));
      return matchSearch && matchGenre;
    });
  }, [presets, search, genreFilter]);

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <h1 className="text-[32px] font-semibold tracking-tight text-white leading-tight">
          Аниме-пресеты
        </h1>
        <p className="text-[14px] text-[#8E8E8E] mt-2">
          Выберите шаблон и уточните признаки своего тайтла.
        </p>
      </div>

      {/* Фильтры */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-9">
          <label className="block text-[12px] text-[#8E8E8E] mb-1.5">Шаблон</label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Найти шаблон"
            className="w-full bg-[#181818] border border-[#2A2A2A] focus:border-[#444444] rounded-lg px-3.5 py-2 text-[13px] text-white placeholder-[#666666] outline-none"
          />
        </div>

        <div className="md:col-span-3">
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
      </div>

      {/* Инфо-плашка */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl px-5 py-3.5 text-[13px] text-[#A0A0A0]">
        {presets.length > 0
          ? `${presets.length} реальных тайтлов после 2020 года из отложенной тестовой выборки. Нажмите на карточку для быстрого прогноза или измените признаки.`
          : 'Шаблоны появятся после загрузки датасета и обучения моделей.'}
      </div>

      {/* Сетка пресетов (6 колонок на широком экране, как в макете) */}
      {filteredPresets.length === 0 ? (
        <div className="bg-[#181818] border border-[#262626] rounded-xl py-12 text-center text-[13px] text-[#777777]">
          Подходящих шаблонов не найдено.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredPresets.map((preset) => {
            const firstTag = preset.tags ? preset.tags.split(',')[0].trim() : preset.type;
            return (
              <div key={preset.id} className="flex flex-col">
                <button
                  onClick={() => onSelectPresetForPrediction(preset)}
                  className="text-left group cursor-pointer"
                >
                  <div className="aspect-[3/4] w-full bg-[#1E1E1E] border border-[#262626] group-hover:border-[#444444] rounded-lg overflow-hidden flex flex-col items-center justify-center text-center transition-colors relative">
                    {preset.poster_url ? (
                      <img
                        src={preset.poster_url}
                        alt={preset.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="px-3">
                        <span className="text-[11px] text-[#777777] group-hover:text-[#A0A0A0] transition-colors">
                          Постер не добавлен
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[11px] font-medium text-[#F25454]">
                        Предсказать →
                      </span>
                    </div>
                  </div>

                  <p className="text-[13px] font-medium text-white mt-2.5 line-clamp-1 group-hover:text-[#F25454] transition-colors">
                    {preset.name}
                  </p>
                  <p className="text-[12px] text-[#8E8E8E] mt-0.5 line-clamp-1">
                    {firstTag} · {preset.release_year}
                  </p>
                </button>

                <button
                  onClick={() => onEditPreset(preset)}
                  className="mt-3 w-full bg-[#181818] hover:bg-[#222222] border border-[#2A2A2A] text-[#E5E5E5] text-[12px] font-medium py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Изменить признаки
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Сноски */}
      <p className="text-[12px] text-[#777777]">
        Постер на расчёт не влияет. Модель использует только метаданные (формат, эпизоды, студию, год, сезон и теги).
      </p>
    </div>
  );
};
