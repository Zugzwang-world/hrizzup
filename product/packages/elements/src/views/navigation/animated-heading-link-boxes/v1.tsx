import type { record } from '../../../records/navigation/animated-heading-link-boxes/v1.ts';
import { each, SlotLink, type ViewProps } from '../../../render/slot.tsx';

type Props = ViewProps<typeof record>;
type Box = Props['slots']['boxes'][number];

/** A box's colour, as the classes its section takes. */
const BOX: Record<Box['colour'], string> = {
  pages: 'ik-animated-heading-link-boxes__box ik-animated-heading-link-boxes__box--pages',
  shrines: 'ik-animated-heading-link-boxes__box ik-animated-heading-link-boxes__box--shrines',
  away: 'ik-animated-heading-link-boxes__box ik-animated-heading-link-boxes__box--away',
};

/** A link's little drawing, as the classes its `i` takes. */
const TINY: Record<Box['links'][number]['icon'], string> = {
  cherry: 'ik-animated-heading-link-boxes__tiny ik-animated-heading-link-boxes__tiny--cherry',
  cup: 'ik-animated-heading-link-boxes__tiny ik-animated-heading-link-boxes__tiny--cup',
  heart: 'ik-animated-heading-link-boxes__tiny ik-animated-heading-link-boxes__tiny--heart',
  star: 'ik-animated-heading-link-boxes__tiny ik-animated-heading-link-boxes__tiny--star',
  cloud: 'ik-animated-heading-link-boxes__tiny ik-animated-heading-link-boxes__tiny--cloud',
  bubble: 'ik-animated-heading-link-boxes__tiny ik-animated-heading-link-boxes__tiny--bubble',
  eye: 'ik-animated-heading-link-boxes__tiny ik-animated-heading-link-boxes__tiny--eye',
  sparkle: 'ik-animated-heading-link-boxes__tiny ik-animated-heading-link-boxes__tiny--sparkle',
};

/**
 * `navigation/animated-heading-link-boxes` version 1, transcribed from the kit's markup. Left out as the kit's
 * demo state: `aria-current`. Fixed in version 1: the label "Site menu".
 */
export function View({ slots, root }: Props) {
  return (
    <nav className="ik-animated-heading-link-boxes" aria-label="Site menu" {...root}>
      {each(slots.boxes, (box) => (
        <section className={BOX[box.colour]}>
          <h2 className="ik-animated-heading-link-boxes__h">{box.title}</h2>
          <ul className="ik-animated-heading-link-boxes__list">
            {each(box.links, (link) => (
              <li>
                <SlotLink className="ik-animated-heading-link-boxes__link" value={link.href}>
                  <i className={TINY[link.icon]} />
                  {link.label}
                </SlotLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
