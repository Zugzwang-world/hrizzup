import type { record } from '../../../records/navigation/named-rooms-link-hub/v1.ts';
import { each, SlotLink, type ViewProps } from '../../../render/slot.tsx';

type Props = ViewProps<typeof record>;

/** A room's colour, as the classes its section takes. */
const ROOM: Record<Props['slots']['rooms'][number]['colour'], string> = {
  attic: 'ik-named-rooms-link-hub__room ik-named-rooms-link-hub__room--attic',
  cellar: 'ik-named-rooms-link-hub__room ik-named-rooms-link-hub__room--cellar',
  porch: 'ik-named-rooms-link-hub__room ik-named-rooms-link-hub__room--porch',
  closet: 'ik-named-rooms-link-hub__room ik-named-rooms-link-hub__room--closet',
  barn: 'ik-named-rooms-link-hub__room ik-named-rooms-link-hub__room--barn',
  shed: 'ik-named-rooms-link-hub__room ik-named-rooms-link-hub__room--shed',
};

/**
 * `navigation/named-rooms-link-hub` version 1, transcribed from the kit's markup. Left out as the kit's demo
 * state: `aria-current`. Fixed in version 1: the label "Site rooms" and the door's emoji. Each room's heading ID
 * is `ik-nrlh-room-<n>`, made unique by the instance. The lede and every icon are left out when empty, with the
 * space after an icon.
 */
export function View({ slots, root, id }: Props) {
  return (
    <nav className="ik-named-rooms-link-hub" aria-label="Site rooms" {...root}>
      <header className="ik-named-rooms-link-hub__roof">
        <h2 className="ik-named-rooms-link-hub__title">{slots.title}</h2>
        {slots.lede !== '' ? <p className="ik-named-rooms-link-hub__lede">{slots.lede}</p> : null}
      </header>
      <div className="ik-named-rooms-link-hub__house">
        {each(slots.rooms, (room, index) => (
          <section className={ROOM[room.colour]} aria-labelledby={id(`ik-nrlh-room-${index + 1}`)}>
            <h3 id={id(`ik-nrlh-room-${index + 1}`)} className="ik-named-rooms-link-hub__room-name">
              {room.icon !== '' ? (
                <>
                  <span aria-hidden="true">{room.icon}</span>{' '}
                </>
              ) : null}
              {room.name}
            </h3>
            <ul className="ik-named-rooms-link-hub__links">
              {each(room.links, (link) => (
                <li>
                  <SlotLink value={link.href}>
                    {link.icon !== '' ? <span aria-hidden="true">{link.icon}</span> : null}
                    {link.label}
                  </SlotLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <footer className="ik-named-rooms-link-hub__door">
        <span aria-hidden="true">🚪</span>{' '}
        <SlotLink value={slots.door_href}>{slots.door_label}</SlotLink>
      </footer>
    </nav>
  );
}
