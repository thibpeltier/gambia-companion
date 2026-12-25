import { useEffect, useState } from 'react';

/**
 * Tiny hash router: #/explore, #/place/abuko-nature-reserve, ...
 * Hash routing keeps deep links working on GitHub Pages and offline.
 */
export type Route =
  | { name: 'home' }
  | { name: 'explore'; category?: string; tag?: string }
  /** `from`: the place whose "Close by" list led here, so Back returns to it. */
  | { name: 'place'; id: string; from?: string }
  | { name: 'practical' }
  | { name: 'guide'; id: string }
  | { name: 'prices' }
  | { name: 'phrases' }
  | { name: 'saved' }
  | { name: 'settings' };

export function parseHash(hash: string): Route {
  const [, first = '', second = '', third = '', fourth = ''] = hash.replace(/^#/, '').split('/');
  const id = decodeURIComponent(second);
  switch (first) {
    case 'explore':
      return id ? { name: 'explore', category: id, tag: decodeURIComponent(third) || undefined } : { name: 'explore' };
    case 'place':
      if (!id) return { name: 'explore' };
      return third === 'from' && fourth ? { name: 'place', id, from: decodeURIComponent(fourth) } : { name: 'place', id };
    case 'practical':
      return { name: 'practical' };
    case 'guide':
      return id ? { name: 'guide', id } : { name: 'practical' };
    case 'prices':
      return { name: 'prices' };
    case 'phrases':
      return { name: 'phrases' };
    case 'saved':
      return { name: 'saved' };
    case 'settings':
      return { name: 'settings' };
    default:
      return { name: 'home' };
  }
}

export const href = {
  home: () => '#/',
  /** Optionally pre-filtered by category and tag: #/explore/stay, #/explore/stay/pool, #/explore/all/beach */
  explore: (category?: string, tag?: string) =>
    category || tag
      ? `#/explore/${encodeURIComponent(category ?? 'all')}` + (tag ? `/${encodeURIComponent(tag)}` : '')
      : '#/explore',
  /** #/place/<id>, or #/place/<id>/from/<other-id> when opened from another place's "Close by" */
  place: (id: string, from?: string) =>
    `#/place/${encodeURIComponent(id)}` + (from ? `/from/${encodeURIComponent(from)}` : ''),
  practical: () => '#/practical',
  guide: (id: string) => `#/guide/${encodeURIComponent(id)}`,
  prices: () => '#/prices',
  phrases: () => '#/phrases',
  saved: () => '#/saved',
  settings: () => '#/settings',
};

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
