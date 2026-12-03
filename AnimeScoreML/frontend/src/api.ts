import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 10000,
});

export interface AppStatus {
  has_dataset: boolean;
  models_ready: boolean;
  is_training: boolean;
  features_count: number;
}

export interface OptionsData {
  types: string[];
  seasons: string[];
  top_studios: string[];
  top_tags: string[];
}

export interface Predictions {
  lr: number;
  dt: number;
  mlp: number;
}

export interface PredictionErrors {
  lr: number;
  dt: number;
  mlp: number;
}

export interface AnimeItem {
  id: number;
  name: string;
  type: string;
  episodes: number;
  studio: string;
  release_year: number;
  release_season?: string;
  tags?: string;
  actual_rating?: number;
  poster_url?: string;
  predictions?: Predictions;
  errors?: PredictionErrors;
}

export interface PredictResponse {
  name: string;
  features: {
    Type: string;
    Episodes: number;
    Studio: string;
    Release_year: number;
    Release_season: string;
    Tags: string;
  };
  predictions: Predictions;
}

export interface AnalyticsData {
  status: string;
  dataset_info: {
    total_raw: number;
    with_rating: number;
    missing_rating: number;
    train_size: number;
    test_size: number;
    features_count: number;
    feature_names: string[];
  };
  metrics: {
    baseline: { mae: number; rmse: number; r2: number };
    lr: { mae: number; rmse: number; r2: number; train_time: number; pred_time: number };
    dt: { mae: number; rmse: number; r2: number; train_time: number; pred_time: number };
    mlp: { mae: number; rmse: number; r2: number; train_time: number; pred_time: number };
  };
  history_mlp: Array<{ epoch: number; train_loss: number; val_loss: number }>;
  rating_distribution: Array<{ range: string; count: number; rating: number }>;
  scatter_data: Array<{ actual: number; lr: number; dt: number; mlp: number }>;
  lr_importance: Array<{ feature: string; weight: number }>;
  dt_splits: Array<{ depth: number; path: string; feature: string; threshold: number; value: number }>;
  presets: AnimeItem[];
  test_sample_count: number;
}

export const fetchStatus = async (): Promise<AppStatus> => {
  const res = await api.get('/status');
  return res.data;
};

export const fetchOptions = async (): Promise<OptionsData> => {
  const res = await api.get('/options');
  return res.data;
};

export const fetchPresets = async (): Promise<AnimeItem[]> => {
  const res = await api.get('/presets');
  return res.data;
};

export const fetchTestCatalog = async (params?: {
  search?: string;
  genre?: string;
  anime_type?: string;
  year?: number;
}): Promise<AnimeItem[]> => {
  const res = await api.get('/test-catalog', { params });
  return res.data;
};

export const fetchAnalytics = async (): Promise<AnalyticsData> => {
  const res = await api.get('/analytics');
  return res.data;
};

export const predictScore = async (data: {
  name?: string;
  type?: string;
  episodes?: number;
  studio?: string;
  release_year?: number;
  release_season?: string;
  tags?: string;
}): Promise<PredictResponse> => {
  const res = await api.post('/predict', data);
  return res.data;
};

export const triggerRetrain = async () => {
  const res = await api.post('/retrain');
  return res.data;
};
