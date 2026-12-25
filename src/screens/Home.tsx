import { Flag } from '../components/Flag';
import { PlaceCard } from '../components/PlaceCard';
import { Icon, type IconName } from '../components/Icon';
import { findGuide, HISTORY_GUIDE, places } from '../content';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/en';
import { href } from '../router';

const quickLinks: Array<{ key: MessageKey; icon: IconName; to: string }> = [
  { key: 'nav.explore', icon: 'compass', to: href.explore() },
  { key: 'home.eat', icon: 'cup', to: href.explore('food') },
  { key: 'category.stay', icon: 'bed', to: href.explore('stay') },
  { key: 'nav.practical', icon: 'book', to: href.practical() },
  { key: 'home.prices', icon: 'tag', to: href.prices() },
  { key: 'nav.phrases', icon: 'chat', to: href.phrases() },
];

export function Home() {
  const { t, loc } = useI18n();
  const first24 = findGuide('first-24-hours');
  const history = findGuide(HISTORY_GUIDE);
  const featured = places.filter((p) => p.featured);

  return (
    <>
      <section className="hero">
        <Flag height={32} />
        <p className="hero-kicker">The Gambia · Senegal</p>
        <h1>{t('app.tagline')}</h1>
      </section>

      <p className="notice">{t('home.preview')}</p>

      <h2 className="section-title">{t('home.quick')}</h2>
      <div className="quick-grid">
        {quickLinks.map((q) => (
          <a key={q.key} className="quick" href={q.to}>
            <Icon name={q.icon} size={26} />
            <span>{t(q.key)}</span>
          </a>
        ))}
      </div>

      {first24 && (
        <a className="card guide-teaser" href={href.guide(first24.id)}>
          <h2>
            <span aria-hidden="true">{first24.icon}</span> {loc(first24.title)}
          </h2>
          <p className="muted">{loc(first24.summary)}</p>
          <span className="link-more">{t('home.read')} →</span>
        </a>
      )}

      {history && (
        <>
          <h2 className="section-title">{t('home.history')}</h2>
          <a className="card guide-teaser" href={href.guide(history.id)}>
            <h3>
              <Flag height={16} /> {loc(history.title)}
            </h3>
            <p className="muted">{loc(history.summary)}</p>
            <span className="link-more">{t('home.read')} →</span>
          </a>
        </>
      )}

      <h2 className="section-title">{t('home.featured')}</h2>
      <div className="list">
        {featured.map((p) => (
          <PlaceCard key={p.id} place={p} />
        ))}
      </div>
      <a className="link-more" href={href.explore()}>
        {t('home.seeAll')} →
      </a>
    </>
  );
}
