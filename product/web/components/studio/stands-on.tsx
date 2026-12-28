'use client';

import type { Band } from '@hrizzup/page';
import { says } from '@/content/words/studio.ts';
import { setBand } from './acts.ts';
import { useDesk } from './desk.ts';
import styles from './drawers.module.css';
import fieldStyles from './fields.module.css';

const FIVE = ['ground', 'paper', 'ink', 'accent', 'second'] as const;

/** Which of the page's five colours a part stands on: 0 to 4, or null when it is no colour (a photo, wood) or simply the page's own. */
export const standsOn = ({ ground }: Band): number | null => {
  const at = FIVE.indexOf(ground?.is as (typeof FIVE)[number]);
  return ground?.sort === 'plain' && at >= 0 ? at : null;
};

/** What one part of the page stands on: the same as the page, or one of its five colours. */
export function StandsOn({ band, label }: { band: Band; label: string }) {
  const { page, step } = useDesk();
  const now = standsOn(band);
  return (
    <fieldset className={fieldStyles.colours}>
      <legend>{label}</legend>
      <div>
        <button
          type="button"
          className={styles.same}
          aria-pressed={!band.ground}
          onClick={() => band.ground && step(setBand(band.id, 'ground', null))}
        >
          {says.band.same}
        </button>
        {FIVE.map((name, at) => (
          <button
            key={name}
            type="button"
            style={{ backgroundColor: page.look.colours[at] }}
            aria-label={says.look.five[at]}
            aria-pressed={now === at}
            onClick={() => step(setBand(band.id, 'ground', { sort: 'plain', is: name }))}
          />
        ))}
      </div>
    </fieldset>
  );
}
