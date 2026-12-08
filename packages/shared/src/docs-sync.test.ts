import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PERMISSIONS } from './permissions';

/**
 * Keeps docs/API-SPECIFICATION.md honest: every permission named in a "Permission" column
 * must exist in the catalogue (packages/shared/src/permissions.ts).
 */
const spec = readFileSync(resolve(__dirname, '../../../docs/API-SPECIFICATION.md'), 'utf8');
const known = new Set<string>(PERMISSIONS);
const resources = new Set(PERMISSIONS.map((p) => p.split('.')[0]));

function permissionCells(md: string): string[] {
  const cells: string[] = [];
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const header = lines[i] ?? '';
    if (!header.startsWith('|') || !/\bPermission\b/.test(header)) continue;
    const col = header
      .split('|')
      .map((c) => c.trim())
      .indexOf('Permission');
    for (let j = i + 2; j < lines.length && (lines[j] ?? '').startsWith('|'); j++) {
      const cell = (lines[j] ?? '').split('|').map((c) => c.trim())[col];
      if (cell) cells.push(cell);
    }
  }
  return cells;
}

describe('API spec ↔ permission catalogue', () => {
  const tokens = permissionCells(spec).flatMap((c) => [...c.matchAll(/`([a-z_]+)\.([a-z_*]+)`/g)]);

  it('finds permission references to check', () => {
    expect(tokens.length).toBeGreaterThan(50);
  });

  it('every permission in the spec exists in the catalogue', () => {
    const bad: string[] = [];
    for (const [, resource, action] of tokens) {
      if (!resources.has(resource!)) bad.push(`${resource}.${action} (unknown resource)`);
      else if (action !== '*' && !known.has(`${resource}.${action}`))
        bad.push(`${resource}.${action}`);
    }
    expect(bad).toEqual([]);
  });
});
