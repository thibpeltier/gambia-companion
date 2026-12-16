import type { Status } from '../content/schema';
import { useI18n } from '../i18n';

/** "Not yet verified" for drafts, "Last checked <date>" for verified content. */
export function StatusBadge({ status, lastVerified }: { status: Status; lastVerified: string | null }) {
  const { t, lang } = useI18n();
  if (status === 'verified' && lastVerified) {
    const date = new Date(`${lastVerified}T12:00:00`).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return <span className="badge verified">{t('status.verified', { date })}</span>;
  }
  return <span className="badge draft">{t('status.draft')}</span>;
}
