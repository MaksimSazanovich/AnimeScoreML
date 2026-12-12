import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { predictScore } from '../api';
import type { AnimeItem, OptionsData, PredictResponse } from '../api';

interface EditMetadataScreenProps {
  initialItem: AnimeItem | null;
  options: OptionsData | null;
  onBack: () => void;
  onSuccessPrediction: (anime: AnimeItem, result: PredictResponse) => void;
}

const DEFAULT_TAGS = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy',
  'Romance', 'Sci Fi', 'Shounen', 'Slice of Life', 'Supernatural',
];

export const EditMetadataScreen: FC<EditMetadataScreenProps> = ({
  initialItem,
  options,
  onBack,
  onSuccessPrediction,
}) => {
  const [name, setName] = useState(initialItem?.name || '');
  const [releaseYear, setReleaseYear] = useState(String(initialItem?.release_year || 2024));
  const [releaseSeason, setReleaseSeason] = useState(initialItem?.release_season || 'Unknown');
  const [animeType, setAnimeType] = useState(initialItem?.type || 'TV');
  const [episodes, setEpisodes] = useState(String(initialItem?.episodes || 12));
  const [studio, setStudio] = useState(initialItem?.studio || 'Unknown');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetToInitial = () => {
    setName(initialItem?.name || '');
    setReleaseYear(String(initialItem?.release_year || 2024));
    setReleaseSeason(initialItem?.release_season || 'Unknown');
    setAnimeType(initialItem?.type || 'TV');
    setEpisodes(String(initialItem?.episodes || 12));
    setStudio(initialItem?.studio || 'Unknown');
    if (initialItem?.tags) {
      setSelectedTags(
        initialItem.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      );
    } else {
      setSelectedTags([]);
    }
    setErrorMsg(null);
  };

  useEffect(() => {
    resetToInitial();
  }, [initialItem]);

  const yearNum = Number(releaseYear);
  const isYearValid =
    /^\d{4}$/.test(releaseYear.trim()) && yearNum >= 1950 && yearNum <= 2035;
  const episodesNum = Number(episodes);
  const isEpisodesValid = !Number.isNaN(episodesNum) && episodesNum >= 1;
  const isFormValid = name.trim().length > 0 && isYearValid && isEpisodesValid;

  const availableTags = options?.top_tags?.slice(0, 16) || DEFAULT_TAGS;
  const chipTags = Array.from(new Set([...availableTags, ...selectedTags]));
  const dropdownTags = [...(options?.top_tags || DEFAULT_TAGS)].sort((a, b) => a.localeCompare(b));
  const availableTypes = options?.types || ['TV', 'Movie', 'OVA', 'ONA', 'Web', 'Special'];
  const availableSeasons = options?.seasons || ['Spring', 'Summer', 'Fall', 'Winter', 'Unknown'];
  const availableStudios = options?.top_studios || ['Bones', 'MADHOUSE', 'MAPPA', 'ufotable', 'Unknown'];

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = () => {
    const clean = customTagInput.trim();
    if (clean && !selectedTags.includes(clean)) {
      setSelectedTags((prev) => [...prev, clean]);
    }
    setCustomTagInput('');
  };

  const handleSubmit = async () => {
    if (!isFormValid) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const tagsStr = selectedTags.join(', ');
      const res = await predictScore({
        name: name.trim(),
        type: animeType,
        episodes: episodesNum,
        studio,
        release_year: yearNum,
        release_season: releaseSeason,
        tags: tagsStr,
      });

      const updatedAnime: AnimeItem = {
        id: initialItem?.id || Date.now(),
        name: name.trim(),
        type: animeType,
        episodes: episodesNum,
        studio,
        release_year: yearNum,
        release_season: releaseSeason,
        tags: tagsStr,
        actual_rating: initialItem?.actual_rating,
      };

      onSuccessPrediction(updatedAnime, res);
    } catch (e: any) {
      setErrorMsg(e?.response?.data?.detail || 'Не удалось рассчитать прогноз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <h1 className="text-[32px] font-semibold tracking-tight text-white leading-tight">
          Редактировать признаки
        </h1>
        <p className="text-[14px] text-[#8E8E8E] mt-2">
          Изменения сохраняются в черновик и отправляются на расчёт, не меняя исходный датасет.
        </p>
      </div>

      {/* Кнопка назад */}
      <div>
        <button
          onClick={onBack}
          className="bg-[#1A1A1A] hover:bg-[#222222] border border-[#2A2A2A] text-[#E5E5E5] text-[13px] font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          К пресетам
        </button>
      </div>

      {/* Плашка */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl px-5 py-3.5 text-[13px] text-[#A0A0A0]">
        В модель попадут только поддерживаемые признаки, без целевой оценки и рейтинг-ранга.
      </div>

      {errorMsg && (
        <div className="bg-[#181818] border border-[#F25454] rounded-xl px-5 py-3.5 text-[13px] text-[#F25454]">
          {errorMsg}
        </div>
      )}

      {/* Основная форма (2 колонки) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Левая колонка */}
        <div className="lg:col-span-8 space-y-8">
          {/* Основная информация */}
          <section className="space-y-4">
            <h2 className="text-[16px] font-semibold text-white">Основная информация</h2>

            <div>
              <label className="block text-[12px] text-[#8E8E8E] mb-1.5">Название</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Название аниме"
                className="w-full bg-[#181818] border border-[#2A2A2A] focus:border-[#444444] rounded-lg px-3.5 py-2.5 text-[13px] text-white placeholder-[#666666] outline-none"
              />
              <p className="text-[11px] text-[#777777] mt-1.5">
                Название используется только для отображения.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] text-[#8E8E8E] mb-1.5">Год выпуска</label>
                <input
                  type="text"
                  value={releaseYear}
                  onChange={(e) => setReleaseYear(e.target.value)}
                  placeholder="2024"
                  className={`w-full bg-[#181818] border rounded-lg px-3.5 py-2.5 text-[13px] outline-none ${
                    isYearValid
                      ? 'border-[#2A2A2A] focus:border-[#444444] text-white'
                      : 'border-[#F25454] text-[#F25454]'
                  }`}
                />
                {!isYearValid && (
                  <p className="text-[11px] text-[#F25454] mt-1.5">
                    Укажите год четырьмя цифрами, например 2024.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[12px] text-[#8E8E8E] mb-1.5">
                  Сезон · необязательно
                </label>
                <select
                  value={releaseSeason}
                  onChange={(e) => setReleaseSeason(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3.5 py-2.5 text-[13px] text-white outline-none"
                >
                  {availableSeasons.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Формат выпуска */}
          <section className="space-y-4">
            <h2 className="text-[16px] font-semibold text-white">Формат выпуска</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] text-[#8E8E8E] mb-1.5">Тип аниме</label>
                <select
                  value={animeType}
                  onChange={(e) => setAnimeType(e.target.value)}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3.5 py-2.5 text-[13px] text-white outline-none"
                >
                  {availableTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] text-[#8E8E8E] mb-1.5">
                  Количество эпизодов
                </label>
                <input
                  type="number"
                  min={1}
                  value={episodes}
                  onChange={(e) => setEpisodes(e.target.value)}
                  placeholder="Целое число ≥ 1"
                  className={`w-full bg-[#181818] border rounded-lg px-3.5 py-2.5 text-[13px] outline-none ${
                    isEpisodesValid
                      ? 'border-[#2A2A2A] focus:border-[#444444] text-white'
                      : 'border-[#F25454] text-[#F25454]'
                  }`}
                />
              </div>
            </div>
          </section>

          {/* Кнопки действий */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              onClick={handleSubmit}
              disabled={!isFormValid || isSubmitting}
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                isFormValid && !isSubmitting
                  ? 'bg-[#F25454] hover:bg-[#E04444] text-[#121212] cursor-pointer'
                  : 'bg-[#242424] text-[#777777] cursor-not-allowed'
              }`}
            >
              {isSubmitting ? 'Расчёт...' : 'Пересчитать прогноз'}
            </button>

            <button
              onClick={onBack}
              className="bg-[#1A1A1A] hover:bg-[#222222] border border-[#2A2A2A] text-[#E5E5E5] text-[13px] font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              Отмена
            </button>

            <button
              onClick={resetToInitial}
              className="bg-[#1A1A1A] hover:bg-[#222222] border border-[#2A2A2A] text-[#E5E5E5] text-[13px] font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              Сбросить
            </button>
          </div>
        </div>

        {/* Правая колонка */}
        <div className="lg:col-span-4 space-y-8">
          {/* Жанры и теги */}
          <section className="space-y-4">
            <h2 className="text-[16px] font-semibold text-white">Жанры и теги</h2>

            <div className="flex flex-wrap gap-2">
              {chipTags.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-2.5 py-1 rounded-md text-[12px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#222222] text-[#F25454] border-[#2E2E2E]'
                        : 'bg-[#181818] text-[#A0A0A0] border-[#262626] hover:text-white'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-[12px] text-[#8E8E8E] mb-1.5">
                Теги · необязательно
              </label>
              <div className="flex gap-2">
                <select
                  value={customTagInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val && !selectedTags.includes(val)) {
                      setSelectedTags((prev) => [...prev, val]);
                    }
                    setCustomTagInput('');
                  }}
                  className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3.5 py-2.5 text-[13px] text-white outline-none"
                >
                  <option value="">Добавить поддерживаемый тег</option>
                  {dropdownTags.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {customTagInput && (
                  <button
                    type="button"
                    onClick={handleAddCustomTag}
                    className="bg-[#222222] text-white px-3 rounded-lg text-[12px]"
                  >
                    +
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Дополнительно */}
          <section className="space-y-4">
            <h2 className="text-[16px] font-semibold text-white">Дополнительно</h2>

            <div>
              <label className="block text-[12px] text-[#8E8E8E] mb-1.5">
                Студия · необязательно
              </label>
              <select
                value={studio}
                onChange={(e) => setStudio(e.target.value)}
                className="w-full bg-[#181818] border border-[#2A2A2A] rounded-lg px-3.5 py-2.5 text-[13px] text-white outline-none"
              >
                <option value="Unknown">Не выбрана</option>
                {availableStudios.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-[12px] text-[#777777] leading-relaxed">
              Необязательные поля можно оставить пустыми. Пустые значения обрабатываются по правилам подготовки данных.
            </p>
          </section>
        </div>
      </div>

      <p className="text-[12px] text-[#777777] pt-2">
        Черновик шаблона · изменения не перезаписывают тестовую выборку.
      </p>
    </div>
  );
};
