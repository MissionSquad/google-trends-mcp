import axios, { AxiosError, AxiosInstance } from 'axios';
import { UserError } from '@missionsquad/fastmcp';
import {
  AppConfig,
  ResolvedRequestConfig,
  resolveRequestConfig,
  appConfig as defaultAppConfig,
} from './config.js';
import type {
  StatusResponse,
  QuestionsResponse,
  TrendingResponse,
} from './types.js';

export interface QueryParams {
  language?: string;
  country?: string;
}

export class GoogleTrendsClient {
  private readonly http: AxiosInstance;

  constructor(config: ResolvedRequestConfig) {
    this.http = axios.create({
      baseURL: `https://${config.apiHost}`,
      headers: {
        'x-rapidapi-key': config.apiKey,
        'x-rapidapi-host': config.apiHost,
      },
    });
  }

  private toQueryParams(params: QueryParams | undefined): Record<string, string> | undefined {
    if (!params) return undefined;
    const out: Record<string, string> = {};
    if (params.language) out.language = params.language;
    if (params.country) out.country = params.country;
    return Object.keys(out).length > 0 ? out : undefined;
  }

  private async request<T>(endpoint: string, params?: QueryParams): Promise<T> {
    try {
      const response = await this.http.get<T>(`/${endpoint}`, {
        params: this.toQueryParams(params),
      });
      return response.data;
    } catch (error) {
      throw this.normalizeError(error, endpoint);
    }
  }

  private normalizeError(error: unknown, endpoint: string): Error {
    if (error instanceof AxiosError) {
      const status = error.response?.status;
      const upstreamMessage =
        (error.response?.data && typeof error.response.data === 'object'
          ? (error.response.data as { message?: unknown }).message
          : undefined) ?? error.message;
      if (status === 401 || status === 403) {
        return new UserError(
          `Google Trends API rejected the request to /${endpoint} (HTTP ${status}). ` +
            'Verify the configured RapidAPI key.',
        );
      }
      return new Error(
        `Google Trends API request to /${endpoint} failed${status ? ` (HTTP ${status})` : ''}: ${String(upstreamMessage)}`,
      );
    }
    if (error instanceof Error) {
      return new Error(`Google Trends API request to /${endpoint} failed: ${error.message}`);
    }
    return new Error(`Google Trends API request to /${endpoint} failed with an unknown error.`);
  }

  async status(params?: QueryParams): Promise<StatusResponse> {
    const data = await this.request<unknown>('status', params);
    return {
      status:
        data && typeof data === 'object'
          ? (data as StatusResponse['status'])
          : { status: 'unknown' },
    };
  }

  async questions(params?: QueryParams): Promise<QuestionsResponse> {
    const data = await this.request<{ questions?: QuestionsResponse['questions'] } & QuestionsResponse['questions']>(
      'questions',
      params,
    );
    return {
      questions:
        (data && typeof data === 'object' && 'questions' in data && data.questions
          ? data.questions
          : (data as QuestionsResponse['questions'])) ?? {},
    };
  }

  async trending(params?: QueryParams): Promise<TrendingResponse> {
    const data = await this.request<{ trending?: TrendingResponse['trending'] } & TrendingResponse['trending']>(
      'trending',
      params,
    );
    return {
      trending:
        (data && typeof data === 'object' && 'trending' in data && data.trending
          ? data.trending
          : (data as TrendingResponse['trending'])) ?? {},
    };
  }
}

export function createGoogleTrendsClient(
  extraArgs: Record<string, unknown> | undefined,
  defaults: AppConfig = defaultAppConfig,
): GoogleTrendsClient {
  const resolved = resolveRequestConfig(extraArgs, defaults);
  return new GoogleTrendsClient(resolved);
}
