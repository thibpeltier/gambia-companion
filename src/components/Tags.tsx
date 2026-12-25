import { tagsOf } from '../content';
import type { Place } from '../content/schema';
import { useI18n } from '../i18n';
import { href } from '../router';

/** A place's tags. `linked`: each one opens Explore filtered by that tag (not inside cards, which are links). */
export function Tags({ place, linked = false }: { place: Place; linked?: boolean }) {
  const { t } = useI18n();
  const tags = tagsOf(place);
  if (tags.length === 0) return null;
  return (
    <div className="tags">
      {tags.map((g) => {
        const className = g === 'kids' ? 'tag kids' : 'tag';
        return linked ? (
          <a key={g} className={className} href={href.explore(undefined, g)}>
            {t(`tag.${g}`)}
          </a>
        ) : (
          <span key={g} className={className}>
            {t(`tag.${g}`)}
          </span>
        );
      })}
    </div>
  );
}
