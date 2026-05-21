import { describe, it, expect } from '@jest/globals';
import { hasIntegrationKey, testClient } from '../helpers/test-server.js';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const describeLive = hasIntegrationKey ? describe : describe.skip;

describeLive('Google Trends Trending API (live)', () => {
  it('should return trending topics', async () => {
    const response = await testClient!.trending({});

    expect(response).toHaveProperty('trending');
    expect(response.trending).toBeDefined();
    if (response.trending.trending_searches) {
      expect(Array.isArray(response.trending.trending_searches)).toBe(true);
    }

    await sleep(2000);
  }, 35000);

  it('should handle language parameter', async () => {
    const response = await testClient!.trending({ language: 'en' });

    expect(response).toHaveProperty('trending');
    expect(response.trending).toBeDefined();
    if (response.trending.trending_searches) {
      expect(Array.isArray(response.trending.trending_searches)).toBe(true);
    }

    await sleep(2000);
  }, 35000);

  it('should handle country parameter', async () => {
    const response = await testClient!.trending({ country: 'US' });

    expect(response).toHaveProperty('trending');
    expect(response.trending).toBeDefined();
    if (response.trending.trending_searches) {
      expect(Array.isArray(response.trending.trending_searches)).toBe(true);
    }

    await sleep(2000);
  }, 35000);
});
