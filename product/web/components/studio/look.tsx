'use client';

import type { Look as LookType } from '@hrizzup/page';
import { faceOf } from '@/components/remix/type.ts';
import { Pick } from '@/components/ui/pick.tsx';
import { says } from '@/content/words/studio.ts';
import { useDesk } from './desk.ts';
import fieldStyles from './fields.module.css';
import { useWriter } from './fields.tsx';
import styles from './look.module.css';

const TEXTS = Object.keys(says.look.texts) as LookType['text'][];

/** How the whole page looks: its five colours and its letters. Lane D's dials and grounds join here. */
export function Look() {
  const { page, step } = useDesk();
  const [ground, , words] = page.look.colours;
  return (
    <div className={fieldStyles.all}>
      <fieldset className={fieldStyles.colours}>
        <legend>{says.look.colours}</legend>
        <div className={styles.five}>
          {page.look.colours.map((colour, at) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: always the same five, in their order
            <Colour key={at} at={at} colour={colour} />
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

function Colour({ at, colour }: { at: number; colour: string }) {
  const { page } = useDesk();
  const { write, done } = useWriter('look/colours', 'Changed the page’s colours');
  return (
    <label className={styles.colour}>
      <span style={{ backgroundColor: colour }} />
      {says.look.five[at]}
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
