import { Flag } from '../components/Flag';
import { Icon } from '../components/Icon';
import { Markdown } from '../components/Markdown';
import { StatusBadge } from '../components/StatusBadge';
import { findGuide, guides, HISTORY_GUIDE } from '../content';
import { useI18n } from '../i18n';
import { href } from '../router';

export function Practical() {
  const { t, loc } = useI18n();
  return (
    <>
      <h1 className="page-title">{t('practical.title')}</h1>
      <p className="muted">{t('practical.intro')}</p>

      <div className="list">
        <a className="row" href={href.prices()}>
          <span className="row-icon" aria-hidden="true">
            🏷️
          </span>
          <span className="row-body">
            <strong>{t('prices.title')}</strong>
            <span className="muted small">{t('prices.intro')}</span>
          </span>
          <Icon name="chevron" size={18} />
        </a>
        {guides.filter((g) => g.id !== HISTORY_GUIDE).map((g) => (
          <a key={g.id} className="row" href={href.guide(g.id)}>
            <span className="row-icon" aria-hidden="true">
              {g.icon}
            </span>
            <span className="row-body">
              <strong>{loc(g.title)}</strong>
              <span className="muted small">{loc(g.summary)}</span>
            </span>
            <Icon name="chevron" size={18} />
          </a>
        ))}
      </div>
    </>
  );
}

export function GuideDetail({ id }: { id: string }) {
  const { t, loc } = useI18n();
  const guide = findGuide(id);
  if (!guide) return <p className="empty">{t('practical.notFound')}</p>;

  return (
    <article>
      <h1 className="page-title">
        {guide.id === HISTORY_GUIDE ? <Flag height={22} /> : <span aria-hidden="true">{guide.icon}</span>} {loc(guide.title)}
      </h1>
      <StatusBadge status={guide.status} lastVerified={guide.lastVerified} />
      <div className="card">
        <Markdown source={loc(guide.body)} />
      </div>
    </article>
  );
}
