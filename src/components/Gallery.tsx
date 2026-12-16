import { useEffect, useState } from 'react';
import { mapsUrl, photoUrl } from '../content';
import type { Photo, Place } from '../content/schema';
import { useI18n } from '../i18n';

function useOnline() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

/** A credited photo. Hides itself if the image can't load (offline and not cached yet). */
export function CreditedPhoto({ photo, className }: { photo: Photo; className?: string }) {
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const credit = t('gallery.photoBy', { credit: photo.credit, license: photo.license });
  return (
    <figure className={className}>
      <img src={photoUrl(photo)} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
      <figcaption>
        {photo.source ? (
          <a href={photo.source} target="_blank" rel="noopener noreferrer">
            {credit}
          </a>
        ) : (
          credit
        )}
      </figcaption>
    </figure>
  );
}

const hashtag = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/[^A-Za-z0-9]/g, '')
    .toLowerCase();

/** Gallery under the description: extra photos, Instagram posts (tap to load), and links to see more. */
export function Gallery({ place }: { place: Place }) {
  const { t } = useI18n();
  const online = useOnline();
  const [showInstagram, setShowInstagram] = useState(false);

  const extraPhotos = place.photos.slice(1); // the first one is the page's main photo
  const posts = place.instagram?.posts ?? [];
  const account = place.instagram?.account;
  const maps = mapsUrl(place);
  const searchName = `${place.name.replace(/\(.*?\)/g, '').trim()} ${place.country === 'SN' ? 'Senegal' : 'Gambia'}`;

  const links = [
    account
      ? { href: `https://www.instagram.com/${account}/`, label: `@${account}` }
      : { href: `https://www.instagram.com/explore/tags/${hashtag(place.name)}/`, label: `#${hashtag(place.name)}` },
    maps ? { href: maps, label: t('gallery.googleMaps') } : null,
    { href: `https://www.tiktok.com/search?q=${encodeURIComponent(searchName)}`, label: t('gallery.tiktok') },
  ].filter((l): l is { href: string; label: string } => l !== null);

  return (
    <section className="gallery" aria-label={t('gallery.title')}>
      <h2>{t('gallery.title')}</h2>

      {extraPhotos.length > 0 && (
        <div className="gallery-strip">
          {extraPhotos.map((p) => (
            <CreditedPhoto key={p.src} photo={p} className="gallery-photo" />
          ))}
        </div>
      )}

      {posts.length > 0 &&
        (showInstagram && online ? (
          <div className="insta-posts">
            {posts.map((url) => (
              <iframe
                key={url}
                className="insta-embed"
                src={`${url.replace(/\/?$/, '/')}embed/`}
                title={t('gallery.instagramPost')}
                loading="lazy"
                allow="encrypted-media"
              />
            ))}
          </div>
        ) : (
          <div className="insta-cta">
            <button type="button" className="btn" disabled={!online} onClick={() => setShowInstagram(true)}>
              {t('gallery.instagramShow', { n: posts.length })}
            </button>
            <p className="muted small">{online ? t('gallery.instagramNote') : t('gallery.instagramOffline')}</p>
          </div>
        ))}

      <p className="muted small">{t('gallery.more')}</p>
      <div className="more-links">
        {links.map((l) => (
          <a key={l.href} className="chip" href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label} ↗
          </a>
        ))}
      </div>
    </section>
  );
}
