import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { PlaceCard } from '../components/PlaceCard';
import { areas, inCategory, isPlaceCategory, placeCategories, places } from '../content';
import type { PlaceCategory } from '../content/schema';
import { useI18n } from '../i18n';
import { href } from '../router';

/** Lowercase and strip accents so "senegal" finds "Sénégal". */
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Categories that were merged into another one; keeps old links working. */
const MERGED: Record<string, PlaceCategory> = {
  wildlife: 'nature',
  nightlife: 'food',
  history: 'culture',
  market: 'culture',
  excursion: 'activity',
};

export function Explore({ initialCategory }: { initialCategory?: string }) {
  const { t, loc } = useI18n();
  const [query, setQuery] = useState('');
  const requested = initialCategory && (MERGED[initialCategory] ?? initialCategory);
  const [category, setCategoryState] = useState<PlaceCategory | 'all'>(isPlaceCategory(requested) ? requested : 'all');
  const [area, setArea] = useState('all');
  const chipsRef = useRef<HTMLDivElement>(null);

  // When opened pre-filtered (e.g. #/explore/kids), bring the active chip into view.
  useEffect(() => {
    const row = chipsRef.current;
    const active = row?.querySelector<HTMLElement>('.chip.on');
    if (row && active) row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }, []);

  // Keep the filter in the URL (without adding history entries) so links and reloads keep it.
  const setCategory = (c: PlaceCategory | 'all') => {
    setCategoryState(c);
    try {
      history.replaceState(null, '', href.explore(c === 'all' ? undefined : c));
    } catch {
      // Not fatal: the filter just won't be in the URL.
    }
  };

  // Only offer categories that have at least one place.
  const usedCategories = placeCategories.filter((c) => places.some((p) => inCategory(p, c)));

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return places.filter(
      (p) =>
        (category === 'all' || inCategory(p, category)) &&
        (area === 'all' || p.area === area) &&
        (!q || normalize(`${p.name} ${p.area ?? ''} ${loc(p.summary)}`).includes(q)),
    );
  }, [query, category, area, loc]);

  return (
    <>
      <h1 className="page-title">{category === 'all' ? t('explore.title') : t(`category.${category}`)}</h1>

      <label className="search">
        <Icon name="search" size={18} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('explore.search')}
          aria-label={t('explore.search')}
        />
      </label>

      <div className="chips" role="group" ref={chipsRef}>
        <button type="button" className={category === 'all' ? 'chip on' : 'chip'} onClick={() => setCategory('all')}>
          {t('explore.allCategories')}
        </button>
        {usedCategories.map((c) => (
          <button key={c} type="button" className={category === c ? 'chip on' : 'chip'} onClick={() => setCategory(c)}>
            {t(`category.${c}`)}
          </button>
        ))}
      </div>

      <label className="select">
        <span>{t('explore.area')}</span>
        <select value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="all">{t('explore.allAreas')}</option>
          {areas.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </label>

      <p className="muted small">{t('explore.count', { n: results.length })}</p>

      {results.length === 0 ? (
        <p className="empty">{t('explore.none')}</p>
      ) : (
        <div className="list">
          {results.map((p) => (
            <PlaceCard key={p.id} place={p} />
          ))}
        </div>
      )}
    </>
  );
}
