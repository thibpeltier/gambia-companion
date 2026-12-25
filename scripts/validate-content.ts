/**
 * Validates everything in /content against the zod schemas.
 * Runs before every build; any error fails the build.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import type { ZodType } from 'zod';
import { AreaMap, Guides, Phrases, Places, Prices } from '../src/content/schema';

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

// ---- Close by: content/areas.json and places' "nearby" pins ----
try {
  const places = Places.parse(JSON.parse(readFileSync(join(root, 'places.json'), 'utf8')));
  const ids = new Set(places.map((p) => p.id));
  const placeAreas = new Set(places.map((p) => p.area).filter((a): a is string => a !== null));

  for (const p of places) {
    if (p.tags.length === 0 && !p.forKids && p.category !== 'kids') {
      console.error(`✗ places.json: "${p.id}" has no tags`);
      failed = true;
    }
    for (const id of p.nearby ?? []) {
      if (id === p.id || !ids.has(id)) {
        console.error(`✗ places.json: "${p.id}" lists nearby "${id}", which ${id === p.id ? 'is itself' : "doesn't exist"}`);
        failed = true;
      }
    }
  }

  const result = AreaMap.safeParse(JSON.parse(readFileSync(join(root, 'areas.json'), 'utf8')));
  if (!result.success) {
    failed = true;
    console.error('✗ areas.json');
    for (const issue of result.error.issues) console.error(`   at ${issue.path.join('.') || '(root)'}: ${issue.message}`);
  } else {
    const linked = new Set<string>();
    for (const { a, b } of result.data.links) {
      for (const area of [a, b]) {
        linked.add(area);
        if (!placeAreas.has(area)) {
          console.error(`✗ areas.json: no place has the area "${area}" (typo?)`);
          failed = true;
        }
      }
    }
    const alone = [...placeAreas].filter((a) => !linked.has(a));
    console.log(
      `✓ areas.json: ${result.data.links.length} links` + (alone.length ? ` (no neighbours yet: ${alone.join(', ')})` : ''),
    );
  }
} catch (err) {
  // places.json errors are already reported above
  if (!failed) {
    console.error(`✗ areas.json: ${(err as Error).message}`);
    failed = true;
  }
}

if (failed) {
  console.error('\nContent validation failed.');
  process.exit(1);
}
