import { CreditedPhoto, Gallery } from '../components/Gallery';
import { Icon } from '../components/Icon';
import { PlaceCard } from '../components/PlaceCard';
import { PlaceMeta } from '../components/PlaceMeta';
import { StarRating } from '../components/StarRating';
import { StatusBadge } from '../components/StatusBadge';
import { closeBy, findPlace, mapsUrl, placeIcon } from '../content';
import type { Localized } from '../content/schema';
import { useI18n } from '../i18n';
import { useSaved } from '../saved';

export function PlaceDetail({ id }: { id: string }) {
  const { t, loc } = useI18n();
  const { isSaved, toggle } = useSaved();
  const place = findPlace(id);

  if (!place) return <p className="empty">{t('place.notFound')}</p>;

  const saved = isSaved(place.id);
  const maps = mapsUrl(place);
  const nearby = closeBy(place);
  const fact = (label: string, value: Localized | null) => (
    <div className="fact">
      <dt>{label}</dt>
      <dd className={value ? undefined : 'muted'}>{value ? loc(value) : t('place.toConfirm')}</dd>
    </div>
  );

  return (
    <article>
      <div className={`place-hero cat-${place.category}`}>
        <span aria-hidden="true">{placeIcon(place)}</span>
        {place.photos[0] && <CreditedPhoto photo={place.photos[0]} className="hero-photo" />}
      </div>

      <PlaceMeta place={place} as="p" />
      <h1 className="page-title">{place.name}</h1>
      <div className="badges">
        <StatusBadge status={place.status} lastVerified={place.lastVerified} />
        {(place.forKids || place.category === 'kids') && <span className="badge kids">{t('place.forKids')}</span>}
      </div>

      <p className="lead">{loc(place.summary)}</p>

      <div className="actions">
        {maps && (
          <a className="btn primary" href={maps} target="_blank" rel="noopener noreferrer">
            <Icon name="map" size={18} /> {t('place.openMaps')}
          </a>
        )}
        <button type="button" className={saved ? 'btn saved' : 'btn'} onClick={() => toggle(place.id)} aria-pressed={saved}>
          <Icon name="heart" size={18} filled={saved} /> {saved ? t('place.saved') : t('place.save')}
        </button>
      </div>

      <StarRating placeId={place.id} />

      <Gallery place={place} />

      {place.tips.length > 0 && (
        <section className="card">
          <h2>{t('place.tips')}</h2>
          <ul className="tips">
            {place.tips.map((tip, i) => (
              <li key={i}>{loc(tip)}</li>
            ))}
          </ul>
        </section>
      )}

      <dl className="card facts">
        {fact(t('place.cost'), place.typicalCost)}
        {fact(t('place.bestTime'), place.bestTime)}
        {fact(t('place.gettingThere'), place.gettingThere)}
      </dl>

      {nearby.length > 0 && (
        <section className="close-by" aria-labelledby="close-by-title">
          <h2 id="close-by-title">{t('place.closeBy')}</h2>
          <p className="muted small">{t('place.closeByNote')}</p>
          <div className="list">
            {nearby.map((p) => (
              <PlaceCard key={p.id} place={p} compact from={place.id} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
