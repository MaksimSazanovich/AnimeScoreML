import { useState } from 'react';
import type { FC, FormEvent, KeyboardEvent } from 'react';
import { Sparkles, RotateCcw, X, Info, ShieldCheck } from 'lucide-react';
import { predictScore } from '../api';
import type { OptionsData, AnimeItem, PredictResponse } from '../api';

interface CreateAnimeScreenProps {
  options: OptionsData | null;
  onSuccessPrediction: (anime: AnimeItem, result: PredictResponse) => void;
}

export const CreateAnimeScreen: FC<CreateAnimeScreenProps> = ({
  options,
  onSuccessPrediction,
}) => {
  const [name, setName] = useState('Моё новое аниме');
  const [releaseYear, setReleaseYear] = useState<number>(2024);
  const [releaseSeason, setReleaseSeason] = useState('Fall');
  const [animeType, setAnimeType] = useState('TV');
  const [episodes, setEpisodes] = useState<number>(12);
  const [durationMinutes, setDurationMinutes] = useState<number>(24);
  const [source, setSource] = useState('Manga');
  const [studio, setStudio] = useState('MAPPA');
  
  const [selectedTags, setSelectedTags] = useState<string[]>(['Action', 'Fantasy']);
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const availableTags = options?.top_tags ?? ['Action', 'Comedy', 'Drama', 'Fantasy', 'Romance', 'Sci Fi', 'Shounen'];
  const availableTypes = options?.types ?? ['TV', 'Movie', 'OVA', 'Web', 'Music'];
  const availableSeasons = options?.seasons ?? ['Spring', 'Summer', 'Fall', 'Winter', 'Unknown'];
  const availableStudios = options?.top_studios ?? ['Toei Animation', 'Sunrise', 'J.C.Staff', 'MADHOUSE', 'Production I.G', 'Bones', 'MAPPA', 'ufotable', 'Unknown'];
  const availableSources = ['Manga', 'Light Novel', 'Original Work', 'Visual Novel', 'Game', 'Book', 'Other'];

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

  const handleResetForm = () => {
    setName('Моё новое аниме');
    setReleaseYear(2024);
    setReleaseSeason('Fall');
    setAnimeType('TV');
    setEpisodes(12);
    setDurationMinutes(24);
    setSource('Manga');
    setStudio('MAPPA');
    setSelectedTags(['Action', 'Fantasy']);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (releaseYear < 1960 || releaseYear > 2030) {
      setErrorMessage('Укажите год четырьмя цифрами, например 2024 (диапазон 1960 - 2030).');
      return;
    }
    if (episodes <= 0) {
      setErrorMessage('Количество эпизодов должно быть целым положительным числом.');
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

      const newItem: AnimeItem = {
        id: Date.now(),
        name,
        type: animeType,
        episodes,
        studio,
        release_year: releaseYear,
        release_season: releaseSeason,
        tags: selectedTags.join(', '),
        predictions: res.predictions
      };

      onSuccessPrediction(newItem, res);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.detail || 'Ошибка при вызове модели машинного обучения.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <span className="text-[11px] font-bold tracking-wider uppercase text-sky-400">
          СОБСТВЕННЫЙ НАБОР ПРИЗНАКОВ
        </span>
        <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight mt-1 mb-1">
          Создать аниме
        </h1>
        <p className="text-sm text-slate-400">
          Опишите свой тайтл и сравните, как его признаки оценят три модели по шкале 1–5.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-sky-950/20 border border-sky-800/30 flex items-start gap-3">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 leading-relaxed">
          <strong className="text-sky-300 font-semibold">Набор полей предобработки. </strong>
          Форма соответствует реально обученному препроцессингу. Неподдерживаемые признаки не передаются в регрессию.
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
            <div>
              <h3 className="text-sm font-bold text-slate-100">Основная информация</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Название — для вашего удобства. Входные признаки уточняются после проверки схемы.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Название проекта
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Не используется как готовая оценка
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
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Укажите год четырьмя цифрами (например, 2024)
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Сезон · необязательно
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
            <div>
              <h3 className="text-sm font-bold text-slate-100">Жанры и теги</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Жанры · мультивыбор</p>
            </div>

            <div className="min-h-12 p-2.5 rounded-lg bg-[#0A0F1A] border border-[#1E293B] flex flex-wrap gap-1.5">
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
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                    selectedTags.includes(tag)
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-[#162035] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Теги · необязательно (Enter для добавления)
              </label>
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddCustomTag}
                placeholder="Добавить тег..."
                className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Произвольные теги не ломают форму и обрабатываются безопасно
              </span>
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
                <span className="text-[10px] text-slate-500 mt-1 block">Целое число ≥ 1</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Длительность эпизода, мин
                </label>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Первоисточник · необязательно
                </label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full bg-[#0A0F1A] border border-[#1E293B] rounded-lg px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                >
                  {availableSources.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#121A2C] border border-[#202D44] space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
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
                  Только значения из подтверждённой схемы (топ студий + категория Other)
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0A0F1A] border border-[#1E293B] flex items-center gap-2.5 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Без целевой оценки, рейтинг-ранга и признаков прямой утечки ответа.</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-md shadow-sky-500/20 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isSubmitting ? 'Расчёт прогнозов...' : 'Предсказать'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetForm}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#162035] hover:bg-[#1E293B] border border-[#202D44] text-xs font-medium text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Сбросить форму</span>
          </button>
        </div>

        <p className="text-xs text-slate-500">
          В результате появятся прогнозы Linear Regression, Decision Tree и PyTorch MLP по шкале 1–5. Для собственного аниме без фактического рейтинга абсолютная ошибка не рассчитывается.
        </p>
      </form>
    </div>
  );
};
