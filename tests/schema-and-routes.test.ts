import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (/\.(ts|tsx|js|mjs|sql)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe('Schema RLS, API Security Guards & Brand Purity', () => {
  it('enables RLS and avoids permissive USING(true) policies across all schema.sql tables', () => {
    const schema = fs.readFileSync(path.join(ROOT, 'schema.sql'), 'utf8');
    const tableMatches = [...schema.matchAll(/CREATE TABLE IF NOT EXISTS public\.([a-z0-9_]+)/gi)];
    assert.ok(tableMatches.length >= 25, `Expected 25+ tables, found ${tableMatches.length}`);

    for (const m of tableMatches) {
      const table = m[1];
      const rlsRegex = new RegExp(`ALTER TABLE public\\.${table} ENABLE ROW LEVEL SECURITY;`, 'i');
      assert.ok(rlsRegex.test(schema), `Missing RLS enable statement for table public.${table}`);
    }

    assert.equal(/FOR\s+(ALL|SELECT|UPDATE|DELETE)\s+USING\s*\(\s*true\s*\)/i.test(schema), false);
  });

  it('enforces server-side auth guards on every protected workspace API route', () => {
    const protectedRoutes = [
      'src/app/api/workspace/projects/route.ts',
      'src/app/api/aeo/workspace/route.ts',
      'src/app/api/seo/workspace/route.ts',
      'src/app/api/content/workspace/route.ts',
      'src/app/api/backlinks/workspace/route.ts',
      'src/app/api/social/workspace/route.ts',
      'src/app/api/media/workspace/route.ts',
      'src/app/api/integrations/workspace/route.ts',
      'src/app/api/support/tickets/route.ts',
      'src/app/api/partners/portal/route.ts',
    ];

    for (const rel of protectedRoutes) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      assert.ok(
        src.includes('requireAuthenticatedUser'),
        `${rel} must enforce requireAuthenticatedUser()`
      );
    }

    const adminRoute = fs.readFileSync(path.join(ROOT, 'src/app/api/admin/overview/route.ts'), 'utf8');
    assert.ok(adminRoute.includes('requireAdminUser'), 'Admin route must enforce requireAdminUser()');

    const cronRoute = fs.readFileSync(path.join(ROOT, 'src/app/api/cron/scheduled-tasks/route.ts'), 'utf8');
    assert.ok(cronRoute.includes('CRON_SECRET'), 'Cron route must enforce CRON_SECRET');
  });

  it('contains zero external competitor brand strings anywhere in src/ or schema.sql', () => {
    const forbidden = [/solospider/i, /rankmonk/i, /rank-monk/i];
    const files = [...walkFiles(path.join(ROOT, 'src')), path.join(ROOT, 'schema.sql')];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const re of forbidden) {
        assert.equal(
          re.test(content),
          false,
          `Forbidden reference ${re} found in ${path.relative(ROOT, filePath)}`
        );
      }
    }
  });
});
