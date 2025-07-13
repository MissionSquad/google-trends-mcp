import { describe, expect, it } from '@jest/globals';
import { GoogleTrendsTestClient } from '../helpers/test-server.js';

describe('Google Trends API Tests', () => {
  const client = new GoogleTrendsTestClient();

  describe('API connectivity', () => {
    it('should be able to create a test client instance', () => {
      expect(client).toBeInstanceOf(GoogleTrendsTestClient);
    });

    it('should have status method', () => {
      expect(typeof client.status).toBe('function');
    });

    it('should have questions method', () => {
      expect(typeof client.questions).toBe('function');
    });

    it('should have trending method', () => {
      expect(typeof client.trending).toBe('function');
    });
  });
});