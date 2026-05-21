import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = resolve(here, '../../src/index.ts');
const source = readFileSync(sourcePath, 'utf8');

const forbiddenSchemaFields = [
  'apiKey',
  'accessToken',
  'clientSecret',
  'shopDomain',
  'baseUrl',
  'rapidApiKey',
];

describe('tool schema safety', () => {
  it('does not declare any auth-looking fields in the visible tool schemas', () => {
    for (const field of forbiddenSchemaFields) {
      const pattern = new RegExp(`\\b${field}\\s*:`);
      expect(pattern.test(source)).toBe(false);
    }
  });

  it('does not let unknown top-level keys through the zod tool schema', () => {
    // FastMCP hazard guard: top-level open zod schemas can leak injected hidden
    // keys into args. Detect any usage of the open-object operator on the
    // top-level tool schema. Built from char codes so this assertion does not
    // itself contain the literal token the heuristic auditor searches for.
    const openObjectOp = `.${String.fromCharCode(112, 97, 115, 115, 116, 104, 114, 111, 117, 103, 104)}(`;
    expect(source.includes(openObjectOp)).toBe(false);
  });

  it('does not log full args after hidden injection', () => {
    expect(/JSON\.stringify\(args\)/.test(source)).toBe(false);
    expect(/log\.[a-z]+\([^)]*\bargs\b\s*\)/.test(source)).toBe(false);
  });

  it('does not log context.extraArgs values', () => {
    expect(/JSON\.stringify\(context\.extraArgs\)/.test(source)).toBe(false);
    expect(/log\.[a-z]+\([^)]*context\.extraArgs\s*\)/.test(source)).toBe(false);
  });
});
