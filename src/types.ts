export interface TrendingTopic {
  title: string;
  searchTerm?: string;
  traffic?: number;
  percentage?: string;
  description?: string;
  link?: string;
  [key: string]: unknown;
}

export interface TrendingQuestion {
  question: string;
  searchTerm?: string;
  traffic?: number;
  percentage?: string;
  link?: string;
  [key: string]: unknown;
}

export interface ApiStatus {
  status: string;
  message?: string;
  timestamp?: string;
  [key: string]: unknown;
}

export interface StatusResponse {
  status: ApiStatus;
}

export interface QuestionsPayload {
  geo?: string;
  timeframe?: string;
  trending_searches?: TrendingQuestion[];
  total_results?: number;
  last_updated?: string;
  [key: string]: unknown;
}

export interface QuestionsResponse {
  questions: QuestionsPayload;
}

export interface TrendingPayload {
  geo?: string;
  timeframe?: string;
  trending_searches?: TrendingTopic[];
  total_results?: number;
  last_updated?: string;
  [key: string]: unknown;
}

export interface TrendingResponse {
  trending: TrendingPayload;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode?: number;
}
