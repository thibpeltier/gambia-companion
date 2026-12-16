import { useEffect, useState } from 'react';
import { LANGS, useI18n } from '../i18n';

declare const __BUILD_DATE__: string;

export function Settings() {
  const { t, lang, setLang } = useI18n();
  const [offlineReady, setOfflineReady] = useState(false);

  useEffect(() => {
    // The service worker controls the page once the app is cached for offline use.
    let cancelled = false;
    navigator.serviceWorker?.ready
      .then(() => {
        if (!cancelled) setOfflineReady(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <h1 className="page-title">{t('settings.title')}</h1>

      <section className="card">
        <h2>{t('settings.language')}</h2>
        <div className="segmented" role="radiogroup" aria-label={t('settings.language')}>
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              role="radio"
              aria-checked={lang === l.code}
              className={lang === l.code ? 'on' : undefined}
              onClick={() => setLang(l.code)}
            >
              {l.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>{t('settings.about')}</h2>
        <p>{t('settings.aboutText')}</p>
        <p className="muted small">{t('settings.version', { date: __BUILD_DATE__ })}</p>
        {offlineReady && <p className="badge verified">✓ {t('settings.offlineReady')}</p>}
      </section>
    </>
  );
}
