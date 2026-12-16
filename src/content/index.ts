/**
 * Typed access to the bundled content. Validation happens at build time
 * (scripts/validate-content.ts), so the app only imports the types.
 */
import guidesData from '../../content/guides.json';
import phrasesData from '../../content/phrases.json';
import placesData from '../../content/places.json';
import pricesData from '../../content/prices.json';
import type { Guide, Photo, Phrase, Place, PlaceCategory, Price, PriceCategory, PhraseCategory } from './schema';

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
  'history',
  'market',
  'excursion',
  'activity',
  'kids',
  'nightlife',
];

/** "For kids" also includes family-friendly places from other categories (forKids). */
export const inCategory = (p: Place, c: PlaceCategory) => p.category === c || (c === 'kids' && p.forKids === true);

export const isPlaceCategory =(s: string | undefined): s is PlaceCategory =>
  !!s && (placeCategories as string[]).includes(s);
export const priceCategories: PriceCategory[] = ['transport', 'excursions', 'food-drink', 'shopping', 'connectivity', 'other'];
export const phraseCategories: PhraseCategory[] = ['greetings', 'courtesy', 'shopping', 'getting-around', 'emergency'];

export const categoryIcon: Record<PlaceCategory, string> = {
  beach: '🏖️',
  nature: '🌳',
  culture: '🥁',
  history: '🏛️',
  food: '🍲',
  nightlife: '🎶',
  market: '🧺',
  excursion: '🛶',
  activity: '🚣',
  kids: '🧒',
  stay: '🛏️',
};

export const photoUrl = (photo: Photo) => `${import.meta.env.BASE_URL}${photo.src}`;

export const placeIcon =(p: Place) => p.icon ?? categoryIcon[p.category];

export const findPlace =(id: string) => places.find((p) => p.id === id);
export const findGuide = (id: string) => guides.find((g) => g.id === id);

/** Areas in the order they appear in the content (coast first, as authored). */
export const areas: string[] = [...new Set(places.map((p) => p.area).filter((a): a is string => a !== null))];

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
