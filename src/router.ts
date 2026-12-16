import { useEffect, useState } from 'react';

/**
 * Tiny hash router: #/explore, #/place/abuko-nature-reserve, ...
 * Hash routing keeps deep links working on GitHub Pages and offline.
 */
export type Route =
  | { name: 'home' }
  | { name: 'explore'; category?: string }
  | { name: 'place'; id: string }
  | { name: 'practical' }
  | { name: 'guide'; id: string }
  | { name: 'prices' }
  | { name: 'phrases' }
  | { name: 'saved' }
  | { name: 'settings' };

export function parseHash(hash: string): Route {
  const [, first = '', second = ''] = hash.replace(/^#/, '').split('/');
  const id = decodeURIComponent(second);
  switch (first) {
    case 'explore':
      return id ? { name: 'explore', category: id } : { name: 'explore' };
    case 'place':
      return id ? { name: 'place', id } : { name: 'explore' };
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
  /** Optionally pre-filtered by category: #/explore/stay */
  explore: (category?: string) => (category ? `#/explore/${encodeURIComponent(category)}` : '#/explore'),
  place: (id: string) => `#/place/${encodeURIComponent(id)}`,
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
