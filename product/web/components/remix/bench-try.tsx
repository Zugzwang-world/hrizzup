'use client';

import { applied, dress, type Look, type Move, type Page, type Tie } from '@hrizzup/remix';
import { type CSSProperties, useState } from 'react';
import { Screen } from '@/components/ui/screen.tsx';
import styles from './bench.module.css';
import { groundStyle, lookStyle } from './ground.ts';
import './hold.css';
import { fiveOf, pageDials, thingDials } from './hold.ts';
import { Letters, lettersOf } from './letters.tsx';
import { LookPicks } from './look-picks.tsx';

const LOOK: Look = {
  ground: { sort: 'paper', is: 'laid' },
  colours: ['#efe6d2', '#fbf6ea', '#2a211a', '#b8431f', '#2f6b62'],
  light: 'day',
  letters: { way: 'paint', set: 'street' },
  hand: 'annie',
  text: 'serif',
  tie: 'tape',
  dials: { night: 50, messy: 50, loud: 50, worn: 50 },
};
/** A drawn picture, so that no photograph of anybody's is needed here. */
const HILL = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><path fill="#9cc4cf" d="M0 0h320v240H0z"/><circle cx="236" cy="70" r="30" fill="#f3b33d"/><path fill="#5d8a5a" d="M0 170 90 96l70 60 60-34 100 70v48H0z"/><path fill="#2f5b4c" d="M0 204q90-46 170-12t150-4v52H0z"/></svg>',
)}`;
const thing = (id: string, is: string, fill: Page['things'][number]['fill']) => ({
  id,
  band: 'b_one',
  is,
  ver: 1,
  fill,
  look: {},
});
const START: Page = {
  v: 2,
  kind: 'business',
  name: 'Example & Daughter',
  line: 'Frames, glass and a little advice',
  facts: {},
  lists: [],
  look: LOOK,
  rooms: [],
  bands: [{ id: 'b_one', room: '', way: 'one' }],
  things: [thing('t_hill', 'own/picture', { says: 'The hill behind the shop' })],
  open: false,
};

/** The Look drawer on a small page of its own: every dial and every layer, tried before it is kept. */
export function Try() {
  const [page, setPage] = useState(START);
  const [tried, setTried] = useState<Move | null>(null);
  const [did, setDid] = useState<readonly string[]>([]);
  const { look, things, name, line } = tried ? applied(page, tried.ops) : page;
  const now = dress(look);
  const dials = pageDials(now);
  const [, paper] = fiveOf(now);
  return (
    <div className={styles.try}>
      <div
        className={`hz-sheet ${styles.one}`}
        data-dials={dials['data-dials']}
        style={
          {
            ...lookStyle(look),
            ...groundStyle(look.ground, now),
            ...dials.style,
            '--card': paper,
          } as CSSProperties
        }
      >
        <Letters {...lettersOf(look, now)} text={name} size="big" />
        <p className={styles.words}>{line}</p>
        <div className={styles.prints}>
          {(['t_hill', 't_more'] as const).map((id) => (
            <Print key={id} id={id} look={look} tie={things[0]?.tie} />
          ))}
        </div>
        <p className={styles.hand}>Back at four, or ring.</p>
      </div>
      <Screen className={styles.drawer ?? ''}>
        <LookPicks
          page={page}
          pictures={[{ id: 't_hill', url: HILL, says: 'The hill behind the shop' }]}
          step={(move) => {
            setTried(null);
            setPage((was) => applied(was, move.ops));
            setDid((was) => [...was, move.says]);
          }}
          show={setTried}
        />
        <p className={styles.steps}>
          Steps kept: <span data-testid="looks-steps">{did.length}</span>{' '}
          <span data-testid="looks-last">{did.at(-1)}</span>
        </p>
      </Screen>
    </div>
  );
}

function Print({ id, look, tie }: { id: string; look: Look; tie: Tie | undefined }) {
  const held = thingDials(
    { id, is: 'own/picture', ...(tie ? { tie } : {}) },
    look,
    dress(look),
    false,
  );
  return (
    <div className="hz-thing" {...held.data} style={held.style}>
      <div className="hz-picture">
        <span
          className={`hz-crop ${styles.crop}`}
          data-torn={held.torn ? '' : undefined}
          style={held.torn}
        >
          {/* biome-ignore lint/performance/noImgElement: a drawing written out above, nothing to fetch */}
          <img src={HILL} alt="" />
        </span>
      </div>
    </div>
  );
}
