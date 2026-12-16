import { Icon } from '../components/Icon';
import { StatusBadge } from '../components/StatusBadge';
import { categoryIcon, findPlace, mapsUrl } from '../content';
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
  const fact = (label: string, value: Localized | null) => (
    <div className="fact">
      <dt>{label}</dt>
      <dd className={value ? undefined : 'muted'}>{value ? loc(value) : t('place.toConfirm')}</dd>
    </div>
  );

  return (
    <article>
      <div className={`place-hero cat-${place.category}`}>
        {place.photos[0] ? (
          <img src={`${import.meta.env.BASE_URL}${place.photos[0]}`} alt="" />
        ) : (
          <span aria-hidden="true">{categoryIcon[place.category]}</span>
        )}
      </div>

      <p className="place-meta">
        {t(`category.${place.category}`)}
        {place.area && <> · {place.area}</>}
        {place.country === 'SN' && <> · {t('country.SN')}</>}
      </p>
      <h1 className="page-title">{place.name}</h1>
      <StatusBadge status={place.status} lastVerified={place.lastVerified} />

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
    </article>
  );
}
