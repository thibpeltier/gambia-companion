import { PlaceCard } from '../components/PlaceCard';
import { places } from '../content';
import { useI18n } from '../i18n';
import { href } from '../router';
import { useSaved } from '../saved';

export function Saved() {
  const { t } = useI18n();
  const { ids } = useSaved();
  const saved = places.filter((p) => ids.includes(p.id));

  return (
    <>
      <h1 className="page-title">{t('saved.title')}</h1>
      {saved.length === 0 ? (
        <div className="empty">
          <p>{t('saved.empty')}</p>
          <a className="btn primary" href={href.explore()}>
            {t('saved.browse')}
          </a>
        </div>
      ) : (
        <div className="list">
          {saved.map((p) => (
            <PlaceCard key={p.id} place={p} />
          ))}
        </div>
      )}
    </>
  );
}
