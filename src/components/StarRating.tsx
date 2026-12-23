import { useI18n } from '../i18n';
import { MAX_STARS, useRatings } from '../ratings';
import { Icon } from './Icon';

/** Tap 1–5 stars to rate a place for yourself; tap the same star again to clear. */
export function StarRating({ placeId }: { placeId: string }) {
  const { t } = useI18n();
  const { ratingOf, setRating } = useRatings();
  const rating = ratingOf(placeId);
  const stars = Array.from({ length: MAX_STARS }, (_, i) => i + 1);

  return (
    <div className="rating">
      <div className="rating-row">
        <span id="rating-label" className="rating-label">
          {t('rating.label')}
        </span>
        <div className="stars" role="radiogroup" aria-labelledby="rating-label">
          {stars.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={t('rating.stars', { n })}
              className={n <= rating ? 'star on' : 'star'}
              onClick={() => setRating(placeId, n)}
            >
              <Icon name="star" size={28} filled={n <= rating} />
            </button>
          ))}
        </div>
      </div>
      {rating > 0 && <p className="muted small rating-note">{t('rating.note')}</p>}
    </div>
  );
}

/** Small "★ 4" shown on cards for places you've rated. */
export function CardRating({ placeId }: { placeId: string }) {
  const { t } = useI18n();
  const { ratingOf } = useRatings();
  const rating = ratingOf(placeId);
  if (!rating) return null;
  return (
    <span className="card-rating" aria-label={t('rating.yours', { n: rating })}>
      <Icon name="star" size={13} filled /> {rating}
    </span>
  );
}
