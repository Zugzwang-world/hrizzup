import type { record } from '../../../records/content/about-me-card/v1.ts';
import { each, SlotLink, SlotText, type ViewProps } from '../../../render/slot.tsx';

/**
 * `content/about-me-card` version 1, transcribed from the kit's markup (kit/content/about-me-card/v1/index.html).
 * Left out as the kit's demo state: nothing here. Fixed in version 1: the avatar's drawing, the bar's dots, the
 * chips' label "Interests". Optional parts are left out when empty, with any space before them.
 */
export function View({ slots, root }: ViewProps<typeof record>) {
  return (
    <article className="ik-about-me-card" {...root}>
      <header className="ik-about-me-card__bar">
        <span className="ik-about-me-card__bar-title">{slots.title}</span>{' '}
        <span className="ik-about-me-card__bar-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </header>
      <div className="ik-about-me-card__body">
        <figure className="ik-about-me-card__photo">
          <svg
            className="ik-about-me-card__avatar"
            viewBox="0 0 120 140"
            role="img"
            aria-label={slots.avatar_label}
          >
            <rect width="120" height="140" fill="#ffd6ec" />
            <circle cx="26" cy="24" r="12" fill="#fff6a8" />
            <path d="M0 140 L0 116 Q60 90 120 116 L120 140Z" fill="#6a4cc9" />
            <rect x="50" y="86" width="20" height="22" fill="#f4c7a1" />
            <ellipse cx="60" cy="62" rx="30" ry="34" fill="#f9d5b3" />
            <path d="M28 64 Q24 20 60 22 Q98 20 92 64 Q86 40 62 40 Q38 40 28 64Z" fill="#1f9d6b" />
            <rect x="26" y="52" width="10" height="38" rx="5" fill="#1f9d6b" />
            <rect x="84" y="52" width="10" height="38" rx="5" fill="#1f9d6b" />
            <circle cx="48" cy="64" r="9" fill="#fff" stroke="#3b2a5c" strokeWidth="2.5" />
            <circle cx="72" cy="64" r="9" fill="#fff" stroke="#3b2a5c" strokeWidth="2.5" />
            <path d="M57 64 H63" stroke="#3b2a5c" strokeWidth="2.5" />
            <circle cx="48" cy="65" r="3" fill="#3b2a5c" />
            <circle cx="72" cy="65" r="3" fill="#3b2a5c" />
            <path
              d="M50 82 Q60 90 70 82"
              stroke="#b3365e"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="40" cy="78" r="4" fill="#ff9fb8" opacity=".7" />
            <circle cx="80" cy="78" r="4" fill="#ff9fb8" opacity=".7" />
          </svg>
          {slots.caption !== '' ? (
            <figcaption className="ik-about-me-card__caption">{slots.caption}</figcaption>
          ) : null}
        </figure>
        <div className="ik-about-me-card__info">
          <h2 className="ik-about-me-card__name">
            {slots.name}
            {slots.pronouns !== '' ? (
              <>
                {' '}
                <span className="ik-about-me-card__tag">{slots.pronouns}</span>
              </>
            ) : null}
          </h2>
          {slots.tagline !== '' ? (
            <p className="ik-about-me-card__tagline">{slots.tagline}</p>
          ) : null}
          {slots.facts.length > 0 ? (
            <dl className="ik-about-me-card__facts">
              {each(slots.facts, (fact) => (
                <div>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {slots.blurb !== '' ? (
            <p className="ik-about-me-card__blurb">
              <SlotText value={slots.blurb} />
            </p>
          ) : null}
          {slots.interests.length > 0 ? (
            <ul className="ik-about-me-card__chips" aria-label="Interests">
              {each(slots.interests, (interest) => (
                <li>{interest}</li>
              ))}
            </ul>
          ) : null}
          {slots.links.length > 0 ? (
            <p className="ik-about-me-card__links">
              {each(slots.links, (link, index) => (
                <>
                  {index > 0 ? ' ' : null}
                  <SlotLink value={link.href}>{link.label}</SlotLink>
                </>
              ))}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
