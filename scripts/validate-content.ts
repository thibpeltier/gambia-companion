/**
 * Validates everything in /content against the zod schemas.
 * Runs before every build; any error fails the build.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import type { ZodType } from 'zod';
import { Guides, Phrases, Places, Prices } from '../src/content/schema';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'content');

const files: Array<[string, ZodType]> = [
  ['places.json', Places],
  ['guides.json', Guides],
  ['prices.json', Prices],
  ['phrases.json', Phrases],
];

let failed = false;

for (const [file, schema] of files) {
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(join(root, file), 'utf8'));
  } catch (err) {
    console.error(`✗ ${file}: cannot read or parse JSON — ${(err as Error).message}`);
    failed = true;
    continue;
  }

  const result = schema.safeParse(data);
  if (!result.success) {
    failed = true;
    console.error(`✗ ${file}`);
    for (const issue of result.error.issues) {
      console.error(`   at ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    }
    continue;
  }

  const items = result.data as Array<{ id: string; status?: string; fr?: unknown }>;
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      console.error(`✗ ${file}: duplicate id "${item.id}"`);
      failed = true;
    }
    seen.add(item.id);
  }

  const drafts = items.filter((i) => i.status === 'draft').length;
  console.log(`✓ ${file}: ${items.length} items (${drafts} draft, ${items.length - drafts} verified)`);
}

if (failed) {
  console.error('\nContent validation failed.');
  process.exit(1);
}
