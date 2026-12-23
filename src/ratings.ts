import { useSyncExternalStore } from 'react';
import { readJSON, writeJSON } from './storage';

const KEY = 'gc.ratings';
export const MAX_STARS = 5;

/**
 * Your own 1–5 star ratings by place id. Personal and kept on this device only,
 * like Saved: no accounts, no server, nothing shared (public ratings would need a backend).
 */
function load(): Record<string, number> {
  const raw = readJSON<unknown>(KEY, {});
  const clean: Record<string, number> = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [id, n] of Object.entries(raw)) {
      if (Number.isInteger(n) && (n as number) >= 1 && (n as number) <= MAX_STARS) clean[id] = n as number;
    }
  }
  return clean;
}

let ratings: Record<string, number> = load();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Set a rating; giving the same rating again clears it. */
export function setRating(id: string, stars: number) {
  const next = { ...ratings };
  if (next[id] === stars || stars < 1) delete next[id];
  else next[id] = Math.min(MAX_STARS, Math.round(stars));
  ratings = next;
  writeJSON(KEY, ratings);
  listeners.forEach((l) => l());
}

export function useRatings() {
  const all = useSyncExternalStore(subscribe, () => ratings);
  return { ratings: all, ratingOf: (id: string) => all[id] ?? 0, setRating };
}
