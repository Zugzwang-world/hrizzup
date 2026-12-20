import type { record } from '../../../records/navigation/sidebar-link-boxes/v1.ts';
import { each, SlotLink, type ViewProps } from '../../../render/slot.tsx';

type Props = ViewProps<typeof record>;

/** A box's colour, as the classes it takes: the first colour is the kit's plain box. */
const BOX: Record<Props['slots']['boxes'][number]['colour'], string> = {
  pink: 'ik-sidebar-link-boxes__box',
  mint: 'ik-sidebar-link-boxes__box ik-sidebar-link-boxes__box--mint',
  sun: 'ik-sidebar-link-boxes__box ik-sidebar-link-boxes__box--sun',
};

/**
 * `navigation/sidebar-link-boxes` version 1, transcribed from the kit's markup. Left out as the kit's demo
 * state: `aria-current`. Fixed in version 1: the sidebar's label "Site links". Each box's heading ID is
 * `ik-slb-h<n>`, made unique by the instance.
 */
export function View({ slots, root, id }: Props) {
  return (
    <aside className="ik-sidebar-link-boxes" aria-label="Site links" {...root}>
      {each(slots.boxes, (box, index) => (
        <nav className={BOX[box.colour]} aria-labelledby={id(`ik-slb-h${index + 1}`)}>
          <h2 className="ik-sidebar-link-boxes__title" id={id(`ik-slb-h${index + 1}`)}>
            {box.title}
          </h2>
          <ul className="ik-sidebar-link-boxes__list">
            {each(box.links, (link) => (
              <li>
                <SlotLink value={link.href}>{link.label}</SlotLink>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </aside>
  );
}
