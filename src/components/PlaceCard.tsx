import { categoryIcon } from '../content';
import type { Place } from '../content/schema';
import { useI18n } from '../i18n';
import { href } from '../router';
import { Icon } from './Icon';

export function PlaceCard({ place }: { place: Place }) {
  const { t, loc } = useI18n();
  return (
    <a className="place-card" href={href.place(place.id)}>
      <div className={`place-thumb cat-${place.category}`} aria-hidden="true">
        {place.photos[0] ? (
          <img src={`${import.meta.env.BASE_URL}${place.photos[0]}`} alt="" loading="lazy" />
        ) : (
          <span>{categoryIcon[place.category]}</span>
        )}
      </div>
      <div className="place-body">
        <div className="place-meta">
          {t(`category.${place.category}`)}
          {place.area && <> · {place.area}</>}
          {place.country === 'SN' && <> · {t('country.SN')}</>}
        </div>
        <div className="place-name">{place.name}</div>
        <p className="place-summary">{loc(place.summary)}</p>
      </div>
      <span className="chevron" aria-hidden="true">
        <Icon name="chevron" size={18} />
      </span>
    </a>
  );
}
