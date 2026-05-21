import { describe, expect, it } from '@jest/globals';
import { GoogleTrendsTestClient, hasIntegrationKey } from '../helpers/test-server.js';

describe('Google Trends test client smoke', () => {
  const describeWithKey = hasIntegrationKey ? describe : describe.skip;

  describeWithKey('with integration key', () => {
    it('should be able to create a test client instance', () => {
      const client = new GoogleTrendsTestClient();
      expect(client).toBeInstanceOf(GoogleTrendsTestClient);
    });

    it('should have status, questions, and trending methods', () => {
      const client = new GoogleTrendsTestClient();
      expect(typeof client.status).toBe('function');
      expect(typeof client.questions).toBe('function');
      expect(typeof client.trending).toBe('function');
    });
  });

  it('should accept an explicit apiKey override without needing env', () => {
    const client = new GoogleTrendsTestClient({ apiKey: 'override-key' });
    expect(client).toBeInstanceOf(GoogleTrendsTestClient);
  });
});
