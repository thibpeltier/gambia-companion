#!/usr/bin/env node
/**
 * Finds free-licence photos on Wikimedia Commons for places that have none,
 * downloads them as compressed WebP into public/photos/<place-id>/, and records
 * the credit, licence and source in content/places.json.
 *
 * Runs in GitHub Actions (.github/workflows/photos.yml), which pushes the result
 * to a new branch for review. Only CC0 / public domain / CC BY / CC BY-SA files
 * are kept; non-commercial and no-derivatives licences are skipped.
 *
 *   node scripts/fetch-photos.mjs            # places without photos
 *   node scripts/fetch-photos.mjs --refresh  # all places (replaces Commons photos)
 *   node scripts/fetch-photos.mjs --only=kotu-beach,bijilo-beach
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const placesPath = join(root, 'content', 'places.json');
const UA = 'GambiaCompanion/0.1 (https://github.com/thibpeltier/gambia-companion; open-source travel app)';
const MAX_PER_PLACE = 3;
const FREE = /^(CC0|Public domain|PD\b|PDM|CC BY(-SA)?( \d(\.\d)?)?$)/i;

const args = process.argv.slice(2);
const refresh = args.includes('--refresh');
const only = (args.find((a) => a.startsWith('--only=')) ?? '').slice(7).split(',').filter(Boolean);

// Generic words that don't identify a place on their own.
const STOP = new Set(
  'beach beaches gambia gambian the and lodge lodges resort park forest reserve nature island centre center village museum conservation hotel restaurant cafe café bar spa eco camp project house market pool classes lessons trip trips kids for with brunch sunday boutique retreat garden art workshop riding horse'.split(
    ' ',
  ),
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[_]/g, ' ');

async function api(params) {
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ format: 'json', ...params });
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) {
      await sleep(1000 * Number(res.headers.get('retry-after') ?? 5) + 500);
      continue;
    }
    if (!res.ok) throw new Error(`Commons API ${res.status}`);
    return res.json();
  }
  throw new Error('Commons API: still rate-limited');
}

function keywords(place) {
  const words = norm(place.name.replace(/\(.*?\)/g, ' ')).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w));
  return words.length ? words : [norm(place.name)];
}

function relevant(place, title) {
  const t = norm(title);
  if (!keywords(place).some((k) => t.includes(k))) return false;
  if (place.category === 'beach' && !/(beach|plage|strand|coast|shore|sea|ocean)/.test(t)) return false;
  // Close-ups of birds/animals ("Little Bee-eater (Merops pusillus)…") only for nature places.
  if (place.category !== 'nature' && /\([A-Z][a-z]+ [a-z]+\)/.test(title)) return false;
  return true;
}

async function candidates(place) {
  const name = place.name.replace(/\(.*?\)/g, '').trim();
  const query = `${name} ${place.country === 'SN' ? 'Senegal' : 'Gambia'}`;
  const d = await api({
    action: 'query',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: '20',
    gsrsearch: query,
    prop: 'imageinfo',
    iiprop: 'url|extmetadata|mime',
    iiurlwidth: '1000',
    iiextmetadatafilter: 'LicenseShortName|Artist',
  });
  const pages = Object.values(d.query?.pages ?? {}).sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
  const out = [];
  for (const pg of pages) {
    const ii = pg.imageinfo?.[0];
    if (!ii || !['image/jpeg', 'image/png'].includes(ii.mime)) continue;
    const license = ii.extmetadata?.LicenseShortName?.value ?? '';
    if (!FREE.test(license.trim())) continue;
    if (!relevant(place, pg.title)) continue;
    out.push({
      title: pg.title,
      thumb: ii.thumburl ?? ii.url,
      source: ii.descriptionurl,
      license: license.trim(),
      credit: strip(ii.extmetadata?.Artist?.value).slice(0, 80) || 'Wikimedia Commons contributor',
    });
  }
  return out;
}

async function download(url, file) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await sharp(buf).rotate().resize({ width: 900, withoutEnlargement: true }).webp({ quality: 62 }).toFile(file);
}

const places = JSON.parse(await readFile(placesPath, 'utf8'));
let added = 0;
const report = [];

for (const place of places) {
  if (only.length && !only.includes(place.id)) continue;
  if (place.area === null) continue; // generic entries ("Boat trip") have nothing specific to show
  const own = place.photos.filter((p) => !p.source?.includes('commons.wikimedia.org'));
  if (place.photos.length && !refresh) continue;

  let found;
  try {
    found = (await candidates(place)).slice(0, MAX_PER_PLACE);
  } catch (e) {
    report.push(`- ${place.id}: search failed (${e.message})`);
    continue;
  }
  const photos = [];
  for (const [i, c] of found.entries()) {
    const src = `photos/${place.id}/commons-${i + 1}.webp`;
    try {
      await mkdir(join(root, 'public', 'photos', place.id), { recursive: true });
      await download(c.thumb, join(root, 'public', src));
      photos.push({ src, credit: c.credit, license: c.license, source: c.source });
    } catch (e) {
      report.push(`- ${place.id}: could not download ${c.title} (${e.message})`);
    }
    await sleep(300);
  }
  place.photos = [...own, ...photos];
  added += photos.length;
  report.push(`- ${place.id}: ${photos.length ? photos.map((p) => decodeURIComponent(p.source.split('File:')[1] ?? p.source)).join(' | ') : 'nothing suitable'}`);
  await sleep(1000);
}

await writeFile(placesPath, JSON.stringify(places, null, 2) + '\n');
console.log(`Added ${added} photos.\n` + report.join('\n'));
