import { useState } from 'react';
import type { FC, FormEvent, KeyboardEvent } from 'react';
import { ArrowLeft, Save, RotateCcw, X, AlertTriangle } from 'lucide-react';
import { predictScore } from '../api';
import type { AnimeItem, OptionsData, PredictResponse } from '../api';

interface EditMetadataScreenProps {
  initialItem: AnimeItem | null;
  options: OptionsData | null;
  onBack: () => void;
  onSuccessPrediction: (anime: AnimeItem, result: PredictResponse) => void;
}

export const EditMetadataScreen: FC<EditMetadataScreenProps> = ({
  initialItem,
  options,
  onBack,
  onSuccessPrediction,
}) => {
  const [name, setName] = useState(initialItem?.name ?? 'Новый шаблон аниме');
  const [releaseYear, setReleaseYear] = useState<number>(initialItem?.release_year ?? 2024);
  const [releaseSeason, setReleaseSeason] = useState(initialItem?.release_season ?? 'Unknown');
  const [animeType, setAnimeType] = useState(initialItem?.type ?? 'TV');
  const [episodes, setEpisodes] = useState<number>(initialItem?.episodes ?? 12);
  const [studio, setStudio] = useState(initialItem?.studio ?? 'Unknown');
  
  const [selectedTags, setSelectedTags] = useState<string[]>(() => {
    if (!initialItem?.tags) return ['Action', 'Fantasy'];
    return initialItem.tags.split(',').map(s => s.trim()).filter(Boolean);
  });
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const availableTags = options?.top_tags ?? ['Action', 'Comedy', 'Drama', 'Fantasy', 'Romance', 'Sci Fi', 'Shounen'];
  const availableTypes = options?.types ?? ['TV', 'Movie', 'OVA', 'Web', 'Music'];
  const availableSeasons = options?.seasons ?? ['Spring', 'Summer', 'Fall', 'Winter', 'Unknown'];
  const availableStudios = options?.top_studios ?? ['Toei Animation', 'Sunrise', 'J.C.Staff', 'MADHOUSE', 'Production I.G', 'Bones', 'MAPPA', 'ufotable', 'Unknown'];

  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!selectedTags.includes(tagInput.trim())) {
        setSelectedTags([...selectedTags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleReset = () => {
    if (initialItem) {
      setName(initialItem.name);
      setReleaseYear(initialItem.release_year);
      setReleaseSeason(initialItem.release_season ?? 'Unknown');
      setAnimeType(initialItem.type);
      setEpisodes(initialItem.episodes);
      setStudio(initialItem.studio);
      setSelectedTags(initialItem.tags ? initialItem.tags.split(',').map(s => s.trim()).filter(Boolean) : []);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (releaseYear < 1960 || releaseYear > 2030) {
      setErrorMessage('Укажите корректный год выпуска (1960 - 2030).');
      return;
    }
    if (episodes <= 0) {
      setErrorMessage('Количество эпизодов должно быть больше 0.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await predictScore({
        name,
        type: animeType,
        episodes,
        studio,
        release_year: releaseYear,
        release_season: releaseSeason,
        tags: selectedTags.join(', ')
      });

      const updatedItem: AnimeItem = {
        id: initialItem?.id ?? Date.now(),
        name,
        type: animeType,
        episodes,
        studio,
        release_year: releaseYear,
        release_season: releaseSeason,
        tags: selectedTags.join(', '),
        actual_rating: initialItem?.actual_rating,
        predictions: res.predictions,
        errors: initialItem?.actual_rating !== undefined ? {
          lr: roundErr(res.predictions.lr, initialItem.actual_rating),
          dt: roundErr(res.predictions.dt, initialItem.actual_rating),
          mlp: roundErr(res.predictions.mlp, initialItem.actual_rating),
        } : undefined
      };

      onSuccessPrediction(updatedItem, res);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.detail || 'Ошибка при отправке запроса в API.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const roundErr = (pred: number, fact: number) => Math.round(Math.abs(pred - fact) * 100) / 100;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold tracking-wider uppercase text-sky-400">
            АНИМЕ-ПРЕСЕТЫ / РЕДАКТИРОВАНИЕ
          </span>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight mt-1 mb-1">
            Редактировать признаки
          </h1>
          <p className="text-sm text-slate-400">
            Уточните метаданные шаблона. Изменения сохраняются в черновик и передаются моделям для пересчёта прогноза.
          </p>
        </div>

        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#121A2C] hover:bg-[#162035] border border-[#202D44] text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>К пресетам</span>
        </button>
      </div>

      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-200/90 leading-relaxed">
          <strong className="text-amber-300 font-semibold">Схема полей валидируется. </strong>
          Целевая оценка, рейтинг-ранг и популярность исключены из формы. Прогнозы рассчитываются исключительно по метаданным.
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] space-y-4">
            <h3 className="text-sm font-bold text-slate-100 pb-2 border-b border-[#1E293B]">
              Основная информация
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Название аниме
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Только для отображения, не используется как признак регрессии
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Год выпуска
                </label>
                <input
                  type="number"
                  value={releaseYear}
                  onChange={(e) => setReleaseYear(Number(e.target.value))}
                  required
                  className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Сезон
                </label>
                <select
                  value={releaseSeason}
                  onChange={(e) => setReleaseSeason(e.target.value)}
                  className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  {availableSeasons.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] space-y-4">
            <h3 className="text-sm font-bold text-slate-100 pb-2 border-b border-[#1E293B]">
              Жанры и теги
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Выбранные жанры ({selectedTags.length})
              </label>
              
              <div className="min-h-12 p-2.5 rounded-lg bg-[#0A0F1A] border border-[#1E293B] flex flex-wrap gap-1.5 mb-2">
                {selectedTags.length === 0 ? (
                  <span className="text-xs text-slate-500 self-center">Жанры не выбраны</span>
                ) : (
                  selectedTags.map(tag => (
                    <span 
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs"
                    >
                      <span>{tag}</span>
                      <button 
                        type="button" 
                        onClick={() => handleToggleTag(tag)}
                        className="hover:text-sky-100"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>

              <div className="flex flex-wrap gap-1">
                {availableTags.slice(0, 8).map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTag(tag)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                      selectedTags.includes(tag)
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'bg-[#162035] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Добавить тег вручную (нажмите Enter)
              </label>
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddCustomTag}
                placeholder="Например, Shounen, Dark Fantasy..."
                className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] space-y-4">
            <h3 className="text-sm font-bold text-slate-100 pb-2 border-b border-[#1E293B]">
              Формат выпуска
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Тип аниме
                </label>
                <select
                  value={animeType}
                  onChange={(e) => setAnimeType(e.target.value)}
                  className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  {availableTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Количество эпизодов
                </label>
                <input
                  type="number"
                  value={episodes}
                  onChange={(e) => setEpisodes(Number(e.target.value))}
                  required
                  min={1}
                  className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] space-y-4">
            <h3 className="text-sm font-bold text-slate-100 pb-2 border-b border-[#1E293B]">
              Дополнительные метаданные
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Студия производства
              </label>
              <select
                value={studio}
                onChange={(e) => setStudio(e.target.value)}
                className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              >
                {availableStudios.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <span className="text-[10px] text-slate-500 mt-1 block">
                Студии, входящие в топ-50 датасета, кодируются индивидуально
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-md shadow-sky-500/20 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? 'Расчёт прогнозов...' : 'Сохранить и рассчитать'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#162035] hover:bg-[#1E293B] border border-[#202D44] text-xs font-medium text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Сбросить к исходным</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            Отмена
          </button>
        </div>
      </form>
    </div>
  );
};
