/**
 * localStorage wrappers. Storage can throw (private browsing, quota, disabled),
 * so every access is guarded and falls back to a default.
 */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Not fatal: the setting just won't persist across visits.
  }
}
