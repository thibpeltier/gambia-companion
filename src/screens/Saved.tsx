import { PlaceCard } from '../components/PlaceCard';
import { places } from '../content';
import { useI18n } from '../i18n';
import { useRatings } from '../ratings';
import { href } from '../router';
import { useSaved } from '../saved';

export function Saved() {
  const { t } = useI18n();
  const { ids } = useSaved();
  const { ratings } = useRatings();
  const saved = places.filter((p) => ids.includes(p.id));
  // Highest rated first; same rating keeps the content order.
  const rated = places.filter((p) => ratings[p.id]).sort((a, b) => ratings[b.id] - ratings[a.id]);

  return (
    <>
      <h1 className="page-title">{t('saved.title')}</h1>
      {saved.length === 0 && rated.length === 0 ? (
        <div className="empty">
          <p>{t('saved.empty')}</p>
          <a className="btn primary" href={href.explore()}>
            {t('saved.browse')}
          </a>
        </div>
      ) : (
        <>
          {saved.length > 0 ? (
            <div className="list">
              {saved.map((p) => (
                <PlaceCard key={p.id} place={p} />
              ))}
            </div>
          ) : (
            <p className="muted">{t('saved.empty')}</p>
          )}
          {rated.length > 0 && (
            <>
              <h2 className="section-title">{t('saved.rated')}</h2>
              <div className="list">
                {rated.map((p) => (
                  <PlaceCard key={p.id} place={p} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
