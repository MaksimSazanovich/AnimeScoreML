import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { TopNav } from './components/TopNav';
import type { TabType } from './components/TopNav';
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
  predictScore,
  triggerRetrain,
} from './api';
import type {
  AppStatus,
  OptionsData,
  AnimeItem,
  AnalyticsData,
  Predictions,
  PredictionErrors,
  PredictResponse,
} from './api';

const VALID_TABS: TabType[] = [
  'home',
  'prediction-results',
  'test-models',
  'presets',
  'edit-meta',
  'create',
  'analytics',
];

const getInitialTab = (): TabType => {
  const hash = window.location.hash.replace('#', '') as TabType;
  return VALID_TABS.includes(hash) ? hash : 'home';
};

export const App: FC = () => {
  const [currentTab, setCurrentTab] = useState<TabType>(getInitialTab);
  const [status, setStatus] = useState<AppStatus | null>(null);
  const [options, setOptions] = useState<OptionsData | null>(null);
  const [presets, setPresets] = useState<AnimeItem[]>([]);
  const [testCatalog, setTestCatalog] = useState<AnimeItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  const [selectedAnime, setSelectedAnime] = useState<AnimeItem | null>(null);
  const [currentPredictions, setCurrentPredictions] = useState<Predictions | null>(null);
  const [currentErrors, setCurrentErrors] = useState<PredictionErrors | null>(null);

  const navigateTo = (tab: TabType) => {
    if (tab === currentTab) return;
    setCurrentTab(tab);
    window.history.pushState({ tab }, '', `#${tab}`);
  };

  useEffect(() => {
    window.history.replaceState({ tab: currentTab }, '', `#${currentTab}`);
    const handlePopState = (e: PopStateEvent) => {
      const nextTab = (e.state?.tab as TabType) || getInitialTab();
      setCurrentTab(VALID_TABS.includes(nextTab) ? nextTab : 'home');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadData = async () => {
    try {
      const s = await fetchStatus();
      setStatus(s);
      if (s.models_ready) {
        const [opt, pre, cat, ana] = await Promise.all([
          fetchOptions(),
          fetchPresets(),
          fetchTestCatalog(),
          fetchAnalytics(),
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

  useEffect(() => {
    if (!status?.is_training) return;
    const interval = setInterval(() => {
      loadData();
    }, 2000);
    return () => clearInterval(interval);
  }, [status?.is_training]);

  const handleTriggerRetrain = async () => {
    try {
      await triggerRetrain();
      setStatus((prev) =>
        prev ? { ...prev, is_training: true } : { has_dataset: true, models_ready: false, is_training: true, features_count: 0 }
      );
    } catch (e) {
      console.error('Ошибка запуска обучения:', e);
    }
  };

  const handleSelectAnimeForPrediction = async (item: AnimeItem) => {
    setSelectedAnime(item);

    if (item.predictions) {
      setCurrentPredictions(item.predictions);
      setCurrentErrors(item.errors ?? null);
      navigateTo('prediction-results');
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
        tags: item.tags,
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
      navigateTo('prediction-results');
    } catch (e) {
      console.error('Ошибка при расчёте прогнозов:', e);
      navigateTo('prediction-results');
    }
  };

  const handleEditPreset = (preset: AnimeItem) => {
    setSelectedAnime(preset);
    navigateTo('edit-meta');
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
    navigateTo('prediction-results');
  };

  return (
    <div className="min-h-screen bg-[#121212] text-[#F5F5F5] flex flex-col">
      <TopNav
        currentTab={currentTab}
        onSelectTab={navigateTo}
        status={status}
      />

      <main className="flex-1 w-full max-w-[1160px] mx-auto px-6 py-10 pb-20">
        {currentTab === 'home' && (
          <HomeScreen
            status={status}
            testCatalog={testCatalog}
            onSelectAnimeForPrediction={handleSelectAnimeForPrediction}
            onGoToPresets={() => navigateTo('presets')}
            onGoToCreate={() => navigateTo('create')}
            onGoToAnalytics={() => navigateTo('analytics')}
            onTriggerRetrain={handleTriggerRetrain}
          />
        )}

        {currentTab === 'prediction-results' && (
          <PredictionResultsScreen
            anime={selectedAnime}
            predictions={currentPredictions}
            errors={currentErrors}
            onBackToSelection={() => navigateTo('home')}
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
            onBack={() => navigateTo('presets')}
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
            status={status}
            onTriggerRetrain={handleTriggerRetrain}
          />
        )}
      </main>
    </div>
  );
};

export default App;
