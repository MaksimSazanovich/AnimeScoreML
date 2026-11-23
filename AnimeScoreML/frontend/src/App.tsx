import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Sidebar } from './components/Sidebar';
import type { TabType } from './components/Sidebar';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { PredictionResultsScreen } from './components/PredictionResultsScreen';
import { TestModelsScreen } from './components/TestModelsScreen';
import { PresetsScreen } from './components/PresetsScreen';
import { EditMetadataScreen } from './components/EditMetadataScreen';
import { CreateAnimeScreen } from './components/CreateAnimeScreen';
import { AnalyticsScreen } from './components/AnalyticsScreen';
import { 
  fetchStatus, 
  fetchOptions, 
  fetchPresets, 
  fetchTestCatalog, 
  fetchAnalytics, 
  predictScore
} from './api';
import type { 
  AppStatus, 
  OptionsData, 
  AnimeItem, 
  AnalyticsData, 
  Predictions, 
  PredictionErrors, 
  PredictResponse 
} from './api';

export const App: FC = () => {
  const [currentTab, setCurrentTab] = useState<TabType>('home');
  const [status, setStatus] = useState<AppStatus | null>(null);
  const [options, setOptions] = useState<OptionsData | null>(null);
  const [presets, setPresets] = useState<AnimeItem[]>([]);
  const [testCatalog, setTestCatalog] = useState<AnimeItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  const [selectedAnime, setSelectedAnime] = useState<AnimeItem | null>(null);
  const [currentPredictions, setCurrentPredictions] = useState<Predictions | null>(null);
  const [currentErrors, setCurrentErrors] = useState<PredictionErrors | null>(null);

  const loadData = async () => {
    try {
      const s = await fetchStatus();
      setStatus(s);
      if (s.models_ready) {
        const [opt, pre, cat, ana] = await Promise.all([
          fetchOptions(),
          fetchPresets(),
          fetchTestCatalog(),
          fetchAnalytics()
        ]);
        setOptions(opt);
        setPresets(pre);
        setTestCatalog(cat);
        setAnalytics(ana);
      }
    } catch (e) {
      console.error('Ошибка инициализации данных:', e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectAnimeForPrediction = async (item: AnimeItem) => {
    setSelectedAnime(item);
    
    if (item.predictions) {
      setCurrentPredictions(item.predictions);
      setCurrentErrors(item.errors ?? null);
      setCurrentTab('prediction-results');
      return;
    }

    try {
      const res = await predictScore({
        name: item.name,
        type: item.type,
        episodes: item.episodes,
        studio: item.studio,
        release_year: item.release_year,
        release_season: item.release_season,
        tags: item.tags
      });

      setCurrentPredictions(res.predictions);
      if (item.actual_rating !== undefined) {
        setCurrentErrors({
          lr: Math.round(Math.abs(res.predictions.lr - item.actual_rating) * 100) / 100,
          dt: Math.round(Math.abs(res.predictions.dt - item.actual_rating) * 100) / 100,
          mlp: Math.round(Math.abs(res.predictions.mlp - item.actual_rating) * 100) / 100,
        });
      } else {
        setCurrentErrors(null);
      }
      setCurrentTab('prediction-results');
    } catch (e) {
      console.error('Ошибка при расчёте прогнозов:', e);
      setCurrentTab('prediction-results');
    }
  };

  const handleEditPreset = (preset: AnimeItem) => {
    setSelectedAnime(preset);
    setCurrentTab('edit-meta');
  };

  const handleSuccessFormPrediction = (anime: AnimeItem, result: PredictResponse) => {
    setSelectedAnime(anime);
    setCurrentPredictions(result.predictions);
    if (anime.actual_rating !== undefined) {
      setCurrentErrors({
        lr: Math.round(Math.abs(result.predictions.lr - anime.actual_rating) * 100) / 100,
        dt: Math.round(Math.abs(result.predictions.dt - anime.actual_rating) * 100) / 100,
        mlp: Math.round(Math.abs(result.predictions.mlp - anime.actual_rating) * 100) / 100,
      });
    } else {
      setCurrentErrors(null);
    }
    setCurrentTab('prediction-results');
  };

  const getHeaderInfo = () => {
    const modelsReady = status?.models_ready ?? false;
    const badgeType = modelsReady ? 'emerald' : 'slate';
    const statusBadge = modelsReady ? 'Модели готовы' : 'Ожидается подготовка';

    switch (currentTab) {
      case 'home':
        return {
          breadcrumbs: ['AnimeScoreML', 'Главная'],
          statusBadge,
          badgeType: badgeType as 'emerald' | 'slate'
        };
      case 'prediction-results':
        return {
          breadcrumbs: ['AnimeScoreML', 'Главная', 'Результаты прогноза'],
          statusBadge,
          badgeType: badgeType as 'emerald' | 'slate'
        };
      case 'test-models':
        return {
          breadcrumbs: ['AnimeScoreML', 'Проверка моделей'],
          statusBadge: `Отложено: ${testCatalog.length}`,
          badgeType: 'sky' as const
        };
      case 'presets':
        return {
          breadcrumbs: ['AnimeScoreML', 'Аниме-пресеты'],
          statusBadge: `${presets.length} шаблонов`,
          badgeType: 'sky' as const
        };
      case 'edit-meta':
        return {
          breadcrumbs: ['AnimeScoreML', 'Аниме-пресеты', 'Редактирование'],
          statusBadge: 'Режим черновика',
          badgeType: 'amber' as const
        };
      case 'create':
        return {
          breadcrumbs: ['AnimeScoreML', 'Создать аниме'],
          statusBadge: 'Пользовательский ввод',
          badgeType: 'slate' as const
        };
      case 'analytics':
        return {
          breadcrumbs: ['AnimeScoreML', 'Аналитика'],
          statusBadge: 'R² = 0.46',
          badgeType: 'emerald' as const
        };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <div className="min-h-screen bg-[#0B111D] text-slate-100 flex">
      <Sidebar 
        currentTab={currentTab} 
        onSelectTab={(tab) => setCurrentTab(tab)} 
        status={status} 
      />

      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <Header 
          breadcrumbs={headerInfo.breadcrumbs}
          statusBadge={headerInfo.statusBadge}
          badgeType={headerInfo.badgeType}
        />

        <main className="flex-1 p-8 pb-16">
          {currentTab === 'home' && (
            <HomeScreen
              status={status}
              options={options}
              presets={presets}
              testCatalog={testCatalog}
              onSelectAnimeForPrediction={handleSelectAnimeForPrediction}
              onGoToPresets={() => setCurrentTab('presets')}
              onGoToCreate={() => setCurrentTab('create')}
              onGoToAnalytics={() => setCurrentTab('analytics')}
            />
          )}

          {currentTab === 'prediction-results' && (
            <PredictionResultsScreen
              anime={selectedAnime}
              predictions={currentPredictions}
              errors={currentErrors}
              onBackToSelection={() => setCurrentTab('home')}
            />
          )}

          {currentTab === 'test-models' && (
            <TestModelsScreen
              testCatalog={testCatalog}
              onSelectAnimeForPrediction={handleSelectAnimeForPrediction}
            />
          )}

          {currentTab === 'presets' && (
            <PresetsScreen
              presets={presets}
              onSelectPresetForPrediction={handleSelectAnimeForPrediction}
              onEditPreset={handleEditPreset}
            />
          )}

          {currentTab === 'edit-meta' && (
            <EditMetadataScreen
              initialItem={selectedAnime}
              options={options}
              onBack={() => setCurrentTab('presets')}
              onSuccessPrediction={handleSuccessFormPrediction}
            />
          )}

          {currentTab === 'create' && (
            <CreateAnimeScreen
              options={options}
              onSuccessPrediction={handleSuccessFormPrediction}
            />
          )}

          {currentTab === 'analytics' && (
            <AnalyticsScreen
              analytics={analytics}
              onRefresh={loadData}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
