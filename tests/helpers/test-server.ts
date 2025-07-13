import axios from 'axios';
import * as dotenv from 'dotenv';
import {
  StatusParams,
  QuestionsParams,
  TrendingParams,
  StatusResponse,
  QuestionsResponse,
  TrendingResponse,
} from '../../src/types.js';

dotenv.config();

const API_KEY = process.env.GOOGLE_TRENDS_API_KEY || '44a4da87d0msh5a2369bfd18fae9p1b5245jsne0f4b09f2132';
if (!API_KEY) {
  throw new Error('GOOGLE_TRENDS_API_KEY environment variable is required for tests');
}
const API_HOST = 'google-trends-scraper1.p.rapidapi.com';

export class GoogleTrendsTestClient {
  private async makeApiRequest(endpoint: string, params?: Record<string, string>) {
    const response = await axios.get(`https://${API_HOST}/${endpoint}`, {
      params,
      headers: {
        'x-rapidapi-key': API_KEY,
        'x-rapidapi-host': API_HOST,
      },
    });
    return response.data;
  }

  async status(_params: StatusParams): Promise<StatusResponse> {
    const data = await this.makeApiRequest('status');

    return {
      status: data || { status: 'unknown' },
    };
  }

  async questions(_params: QuestionsParams): Promise<QuestionsResponse> {
    const data = await this.makeApiRequest('questions');

    return {
      questions: data.questions || data || [],
    };
  }

  async trending(_params: TrendingParams): Promise<TrendingResponse> {
    const data = await this.makeApiRequest('trending');

    return {
      trending: data.trending || data || [],
    };
  }
}

export const testClient = new GoogleTrendsTestClient();