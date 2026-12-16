import { useSyncExternalStore } from 'react';
import { readJSON, writeJSON } from './storage';

const KEY = 'gc.saved';

/**
 * Saved place ids. The in-memory list is the source of truth for this visit;
 * localStorage is a best-effort copy (it can be unavailable in private browsing).
 */
let saved: string[] = readJSON<string[]>(KEY, []);
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toggleSaved(id: string) {
  saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
  writeJSON(KEY, saved);
  listeners.forEach((l) => l());
}

export function useSaved() {
  const ids = useSyncExternalStore(subscribe, () => saved);
  return { ids, isSaved: (id: string) => ids.includes(id), toggle: toggleSaved };
}
