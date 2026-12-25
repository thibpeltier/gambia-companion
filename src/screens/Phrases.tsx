import { phraseCategories, phrases } from '../content';
import { useI18n } from '../i18n';

/** The phrase, then any alternatives (" / " in the content) on their own lines: sources don't always agree. */
function Said({ text }: { text: string | null }) {
  const { t } = useI18n();
  if (!text) return <span className="phrase muted">{t('phrases.unknown')}</span>;
  const [main, ...others] = text.split(' / ');
  return (
    <>
      <span className="phrase">{main}</span>
      {others.map((o) => (
        <span key={o} className="phrase-alt">
          {t('phrases.or')} <strong>{o}</strong>
        </span>
      ))}
    </>
  );
}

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
                      <Said text={p.mandinka} />
                    </div>
                    <div>
                      <span className="lang-tag">{t('phrases.wolof')}</span>
                      <Said text={p.wolof} />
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
