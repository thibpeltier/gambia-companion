import { StatusBadge } from '../components/StatusBadge';
import { priceCategories, prices } from '../content';
import type { Price } from '../content/schema';
import { useI18n } from '../i18n';

export function Prices() {
  const { t, loc, lang } = useI18n();
  const nf = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB');

  const range = (p: Price) => {
    if (p.min === null && p.max === null) return null;
    const lo = p.min ?? p.max!;
    const hi = p.max ?? p.min!;
    return lo === hi ? `${nf.format(lo)} ${p.currency}` : `${nf.format(lo)}–${nf.format(hi)} ${p.currency}`;
  };

  return (
    <>
      <h1 className="page-title">{t('prices.title')}</h1>
      <p className="muted">{t('prices.intro')}</p>

      {priceCategories.map((cat) => {
        const items = prices.filter((p) => p.category === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat} className="card">
            <h2>{t(`prices.cat.${cat}`)}</h2>
            <ul className="price-list">
              {items.map((p) => {
                const value = range(p);
                return (
                  <li key={p.id}>
                    <div>
                      <div>{loc(p.item)}</div>
                      {p.note && <div className="muted small">{loc(p.note)}</div>}
                      {p.status === 'verified' && <StatusBadge status={p.status} lastVerified={p.lastVerified} />}
                    </div>
                    <div className={value ? 'price' : 'price muted'}>{value ?? t('prices.tbc')}</div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
