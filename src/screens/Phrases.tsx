import { phraseCategories, phrases } from '../content';
import { useI18n } from '../i18n';

export function Phrases() {
  const { t, lang } = useI18n();

  return (
    <>
      <h1 className="page-title">{t('phrases.title')}</h1>
      <p className="muted">{t('phrases.intro')}</p>
      <p className="muted small">{t('phrases.reading')}</p>

      {phraseCategories.map((cat) => {
        const items = phrases.filter((p) => p.category === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat} className="card">
            <h2>{t(`phrases.cat.${cat}`)}</h2>
            <ul className="phrase-list">
              {items.map((p) => (
                <li key={p.id}>
                  <div className="phrase-src">{lang === 'fr' ? p.fr : p.en}</div>
                  <div className="phrase-langs">
                    <div>
                      <span className="lang-tag">{t('phrases.mandinka')}</span>
                      <span className={p.mandinka ? 'phrase' : 'phrase muted'}>{p.mandinka ?? t('phrases.unknown')}</span>
                    </div>
                    <div>
                      <span className="lang-tag">{t('phrases.wolof')}</span>
                      <span className={p.wolof ? 'phrase' : 'phrase muted'}>{p.wolof ?? t('phrases.unknown')}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <p className="muted small">{t('phrases.note')}</p>
    </>
  );
}
