import { z } from 'zod';

/** Text in English, with an optional French translation (the app falls back to English). */
export const Localized = z.object({
  en: z.string().min(1),
  fr: z.string().min(1).optional(),
});

export const Status = z.enum(['draft', 'verified']);

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use YYYY-MM-DD');
const Slug = z.string().regex(/^[a-z0-9-]+$/, 'lowercase letters, digits and dashes only');

/** Verified items must say when they were last checked. */
function requireDateWhenVerified<T extends { status: 'draft' | 'verified'; lastVerified: string | null }>(item: T) {
  return item.status !== 'verified' || item.lastVerified !== null;
}
const verifiedNeedsDate = { message: 'status "verified" requires lastVerified', path: ['lastVerified'] };

export const PlaceCategory = z.enum([
  'beach',
  'nature',
  'culture',
  'food',
  'activity',
  'kids',
  'stay',
]);

/** A photo we're allowed to ship: free licence (Wikimedia Commons) or T's own. */
export const Photo = z.object({
  src: z.string().regex(/^photos\/[a-z0-9-]+\/[\w.-]+\.(webp|jpg|png)$/, 'path under public/photos/<place-id>/'),
  credit: z.string().min(1),
  license: z.string().min(1),
  /** Where the original lives (e.g. the Commons file page). Omit for T's own photos. */
  source: z.string().url().optional(),
});

/** Public Instagram post or reel URL, e.g. https://www.instagram.com/p/ABC123/ */
export const InstagramPost = z.string().regex(/^https:\/\/www\.instagram\.com\/(p|reel)\/[A-Za-z0-9_-]+\/?$/, 'Instagram post or reel URL');

/** What you'll find at a place, in display order. 'kids' is added automatically from forKids. */
export const Tag = z.enum([
  'food', 'drinks', 'coffee', 'brunch', 'nightlife', 'music', 'beach', 'pool', 'spa', 'quiet', 'wildlife', 'birds', 'walks', 'river', 'boat', 'sport', 'classes', 'culture', 'history', 'crafts', 'shopping', 'fishing', 'kids',
]);

/** Kind of place to stay (only used when category is "stay"). */
export const StayType = z.enum(['hotel', 'resort', 'boutique', 'bnb', 'guesthouse', 'lodge', 'camp', 'villa']);

export const Place = z
  .object({
    id: Slug,
    name: z.string().min(1),
    category: PlaceCategory,
    stayType: StayType.optional(),
    /** Up to 5, most important first. Only what we know is there. */
    tags: z.array(Tag.exclude(['kids'])).max(5).refine((t) => new Set(t).size === t.length, 'duplicate tag'),
    /** null for things that aren't tied to one place yet (e.g. "a boat trip" before an operator is chosen) */
    area: z.string().min(1).nullable(),
    country: z.enum(['GM', 'SN']),
    coords: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).nullable(),
    summary: Localized,
    tips: z.array(Localized),
    typicalCost: Localized.nullable(),
    bestTime: Localized.nullable(),
    gettingThere: Localized.nullable(),
    /** Free-licence or own photos, stored under public/photos/<id>/. Credit is always shown. */
    photos: z.array(Photo),
    /** Instagram: the venue's own account and/or specific public posts to embed (tap to load, online only). */
    instagram: z
      .object({
        account: z.string().regex(/^[A-Za-z0-9._]{1,30}$/, 'handle without @').optional(),
        posts: z.array(InstagramPost).optional(),
      })
      .optional(),
    /** Optional emoji to use instead of the category's (e.g. 🐍 for a reptile farm). */
    icon: z.string().min(1).max(8).optional(),
    featured: z.boolean().optional(),
    /** Good for children. Shows under "For kids" whatever the category. */
    forKids: z.boolean().optional(),
    /** Place ids to show first under "Close by" (the rest is worked out from content/areas.json). */
    nearby: z.array(Slug).optional(),
    lastVerified: IsoDate.nullable(),
    status: Status,
    todo: z.array(z.string()).optional(),
  })
  .refine(requireDateWhenVerified, verifiedNeedsDate)
  .refine((p) => p.category === 'stay' || p.stayType === undefined, {
    message: 'stayType is only for category "stay"',
    path: ['stayType'],
  });

export const Guide = z
  .object({
    id: Slug,
    icon: z.string().min(1),
    title: Localized,
    summary: Localized,
    body: Localized,
    lastVerified: IsoDate.nullable(),
    status: Status,
    todo: z.array(z.string()).optional(),
  })
  .refine(requireDateWhenVerified, verifiedNeedsDate);

export const PriceCategory = z.enum(['transport', 'excursions', 'food-drink', 'shopping', 'connectivity', 'other']);

export const Price = z
  .object({
    id: Slug,
    item: Localized,
    category: PriceCategory,
    min: z.number().nonnegative().nullable(),
    max: z.number().nonnegative().nullable(),
    currency: z.enum(['GMD', 'XOF']),
    note: Localized.nullable(),
    lastVerified: IsoDate.nullable(),
    status: Status,
  })
  .refine(requireDateWhenVerified, verifiedNeedsDate)
  .refine((p) => p.min === null || p.max === null || p.min <= p.max, { message: 'min must be ≤ max', path: ['min'] });

export const PhraseCategory = z.enum(['greetings', 'courtesy', 'numbers', 'shopping', 'food', 'getting-around', 'time', 'emergency']);

export const Phrase = z.object({
  id: Slug,
  category: PhraseCategory,
  en: z.string().min(1),
  fr: z.string().min(1),
  mandinka: z.string().nullable(),
  wolof: z.string().nullable(),
  status: Status,
});

/** Two neighbouring areas and how close they are (0 = same spot … 2 = a short drive). */
export const AreaLink = z
  .object({
    a: z.string().min(1),
    b: z.string().min(1),
    weight: z.number().min(0).max(2, 'links above 2 never count as close by'),
  })
  .refine((l) => l.a !== l.b, { message: 'a link needs two different areas', path: ['b'] });

/** content/areas.json */
export const AreaMap = z.object({
  about: z.string(),
  links: z.array(AreaLink),
});

export const Places = z.array(Place);
export const Guides = z.array(Guide);
export const Prices = z.array(Price);
export const Phrases = z.array(Phrase);

export type Localized = z.infer<typeof Localized>;
export type Place = z.infer<typeof Place>;
export type PlaceCategory = z.infer<typeof PlaceCategory>;
export type StayType = z.infer<typeof StayType>;
export type Photo = z.infer<typeof Photo>;
export type Guide = z.infer<typeof Guide>;
export type Price = z.infer<typeof Price>;
export type PriceCategory = z.infer<typeof PriceCategory>;
export type Phrase = z.infer<typeof Phrase>;
export type PhraseCategory = z.infer<typeof PhraseCategory>;
export type Status = z.infer<typeof Status>;
export type Tag = z.infer<typeof Tag>;
export type AreaMap = z.infer<typeof AreaMap>;
