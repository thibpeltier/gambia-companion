/**
 * Typed access to the bundled content. Validation happens at build time
 * (scripts/validate-content.ts), so the app only imports the types.
 */
import areaData from '../../content/areas.json';
import guidesData from '../../content/guides.json';
import phrasesData from '../../content/phrases.json';
import placesData from '../../content/places.json';
import pricesData from '../../content/prices.json';
import type { Tag, AreaMap, Guide, Photo, Phrase, Place, PlaceCategory, Price, PriceCategory, PhraseCategory } from './schema';

export const places = placesData as Place[];
export const guides = guidesData as Guide[];
export const prices = pricesData as Price[];
export const phrases = phrasesData as Phrase[];

/** Order of the category chips in Explore: the most-used first. */
export const placeCategories: PlaceCategory[] = [
  'food',
  'stay',
  'beach',
  'nature',
  'culture',
  'activity',
  'kids',
];

export const allTags: Tag[] = [
  'food', 'drinks', 'coffee', 'brunch', 'nightlife', 'music', 'beach', 'pool', 'spa', 'quiet', 'wildlife', 'birds', 'walks', 'river', 'boat', 'sport', 'classes', 'culture', 'history', 'crafts', 'shopping', 'fishing', 'kids',
];

export const isTag = (s: string | undefined): s is Tag => allTags.includes(s as Tag);

/** A place's tags, plus "Good for kids" when it applies. */
export const tagsOf = (p: Place): Tag[] => (p.forKids || p.category === 'kids' ? [...p.tags, 'kids'] : p.tags);

/** "For kids" also includes family-friendly places from other categories (forKids). */
export const inCategory = (p: Place, c: PlaceCategory) => p.category === c || (c === 'kids' && p.forKids === true);

export const isPlaceCategory =(s: string | undefined): s is PlaceCategory =>
  !!s && (placeCategories as string[]).includes(s);
export const priceCategories: PriceCategory[] = ['transport', 'excursions', 'food-drink', 'shopping', 'connectivity', 'other'];
export const phraseCategories: PhraseCategory[] = ['greetings', 'courtesy', 'numbers', 'shopping', 'food', 'getting-around', 'time', 'emergency'];

export const categoryIcon: Record<PlaceCategory, string> = {
  beach: '🏖️',
  nature: '🌳',
  culture: '🥁',
  food: '🍲',
  activity: '🚣',
  kids: '🧒',
  stay: '🛏️',
};

export const photoUrl = (photo: Photo) => `${import.meta.env.BASE_URL}${photo.src}`;

export const placeIcon =(p: Place) => p.icon ?? categoryIcon[p.category];

export const findPlace =(id: string) => places.find((p) => p.id === id);
/** Opened from its own section on Home, so it isn't listed under Practical. */
export const HISTORY_GUIDE = 'gambia-history';

export const findGuide = (id: string) => guides.find((g) => g.id === id);

/** Areas in the order they appear in the content (coast first, as authored). */
export const areas: string[] = [...new Set(places.map((p) => p.area).filter((a): a is string => a !== null))];

// ---------- Close by ----------

/** Places further apart than this (summed weights in content/areas.json) aren't "close by". */
export const CLOSE_BY_MAX = 2;

const areaLinks = new Map<string, Array<[string, number]>>();
for (const { a, b, weight } of (areaData as AreaMap).links) {
  areaLinks.set(a, [...(areaLinks.get(a) ?? []), [b, weight]]);
  areaLinks.set(b, [...(areaLinks.get(b) ?? []), [a, weight]]);
}

const distanceCache = new Map<string, Map<string, number>>();

/** How far each area is from `area`, following the links, up to CLOSE_BY_MAX. */
function distancesFrom(area: string): Map<string, number> {
  const cached = distanceCache.get(area);
  if (cached) return cached;
  const dist = new Map<string, number>([[area, 0]]);
  const queue = [area];
  while (queue.length) {
    const current = queue.shift()!;
    for (const [next, weight] of areaLinks.get(current) ?? []) {
      const d = dist.get(current)! + weight;
      if (d <= CLOSE_BY_MAX && d < (dist.get(next) ?? Infinity)) {
        dist.set(next, d);
        queue.push(next);
      }
    }
  }
  distanceCache.set(area, dist);
  return dist;
}

/**
 * A few places in the same or a neighbouring area, mixed across categories
 * (a beach suggests a park, a bar and a hotel rather than five restaurants).
 * Places pinned in `nearby` come first. No distances: we don't have verified coordinates.
 */
export function closeBy(place: Place, limit = 6): Place[] {
  const pinned = (place.nearby ?? []).map(findPlace).filter((p): p is Place => !!p && p.id !== place.id);
  if (!place.area) return pinned.slice(0, limit);

  const dist = distancesFrom(place.area);
  const distanceOf = (p: Place) => (p.area === null ? Infinity : (dist.get(p.area) ?? Infinity));
  const taken = new Set([place.id, ...pinned.map((p) => p.id)]);
  const candidates = places.filter((p) => !taken.has(p.id) && distanceOf(p) <= CLOSE_BY_MAX);

  const perKind = new Map<string, number>();
  for (const p of pinned) perKind.set(p.category, (perKind.get(p.category) ?? 0) + 1);
  const score = (p: Place) =>
    distanceOf(p) +
    (perKind.get(p.category) ?? 0) + // variety: each one of the same kind already picked pushes it back
    (p.category === place.category ? 0.5 : 0) + // prefer something different from this place
    (p.photos.length ? -0.2 : 0) +
    (p.featured ? -0.1 : 0);

  const picked: Place[] = [];
  while (pinned.length + picked.length < limit && candidates.length) {
    let best = 0;
    for (let i = 1; i < candidates.length; i++) if (score(candidates[i]) < score(candidates[best])) best = i;
    const [p] = candidates.splice(best, 1);
    picked.push(p);
    perKind.set(p.category, (perKind.get(p.category) ?? 0) + 1);
  }
  // Show the nearest first (stable sort keeps the variety order within an area).
  picked.sort((a, b) => distanceOf(a) - distanceOf(b));
  return [...pinned, ...picked].slice(0, limit);
}

/**
 * Google Maps link by coordinates when known, otherwise by name and area.
 * null when there's nothing to locate yet (no coordinates and no area).
 */
export function mapsUrl(place: Place): string | null {
  const country = place.country === 'SN' ? 'Senegal' : 'The Gambia';
  let query: string;
  if (place.coords) query = `${place.coords.lat},${place.coords.lng}`;
  else if (place.area) query = `${place.name}, ${place.area}, ${country}`;
  else return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
