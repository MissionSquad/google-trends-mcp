import { describe, expect, it } from '@jest/globals';
import { UserError } from '@missionsquad/fastmcp';
import { resolveRequestConfig, type AppConfig } from '../../src/config.js';

const baseDefaults: AppConfig = {
  defaultApiKey: undefined,
  apiHost: 'google-trends-scraper1.p.rapidapi.com',
};

describe('resolveRequestConfig', () => {
  it('uses the hidden extraArgs apiKey when provided', () => {
    const resolved = resolveRequestConfig({ apiKey: 'hidden-key' }, baseDefaults);
    expect(resolved.apiKey).toBe('hidden-key');
    expect(resolved.apiHost).toBe(baseDefaults.apiHost);
  });

  it('trims whitespace from a hidden apiKey', () => {
    const resolved = resolveRequestConfig({ apiKey: '  hidden-key  ' }, baseDefaults);
    expect(resolved.apiKey).toBe('hidden-key');
  });

  it('hidden apiKey takes precedence over env fallback', () => {
    const resolved = resolveRequestConfig(
      { apiKey: 'hidden-key' },
      { ...baseDefaults, defaultApiKey: 'env-key' },
    );
    expect(resolved.apiKey).toBe('hidden-key');
  });

  it('falls back to the env-default apiKey when no hidden value is provided', () => {
    const resolved = resolveRequestConfig(undefined, {
      ...baseDefaults,
      defaultApiKey: 'env-key',
    });
    expect(resolved.apiKey).toBe('env-key');
  });

  it('throws UserError when no apiKey is available from any source', () => {
    expect(() => resolveRequestConfig(undefined, baseDefaults)).toThrow(UserError);
    expect(() => resolveRequestConfig({}, baseDefaults)).toThrow(UserError);
  });

  it('throws UserError when apiKey hidden value is not a string', () => {
    expect(() =>
      resolveRequestConfig({ apiKey: 12345 as unknown as string }, baseDefaults),
    ).toThrow(UserError);
  });

  it('throws UserError when apiKey hidden value is an empty/whitespace string', () => {
    expect(() => resolveRequestConfig({ apiKey: '' }, baseDefaults)).toThrow(UserError);
    expect(() => resolveRequestConfig({ apiKey: '   ' }, baseDefaults)).toThrow(UserError);
  });

  it('ignores undefined/null hidden values and falls back to defaults', () => {
    const resolved = resolveRequestConfig(
      { apiKey: undefined },
      { ...baseDefaults, defaultApiKey: 'env-key' },
    );
    expect(resolved.apiKey).toBe('env-key');

    const resolvedNull = resolveRequestConfig(
      { apiKey: null as unknown as string | undefined },
      { ...baseDefaults, defaultApiKey: 'env-key' },
    );
    expect(resolvedNull.apiKey).toBe('env-key');
  });
});
