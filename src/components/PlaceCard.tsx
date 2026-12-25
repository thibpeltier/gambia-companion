import { photoUrl, placeIcon } from '../content';
import type { Place } from '../content/schema';
import { useI18n } from '../i18n';
import { href } from '../router';
import { Icon } from './Icon';
import { PlaceMeta } from './PlaceMeta';
import { CardRating } from './StarRating';
import { Tags } from './Tags';

/** `compact`: name and meta only (Close by). `from`: the place this card is listed on. */
export function PlaceCard({ place, compact = false, from }: { place: Place; compact?: boolean; from?: string }) {
  const { loc } = useI18n();
  return (
    <a className={compact ? 'place-card compact' : 'place-card'} href={href.place(place.id, from)}>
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
        <div className="place-name">
          {place.name} <CardRating placeId={place.id} />
        </div>
        {!compact && <p className="place-summary">{loc(place.summary)}</p>}
        {!compact && <Tags place={place} />}
      </div>
      <span className="chevron" aria-hidden="true">
        <Icon name="chevron" size={18} />
      </span>
    </a>
  );
}
