import { UserError } from '@missionsquad/fastmcp';

export interface AppConfig {
  defaultApiKey: string | undefined;
  apiHost: string;
}

export interface ResolvedRequestConfig {
  apiKey: string;
  apiHost: string;
}

export const appConfig: AppConfig = {
  defaultApiKey: process.env.GOOGLE_TRENDS_API_KEY?.trim() || undefined,
  apiHost: 'google-trends-scraper1.p.rapidapi.com',
};

function readHiddenString(
  extraArgs: Record<string, unknown> | undefined,
  key: string,
): string | undefined {
  const value = extraArgs?.[key];

  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new UserError(`Hidden argument "${key}" must be a string when provided.`);
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new UserError(`Hidden argument "${key}" must be a non-empty string when provided.`);
  }

  return trimmed;
}

export function resolveRequestConfig(
  extraArgs: Record<string, unknown> | undefined,
  defaults: AppConfig = appConfig,
): ResolvedRequestConfig {
  const apiKey = readHiddenString(extraArgs, 'apiKey') ?? defaults.defaultApiKey;

  if (!apiKey) {
    throw new UserError(
      'Google Trends RapidAPI key is required. Provide the hidden secret "apiKey" through MissionSquad, ' +
        'or set the GOOGLE_TRENDS_API_KEY environment variable for local standalone use.',
    );
  }

  return {
    apiKey,
    apiHost: defaults.apiHost,
  };
}
