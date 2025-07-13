import { describe, it, expect } from '@jest/globals';
import { testClient } from '../helpers/test-server.js';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('Google Trends Status API', () => {
  it('should return API status', async () => {
    const response = await testClient.status({});
    
    expect(response).toHaveProperty('status');
    expect(response.status).toBeDefined();
    
    await sleep(2000); // 2 second delay
  }, 35000);

  it('should handle language parameter', async () => {
    const response = await testClient.status({ language: 'en' });
    
    expect(response).toHaveProperty('status');
    expect(response.status).toBeDefined();
    
    await sleep(2000); // 2 second delay
  }, 35000);

  it('should handle country parameter', async () => {
    const response = await testClient.status({ country: 'US' });
    
    expect(response).toHaveProperty('status');
    expect(response.status).toBeDefined();
    
    await sleep(2000); // 2 second delay
  }, 35000);
});