import * as dotenv from 'dotenv';
import { GoogleTrendsClient, type QueryParams } from '../../src/client.js';
import { resolveRequestConfig, type AppConfig } from '../../src/config.js';

dotenv.config();

export const hasIntegrationKey = Boolean(process.env.GOOGLE_TRENDS_API_KEY?.trim());

export interface TestClientOptions {
  apiKey?: string;
  apiHost?: string;
}

function buildClient(opts: TestClientOptions = {}): GoogleTrendsClient {
  const apiKey = opts.apiKey ?? process.env.GOOGLE_TRENDS_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'GOOGLE_TRENDS_API_KEY is required for integration tests. ' +
        'Set it in your environment or .env file before running them.',
    );
  }
  const defaults: AppConfig = {
    defaultApiKey: apiKey,
    apiHost: opts.apiHost ?? 'google-trends-scraper1.p.rapidapi.com',
  };
  const resolved = resolveRequestConfig(undefined, defaults);
  return new GoogleTrendsClient(resolved);
}

export class GoogleTrendsTestClient {
  private readonly client: GoogleTrendsClient;

  constructor(opts: TestClientOptions = {}) {
    this.client = buildClient(opts);
  }

  status(params: QueryParams = {}) {
    return this.client.status(params);
  }

  questions(params: QueryParams = {}) {
    return this.client.questions(params);
  }

  trending(params: QueryParams = {}) {
    return this.client.trending(params);
  }
}

export const testClient: GoogleTrendsTestClient | null = hasIntegrationKey
  ? new GoogleTrendsTestClient()
  : null;
