'use client';

import type { Band, Look as LookType } from '@hrizzup/page';
import { useEffect, useState } from 'react';
import { faceOf } from '@/components/remix/type.ts';
import { Pick } from '@/components/ui/pick.tsx';
import { says } from '@/content/words/studio.ts';
import { useDesk } from './desk.ts';
import fieldStyles from './fields.module.css';
import { useWriter } from './fields.tsx';
import styles from './look.module.css';
import { StandsOn, standsOn } from './stands-on.tsx';

const TEXTS = Object.keys(says.look.texts) as LookType['text'][];

/** The part that was chosen, or else the one that fills most of the screen above the drawer. */
function useSeen(): Band | undefined {
  const { page, chosen, sheet } = useDesk();
  const [seen, setSeen] = useState<string>();
  useEffect(() => {
    const half = window.innerHeight * 0.55;
    const high = (node: Element) => {
      const { top, bottom } = node.getBoundingClientRect();
      return Math.min(bottom, half) - Math.max(top, 0);
    };
    const [first] = [...(sheet()?.querySelectorAll<HTMLElement>('[data-band]') ?? [])]
      .map((node) => ({ id: node.dataset.band, high: high(node) }))
      .sort((a, b) => b.high - a.high);
    setSeen(first && first.high > 0 ? first.id : undefined);
  }, [sheet]);
  const at =
    chosen?.sort === 'band'
      ? chosen.id
      : (page.things.find((one) => one.id === chosen?.id)?.band ?? seen);
  return page.bands.find((one) => one.id === at);
}

/** How the whole page looks: its five colours and its letters. Lane D's dials and grounds join here. */
export function Look() {
  const { page, chosen, step } = useDesk();
  const [ground, , words] = page.look.colours;
  const seen = useSeen();
  // Whoever looks at a red part and wants another red finds here which of the five that is.
  const own = seen && standsOn(seen);
  return (
    <div className={fieldStyles.all}>
      {seen && (chosen || seen.ground) && <StandsOn band={seen} label={says.look.here} />}
      <fieldset className={fieldStyles.colours}>
        <legend>{says.look.colours}</legend>
        <div className={styles.five}>
          {page.look.colours.map((colour, at) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: always the same five, in their order
            <Colour key={at} at={at} colour={colour} here={own === at} />
          ))}
        </div>
      </fieldset>
      <Pick
        label={says.look.written}
        name="look-text"
        value={[page.look.text]}
        shape="small"
        items={TEXTS.map((id) => ({
          id,
          says: says.look.texts[id],
          picture: (
            <span
              className={styles.face}
              style={{ fontFamily: faceOf(id).family, backgroundColor: ground, color: words }}
            >
              Aa
            </span>
          ),
        }))}
        onChange={([to]) =>
          to &&
          step({ ops: [{ do: 'set', at: 'look/text', to }], says: 'Changed the page’s letters' })
        }
      />
    </div>
  );
}

function Colour({ at, colour, here }: { at: number; colour: string; here: boolean }) {
  const { page } = useDesk();
  const { write, done } = useWriter('look/colours', 'Changed the page’s colours');
  return (
    <label className={styles.colour}>
      <span style={{ backgroundColor: colour }} />
      <b>
        {says.look.five[at]}
        {here && <small>{says.look.used}</small>}
      </b>
      <input
        type="color"
        value={colour}
        onChange={(event) => {
          const all = [...page.look.colours];
          all[at] = event.target.value;
          write(all, 80);
        }}
        onBlur={done}
      />
    </label>
  );
}
