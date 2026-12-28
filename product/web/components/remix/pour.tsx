'use client';

import { type FileFacts, isFrom, type Page } from '@hrizzup/page';
import { applied, dress, four, isGround, mix, nameOfThing, takers, wants } from '@hrizzup/remix';
import { useEffect, useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Failed } from '@/components/ui/states.tsx';
import { words } from '@/content/words/remix.ts';
import { AsItWas } from './as-it-was.tsx';
import { type Bit, bitsOf } from './bits.ts';
import type { Acts } from './dials.tsx';
import { groundStyle } from './ground.ts';
import './lit.css';
import { useLit, useTapped } from './lit.ts';
import { useOneOf } from './one-of.ts';
import pictures from './pictures.module.css';
import { type Drawing, type Drawn, Pictures } from './pictures.tsx';
import styles from './pour.module.css';
import { shelf, withCards, withRecords } from './shelf.ts';
import { useDrag } from './use-drag.ts';
import { useStay } from './use-stay.ts';
import { useRecords, Ways, wayOf } from './ways.tsx';

/** So many places to put it are named here; all of them light up on the page. */
const PLACES = 5;

type PourProps = Acts &
  Drawing & {
    page: Page;
    /** What is chosen on the page while something is held: that is where it goes. */
    on?: string | undefined;
  };

/**
 * One thing poured into another. Somebody takes a list, their name, a picture, a sound, a ground or a set of colours in their
 * hand; everything on the page that can take it lights up; they tap it there, or carry it over with a mouse. What could come of
 * it is shown before anything is kept.
 */
export function Pour({ page, on, step, show, ...drawing }: PourProps) {
  const title = useId();
  const { files } = drawing;
  const groups = useMemo(() => bitsOf(page, files), [page, files]);
  const [hand, setHand] = useState<string | null>(null);
  const [place, setPlace] = useState<{ id: string; dropped: boolean } | null>(null);
  // what somebody took off the page meanwhile is neither in their hand nor a place to put it
  const held = groups.flatMap((one) => one.all).find((one) => one.what === hand) ?? null;
  const to = place?.id ?? null;
  // nor does it go there by itself when it is brought back
  if (hand !== null && !held) setHand(null);
  if (place && (!held || (to !== 'page' && !page.things.some((one) => one.id === to))))
    setPlace(null);
  // whatever is chosen on the page while something is held is where it goes, by a tap or by keys
  const [chosen, setChosen] = useState(on);
  if (on !== chosen) {
    setChosen(on);
    if (held && on) setPlace({ id: on, dropped: false });
  }
  useTapped(held !== null, (id) => setPlace({ id, dropped: false }));
  const stay = useStay();
  const ready = useRecords(page);
  const takes = useMemo(
    () => (held && ready ? takers(page, shelf, held.what, { files }).things : null),
    [held, ready, page, files],
  );
  useLit(to ? null : takes);
  const places = page.things.filter((one) => takes?.includes(one.id));
  const [every, setEvery] = useState(false);
  const take = (bit: Bit | null) => {
    setHand(bit?.what ?? null);
    setPlace(null);
    setEvery(false);
    show?.(null);
  };
  const firstWay = (bit: Bit, id: string) =>
    mix(page, shelf, bit.what, id, { files, seed: wayOf(bit.what, id) })[0];
  const drag = useDrag({
    start: take,
    // a look at the first way while it hangs over something
    over: (bit, id) => show?.((id && firstWay(bit, id)) || null),
    // letting go keeps that same way: `Ways` puts it on the page
    drop: (bit, id) => {
      show?.(null);
      if (!id || !firstWay(bit, id)) return false;
      setPlace({ id, dropped: true });
      return true;
    },
  });

  if (!held) {
    return (
      <section className={pictures.all} aria-labelledby={title} {...stay}>
        <h3 id={title} tabIndex={-1}>
          {words.pour.title}
        </h3>
        <p>{words.pour.says}</p>
        {groups.map(({ id, all }) => (
          <fieldset key={id} className={styles.group}>
            <legend>{words.pour.groups[id]}</legend>
            <ul
              className={styles.bits}
              data-small={id === 'grounds' || id === 'paints' || id === 'files' || undefined}
            >
              {all.map((bit) => (
                <li key={bit.what}>
                  <button
                    type="button"
                    className={styles.bit}
                    onClick={() => take(bit)}
                    {...drag(bit)}
                  >
                    <Face bit={bit} page={page} />
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>
        ))}
      </section>
    );
  }
  return (
    <section className={pictures.all} aria-labelledby={title} {...stay}>
      <h3 id={title} tabIndex={-1}>
        {words.pour.held}
      </h3>
      <div className={styles.held}>
        <Face bit={held} page={page} />
        <span className={pictures.foot}>
          {to ? (
            <Button kind="quiet" onClick={() => setPlace(null)}>
              {words.pour.other}
            </Button>
          ) : null}
          <Button kind="quiet" onClick={() => take(null)}>
            {words.pour.down}
          </Button>
        </span>
      </div>
      {to ? (
        <Ways
          key={`${held.what} ${to}`}
          page={page}
          what={held.what}
          to={to}
          dropped={place?.dropped === true}
          step={step}
          {...drawing}
        />
      ) : (
        <>
          <p>{words.pour.where}</p>
          <ul className={styles.takers}>
            <li>
              <Button onClick={() => setPlace({ id: 'page', dropped: false })}>
                {words.pour.whole}
              </Button>
            </li>
            {places.slice(0, every ? undefined : PLACES).map((one) => (
              <li key={one.id}>
                <Button onClick={() => setPlace({ id: one.id, dropped: false })}>
                  {called(page, one)}
                </Button>
              </li>
            ))}
            {places.length > PLACES && !every ? (
              <li>
                <Button kind="quiet" onClick={() => setEvery(true)}>
                  {words.pour.more}
                </Button>
              </li>
            ) : null}
          </ul>
          <Fresh key={held.what} what={held.what} page={page} step={step} {...drawing} />
        </>
      )}
    </section>
  );
}

/** A thing by its name, and by its first words where there are several of a kind. */
function called(page: Page, thing: Page['things'][number]): string {
  const name = nameOfThing(thing, shelf);
  const { text, says, title, items } = (thing.fill ?? {}) as Record<string, unknown>;
  const from = isFrom(items) ? page.lists.find((one) => `lists/${one.id}` === items.$from) : null;
  const first = [title, from?.name, text, says].find(
    (one): one is string => typeof one === 'string' && !!one,
  );
  const many = page.things.filter((one) => one.is === thing.is).length > 1;
  const all =
    first && many ? `${name}: ${first.slice(0, 24).trim()}${first.length > 24 ? '…' : ''}` : name;
  return all.charAt(0).toUpperCase() + all.slice(1);
}

/** What is held, as something new on the page: four varied things it could be. */
function Fresh({
  what,
  page,
  step,
  ...drawing
}: Omit<PourProps, 'on' | 'show'> & { what: string }) {
  const { files } = drawing;
  const { base, kept, put } = useOneOf(page, step);
  const [found, setFound] = useState<{ base: Page; all: readonly Drawn[] | null } | null>(null);
  const [turn, setTurn] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `turn` asks once more
  useEffect(() => {
    let left = false;
    void fresh(base, what, files)
      .catch(() => null)
      .then((all) => !left && setFound({ base, all }));
    return () => {
      left = true;
    };
  }, [base, what, files, turn]);
  // what was thought of for another page is never on offer
  const all = found?.base === base ? found.all : undefined;
  if (all?.length === 0) return null;
  return (
    <div className={pictures.all} data-one-of>
      <h3>{words.pour.fresh}</h3>
      {all === null ? (
        <Failed
          happened={words.four.failed}
          safe={words.four.safe}
          act={{ says: words.four.retry, do: () => setTurn(turn + 1) }}
        />
      ) : (
        <Pictures
          all={all ?? [undefined, undefined, undefined, undefined]}
          kept={kept}
          put={(one) => put(one.id, one.page, one.says)}
          {...drawing}
        />
      )}
      <div className={pictures.foot}>
        <AsItWas base={base} kept={kept} put={put} />
      </div>
    </div>
  );
}

async function fresh(base: Page, what: string, files: Drawing['files']): Promise<Drawn[]> {
  const [plain] = mix(base, shelf, what, 'page', { files, seed: wayOf(what, 'page') });
  const { on } = plain ?? {};
  if (!plain || !on) return [];
  const with_ = applied(base, plain.ops);
  await withCards();
  await withRecords(wants(with_, shelf, on, { files }).slice(0, 14));
  return four(with_, shelf, on, { files }).map((one) => ({
    id: one.id,
    label: one.label,
    says: plain.says,
    note: one.unread && words.unread,
    page: applied(with_, one.ops),
    about: one.on ?? on,
  }));
}

/** What somebody holds, small enough to hold it. */
function Face({ bit, page }: { bit: Bit; page: Page }) {
  const ground = bit.what.startsWith('ground/') ? bit.what.slice(7) : undefined;
  return (
    <span className={styles.face}>
      {bit.picture && bit.picture.sort !== 'sound' ? (
        <Print file={bit.picture} />
      ) : bit.five ? (
        <span className={styles.five}>
          {bit.five.map((colour, at) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: two of the five may be the same colour
            <i key={at} style={{ backgroundColor: colour }} />
          ))}
        </span>
      ) : ground && isGround(ground) ? (
        <span
          className={styles.swatch}
          style={groundStyle({ sort: 'paper', is: ground, scale: 0.6 }, dress(page.look))}
        />
      ) : null}
      <span className={styles.says}>
        <b>{bit.label}</b>
        {bit.says ? <small dir="auto">{bit.says}</small> : null}
      </span>
    </span>
  );
}

function Print({ file }: { file: FileFacts }) {
  return (
    // biome-ignore lint/performance/noImgElement: our own server makes the sizes
    <img
      className={styles.print}
      data-cut={file.sort !== 'picture' || undefined}
      src={file.sizes?.[0]?.[1] ?? file.url}
      alt=""
      loading="lazy"
      draggable={false}
    />
  );
}
