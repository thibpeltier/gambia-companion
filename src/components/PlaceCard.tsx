import { photoUrl, placeIcon } from '../content';
import type { Place } from '../content/schema';
import { useI18n } from '../i18n';
import { href } from '../router';
import { Icon } from './Icon';
import { PlaceMeta } from './PlaceMeta';

export function PlaceCard({ place }: { place: Place }) {
  const { loc } = useI18n();
  return (
    <a className="place-card" href={href.place(place.id)}>
      <div className={`place-thumb cat-${place.category}`} aria-hidden="true">
        <span>{placeIcon(place)}</span>
        {place.photos[0] && (
          <img
            src={photoUrl(place.photos[0])}
            alt=""
            loading="lazy"
            decoding="async"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        )}
      </div>
      <div className="place-body">
        <PlaceMeta place={place} />
        <div className="place-name">{place.name}</div>
        <p className="place-summary">{loc(place.summary)}</p>
      </div>
      <span className="chevron" aria-hidden="true">
        <Icon name="chevron" size={18} />
      </span>
    </a>
  );
}
