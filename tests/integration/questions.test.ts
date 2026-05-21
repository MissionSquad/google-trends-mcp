import { describe, it, expect } from '@jest/globals';
import { hasIntegrationKey, testClient } from '../helpers/test-server.js';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const describeLive = hasIntegrationKey ? describe : describe.skip;

describeLive('Google Trends Questions API (live)', () => {
  it('should return trending questions', async () => {
    const response = await testClient!.questions({});

    expect(response).toHaveProperty('questions');
    expect(response.questions).toBeDefined();
    if (response.questions.trending_searches) {
      expect(Array.isArray(response.questions.trending_searches)).toBe(true);
    }

    await sleep(2000);
  }, 35000);

  it('should handle language parameter', async () => {
    const response = await testClient!.questions({ language: 'en' });

    expect(response).toHaveProperty('questions');
    expect(response.questions).toBeDefined();
    if (response.questions.trending_searches) {
      expect(Array.isArray(response.questions.trending_searches)).toBe(true);
    }

    await sleep(2000);
  }, 35000);

  it('should handle country parameter', async () => {
    const response = await testClient!.questions({ country: 'US' });

    expect(response).toHaveProperty('questions');
    expect(response.questions).toBeDefined();
    if (response.questions.trending_searches) {
      expect(Array.isArray(response.questions.trending_searches)).toBe(true);
    }

    await sleep(2000);
  }, 35000);
});
