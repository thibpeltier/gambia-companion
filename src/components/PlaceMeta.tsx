import type { Place } from '../content/schema';
import { useI18n } from '../i18n';

/** "Stay · Eco-lodge · Gunjur" / "Beaches · Kololi" / "Activities & trips · Sine-Saloum · Senegal" */
export function PlaceMeta({ place, as: Tag = 'div' }: { place: Place; as?: 'div' | 'p' }) {
  const { t } = useI18n();
  const parts = [
    t(`category.${place.category}`),
    place.stayType ? t(`stay.${place.stayType}`) : null,
    place.area,
    place.country === 'SN' ? t('country.SN') : null,
  ].filter(Boolean);
  return <Tag className="place-meta">{parts.join(' · ')}</Tag>;
}
