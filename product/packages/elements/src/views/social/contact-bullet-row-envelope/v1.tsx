import type { record } from '../../../records/social/contact-bullet-row-envelope/v1.ts';
import { each, SlotLink, type ViewProps } from '../../../render/slot.tsx';

/**
 * `social/contact-bullet-row-envelope` version 1, transcribed from the kit's markup. Left out as the kit's demo
 * state: `aria-current`. The profile links are `profile_link`s (`rel="me"`); the email is a `mailto:` address
 * shown as text without the scheme, and the whole mail line, envelope included, is left out when it isn't set.
 * The lead is left out when empty, with the space before it. The heading's ID is
 * `ik-contact-bullet-row-envelope-h`, made unique by the instance.
 */
export function View({ slots, root, id }: ViewProps<typeof record>) {
  return (
    <section
      className="ik-contact-bullet-row-envelope"
      aria-labelledby={id('ik-contact-bullet-row-envelope-h')}
      {...root}
    >
      <h2
        className="ik-contact-bullet-row-envelope__title"
        id={id('ik-contact-bullet-row-envelope-h')}
      >
        {slots.title}
      </h2>
      <ul className="ik-contact-bullet-row-envelope__row">
        {each(slots.links, (link) => (
          <li>
            <SlotLink value={link.href} field={{ kind: 'profile_link' }}>
              {link.label}
            </SlotLink>
          </li>
        ))}
      </ul>
      {slots.email !== '' ? (
        <p className="ik-contact-bullet-row-envelope__mail">
          <svg
            className="ik-contact-bullet-row-envelope__icon"
            viewBox="0 0 48 40"
            width="48"
            height="40"
            aria-hidden="true"
            focusable="false"
          >
            <rect
              className="ik-contact-bullet-row-envelope__body"
              x="3"
              y="12"
              width="42"
              height="25"
              rx="2"
            />
            <path className="ik-contact-bullet-row-envelope__fold" d="M3 37 L19 24 M45 37 L29 24" />
            <path className="ik-contact-bullet-row-envelope__flap" d="M3 12 L24 28 L45 12 Z" />
            <rect
              className="ik-contact-bullet-row-envelope__letter"
              x="10"
              y="14"
              width="28"
              height="14"
            />
          </svg>
          {slots.mail_lead !== '' ? (
            <>
              {' '}
              <span className="ik-contact-bullet-row-envelope__lead">{slots.mail_lead}</span>
            </>
          ) : null}{' '}
          <SlotLink
            className="ik-contact-bullet-row-envelope__addr"
            value={slots.email}
            field={{ schemes: ['mailto'], max: 261 }}
          >
            {slots.email.replace(/^mailto:/, '')}
          </SlotLink>
        </p>
      ) : null}
    </section>
  );
}
