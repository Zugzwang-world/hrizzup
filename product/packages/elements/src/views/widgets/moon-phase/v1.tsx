import type { record } from '../../../records/widgets/moon-phase/v1.ts';
import type { ViewProps } from '../../../render/slot.tsx';

/**
 * `widgets/moon-phase` version 1, transcribed from the kit's markup. This is the server's markup, which the
 * behaviour (behaviours/widgets/moon-phase/v1.ts) fills in after hydration: the lit shape, the craters, the
 * phase's name and facts. Fixed in version 1: the labels "Moon phase" and "Moon", "Loading the sky…", "peek at
 * another night" and "tonight". The jokes never go into the markup: the renderer hands them to the behaviour.
 * The hemisphere is written back as the kit's own `data-ik-hemisphere`, which the behaviour reads.
 */
export function View({ slots, root }: ViewProps<typeof record>) {
  return (
    <section
      className="ik-moon-phase"
      data-ik-hemisphere={slots.hemisphere}
      aria-label="Moon phase"
      {...root}
    >
      <h2 className="ik-moon-phase__title">{slots.title}</h2>
      <svg className="ik-moon-phase__svg" viewBox="0 0 120 120" role="img" aria-label="Moon">
        <circle className="ik-moon-phase__halo" cx="60" cy="60" r="58" />
        <circle className="ik-moon-phase__dark" cx="60" cy="60" r="44" />
        <g className="ik-moon-phase__craters ik-moon-phase__craters--dim" />
        <path className="ik-moon-phase__lit" d="" />
        <g className="ik-moon-phase__craters ik-moon-phase__craters--lit" />
        <circle className="ik-moon-phase__rim" cx="60" cy="60" r="44" />
      </svg>
      <p className="ik-moon-phase__name">Loading the sky…</p>
      <p className="ik-moon-phase__facts" />
      <label className="ik-moon-phase__pick">
        peek at another night <input className="ik-moon-phase__date" type="date" />
      </label>{' '}
      <button type="button" className="ik-moon-phase__reset">
        tonight
      </button>
    </section>
  );
}
