#!/usr/bin/env node

import { FastMCP, UserError } from '@missionsquad/fastmcp';
import type { Context } from '@missionsquad/fastmcp';
import * as dotenv from 'dotenv';
import { z } from 'zod';
import { createGoogleTrendsClient } from './client.js';

dotenv.config();

const QueryParamsSchema = z.object({
  language: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe('Language code (e.g., "en"). Defaults to "en" on the upstream API.'),
  country: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe('Country code (e.g., "US"). Defaults to "US" on the upstream API.'),
});

type QueryParams = z.infer<typeof QueryParamsSchema>;

type ToolContext = Context<undefined>;

function stringify(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function logToolCall(context: ToolContext, toolName: string): void {
  const extraKeys = context.extraArgs ? Object.keys(context.extraArgs) : [];
  context.log.debug(
    `Tool: ${toolName} - extraArgs keys: ${extraKeys.length > 0 ? extraKeys.join(', ') : 'none'}`,
  );
}

const server = new FastMCP({
  name: 'mcp-google-trends',
  version: '1.0.0',
});

server.addTool({
  name: 'google_trends_status',
  description: 'Check the status of the Google Trends API.',
  parameters: QueryParamsSchema,
  execute: async (args: QueryParams, context: ToolContext) => {
    logToolCall(context, 'google_trends_status');
    const client = createGoogleTrendsClient(context.extraArgs);
    const result = await client.status(args);
    return stringify(result);
  },
});

server.addTool({
  name: 'google_trends_questions',
  description: 'Get trending questions from Google Trends.',
  parameters: QueryParamsSchema,
  execute: async (args: QueryParams, context: ToolContext) => {
    logToolCall(context, 'google_trends_questions');
    const client = createGoogleTrendsClient(context.extraArgs);
    const result = await client.questions(args);
    return stringify(result);
  },
});

server.addTool({
  name: 'google_trends_trending',
  description: 'Get currently trending topics from Google Trends.',
  parameters: QueryParamsSchema,
  execute: async (args: QueryParams, context: ToolContext) => {
    logToolCall(context, 'google_trends_trending');
    const client = createGoogleTrendsClient(context.extraArgs);
    const result = await client.trending(args);
    return stringify(result);
  },
});

server
  .start({ transportType: 'stdio' })
  .then(() => {
    console.error('Google Trends MCP server running on stdio');
  })
  .catch((error: unknown) => {
    const message =
      error instanceof UserError || error instanceof Error
        ? error.message
        : 'Failed to start Google Trends MCP server.';
    console.error(message);
    process.exit(1);
  });
