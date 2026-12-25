import type { ReactNode } from 'react';
import { findPlace, HISTORY_GUIDE } from '../content';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n/en';
import { href, type Route } from '../router';
import { Icon, type IconName } from './Icon';

const tabs: Array<{ key: MessageKey; icon: IconName; to: string; match: Route['name'][] }> = [
  { key: 'nav.home', icon: 'home', to: href.home(), match: ['home'] },
  { key: 'nav.explore', icon: 'compass', to: href.explore(), match: ['explore', 'place'] },
  { key: 'nav.practical', icon: 'book', to: href.practical(), match: ['practical', 'guide', 'prices'] },
  { key: 'nav.phrases', icon: 'chat', to: href.phrases(), match: ['phrases'] },
  { key: 'nav.saved', icon: 'heart', to: href.saved(), match: ['saved'] },
];

/** Detail screens get a back link to their parent (not history.back, which could leave the app). */
function parentOf(route: Route): string | null {
  switch (route.name) {
    case 'place':
      // Opened from another place's "Close by": back to that place.
      if (route.from && findPlace(route.from)) return href.place(route.from);
      // Otherwise back to the list this place belongs to (e.g. Stay), not the unfiltered one.
      return href.explore(findPlace(route.id)?.category);
    case 'guide':
      return route.id === HISTORY_GUIDE ? href.home() : href.practical();
    case 'prices':
      return href.practical();
    case 'settings':
      return href.home();
    default:
      return null;
  }
}

export function Layout({ route, children }: { route: Route; children: ReactNode }) {
  const { t } = useI18n();
  const backTo = parentOf(route);

  return (
    <div className="app">
      <header className="topbar">
        {backTo ? (
          <a className="icon-btn" href={backTo} aria-label={t('nav.back')}>
            <Icon name="back" />
          </a>
        ) : (
          <a className="brand" href={href.home()}>
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={28} height={28} />
            <span>{t('app.name')}</span>
          </a>
        )}
        <a className="icon-btn" href={href.settings()} aria-label={t('nav.settings')}>
          <Icon name="gear" />
        </a>
      </header>

      <main className="content">{children}</main>

      <nav className="tabbar" aria-label="Main">
        {tabs.map((tab) => {
          // The history page belongs to Home, not Practical.
          const name = route.name === 'guide' && route.id === HISTORY_GUIDE ? 'home' : route.name;
          const active = tab.match.includes(name);
          return (
            <a key={tab.key} href={tab.to} className={active ? 'tab active' : 'tab'} aria-current={active ? 'page' : undefined}>
              <Icon name={tab.icon} filled={active && tab.icon === 'heart'} />
              <span>{t(tab.key)}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
