'use client';

import { LETTER_SETS, LETTER_WAYS, SET_NAMES, WAY_NAMES } from '@hrizzup/letters';
import {
  dress,
  type Five,
  GROUND_NAMES,
  GROUNDS,
  HANDS,
  type HandName,
  isGround,
  type Json,
  LIGHTS,
  type Light,
  type Look,
  type Move,
  PAINTS,
  type Page,
  paint,
  roles,
  TEXT_FACES,
  type TextFace,
  TIES,
  type Tie,
  turnRound,
} from '@hrizzup/remix';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { Tabs } from '@/components/ui/tabs.tsx';
import { words } from '@/content/words/remix.ts';
import { type Acts, Dials } from './dials.tsx';
import { groundStyle } from './ground.ts';
import './hold.css';
import { fiveOf, thingDials } from './hold.ts';
import { Letters, lettersOf } from './letters.tsx';
import styles from './look.module.css';
import { coloursOfPicture } from './photo.ts';
import { faceOf, handOf } from './type.ts';

/** A picture on the page: its smallest print is enough here. */
export type Seen = {
  id: string;
  url: string;
  small?: string | undefined;
  says?: string | undefined;
};

type LookPicksProps = Acts & { page: Page; pictures: readonly Seen[] };

const set = (at: string, to: Json, says: string): Move => ({
  ops: [{ do: 'set', at, to }],
  says,
});
/** Whether a lettering can write it at all: they know the Latin alphabet. */
const isLatin = (text: string) =>
  /[\p{Script=Latin}\d]/u.test(text) &&
  /^[\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]+$/u.test(text);
const same = (a: readonly string[], b: readonly string[]) => a.join() === b.join();

/** How the whole page looks, a layer at a time. Every choice is shown as it would be on this very page. */
export function LookPicks(props: LookPicksProps) {
  return (
    <Tabs
      label={words.tabs.label}
      items={[
        { id: 'turn', says: words.tabs.turn, body: <Turn {...props} /> },
        { id: 'colours', says: words.tabs.colours, body: <Colours {...props} /> },
        { id: 'ground', says: words.tabs.ground, body: <Grounds {...props} /> },
        { id: 'titles', says: words.tabs.titles, body: <Titles {...props} /> },
        { id: 'words', says: words.tabs.words, body: <Type {...props} /> },
      ]}
    />
  );
}

function Turn(props: LookPicksProps) {
  const { page, step, show } = props;
  return (
    <div className={styles.all}>
      <Dials page={page} step={step} show={show} />
      <Pick
        label={words.light}
        name="look-light"
        value={[page.look.light]}
        items={(Object.keys(LIGHTS) as Light[]).map((id) => ({ id, says: LIGHTS[id].label }))}
        onChange={([to]) => to && step(set('look/light', to, words.did.light))}
      />
      <Held {...props} />
    </div>
  );
}

function Colours(props: LookPicksProps) {
  const { page, step, show } = props;
  const { colours } = page.look;
  return (
    <div className={styles.all}>
      <fieldset className={styles.five}>
        <legend>{words.colours.five}</legend>
        <div>
          {colours.map((colour, at) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: always the same five, in their order
            <One key={at} at={at} colour={colour} colours={colours} step={step} show={show} />
          ))}
        </div>
      </fieldset>
      <Button onClick={() => step(set('look/colours', [...turnRound(colours)], words.did.round))}>
        {words.colours.round}
      </Button>
      <FromPictures {...props} />
      <fieldset className={styles.strip}>
        <legend>{words.colours.paints}</legend>
        <ul>
          {PAINTS.map(({ id, label, five }) => (
            <li key={id}>
              <Take
                five={roles(five)}
                worn={same(roles(five), colours)}
                says={label}
                onTake={() => step(paint(page, five, { says: words.did.paint(label) }))}
              />
            </li>
          ))}
        </ul>
      </fieldset>
    </div>
  );
}

function One({
  at,
  colour,
  colours,
  step,
  show,
}: Acts & { at: number; colour: string; colours: Look['colours'] }) {
  const [own, setOwn] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const withOwn = (to: string) =>
    set(
      'look/colours',
      colours.map((one, i) => (i === at ? to : one)),
      words.did.colour,
    );
  const live = useRef({ own: null as string | null, keep: () => {} });
  live.current.keep = () => {
    const to = live.current.own;
    if (to === null) return;
    live.current.own = null;
    setOwn(null);
    show?.(null);
    if (to !== colour) step(withOwn(to));
  };
  // React's `onChange` runs at every shade somebody passes. The browser's own `change` comes once, when one is chosen; and a drawer
  // that is closed over an open palette keeps what was chosen in it.
  useEffect(() => {
    const field = input.current;
    const now = live.current;
    const chosen = () => now.keep();
    field?.addEventListener('change', chosen);
    return () => {
      field?.removeEventListener('change', chosen);
      now.keep();
    };
  }, []);
  return (
    <label>
      <span className={styles.swatch} style={{ backgroundColor: own ?? colour }} />
      <span>{words.colours.names[at]}</span>
      <input
        ref={input}
        type="color"
        value={own ?? colour}
        onChange={(event) => {
          live.current.own = event.target.value;
          setOwn(event.target.value);
          show?.(withOwn(event.target.value));
        }}
      />
    </label>
  );
}

function FromPictures({ page, pictures, step }: LookPicksProps) {
  const [found, setFound] = useState<Readonly<Record<string, Five>>>({});
  useEffect(() => {
    let there = true;
    for (const one of pictures) {
      const from = one.small ?? one.url;
      coloursOfPicture(from).then(
        (five) => there && five && setFound((all) => (all[from] ? all : { ...all, [from]: five })),
      );
    }
    return () => {
      there = false;
    };
  }, [pictures]);
  // a picture that can't be read is left out, and so is the question when none can
  const read = pictures.flatMap((one) => {
    const five = found[one.small ?? one.url];
    return five ? [{ one, five }] : [];
  });
  if (!read.length) return null;
  return (
    <fieldset className={styles.strip}>
      <legend>{words.colours.photo}</legend>
      <ul>
        {read.map(({ one, five }) => (
          <li key={one.id}>
            <Take
              five={roles(five)}
              worn={same(roles(five), page.look.colours)}
              picture={one.url}
              says={one.says ? words.colours.from(one.says) : words.colours.fromPicture}
              onTake={() => step(paint(page, five, { says: words.did.photo }))}
            />
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

function Take({
  five,
  worn,
  picture,
  says,
  onTake,
}: {
  five: readonly string[];
  worn: boolean;
  picture?: string;
  says: string;
  onTake: () => void;
}) {
  return (
    <button type="button" aria-pressed={worn} onClick={onTake}>
      {/* biome-ignore lint/performance/noImgElement: a small print of the person's own picture, already in the browser */}
      {picture ? <img src={picture} alt="" /> : null}
      <span className={styles.dots}>
        {five.map((colour, at) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: always five, in their order
          <span key={at} style={{ backgroundColor: colour }} />
        ))}
      </span>
      <span>{says}</span>
    </button>
  );
}

function Grounds({ page, step }: LookPicksProps) {
  const now = dress(page.look);
  const { ground } = page.look;
  return (
    <div className={styles.all}>
      <Pick
        label={words.ground.label}
        name="look-ground"
        shape="small"
        value={[ground.sort === 'plain' ? 'plain' : (ground.is ?? ground.sort)]}
        items={[
          {
            id: 'plain',
            says: words.ground.plain,
            picture: <span style={{ backgroundColor: now.ground }} />,
          },
          ...GROUND_NAMES.map((is) => ({
            id: is,
            says: GROUNDS[is].label,
            picture: <span style={groundStyle({ sort: GROUNDS[is].sort, is, scale: 0.6 }, now)} />,
          })),
        ]}
        onChange={([to]) => {
          if (!to) return;
          const next: Json = isGround(to) ? { sort: GROUNDS[to].sort, is: to } : { sort: 'plain' };
          step(set('look/ground', next, words.did.ground));
        }}
      />
    </div>
  );
}

function Titles({ page, step }: LookPicksProps) {
  const now = dress(page.look);
  const { letters } = page.look;
  const ground = { ...groundStyle(page.look.ground, now), color: now.ink };
  const face = faceOf(page.look.text);
  const can = isLatin(page.name);
  const drawn = (way: string, name: string) => (
    <span
      className={styles.sample}
      style={{ ...ground, '--page-text': face.family } as CSSProperties}
    >
      <Letters
        {...lettersOf({ letters: { ...letters, way, set: name } }, now)}
        as="span"
        size="normal"
        text={can ? page.name : words.titles.sample}
      />
    </span>
  );
  return (
    <div className={styles.all}>
      <Pick
        label={words.titles.way}
        name="look-way"
        shape="wide"
        value={[letters.way]}
        items={WAY_NAMES.map((way) => ({
          id: way,
          says: LETTER_WAYS[way].label,
          note: LETTER_WAYS[way].like,
          picture: drawn(way, letters.set),
        }))}
        onChange={([to]) => to && step(set('look/letters/way', to, words.did.way))}
      />
      {page.name && !can ? <p className={styles.note}>{words.titles.cant}</p> : null}
      {/* bulbs bend their own letters, and plain ones are the page's type */}
      {letters.way === 'bulbs' || letters.way === 'plain' ? null : (
        <Pick
          label={words.titles.set}
          name="look-set"
          shape="wide"
          value={[letters.set]}
          items={SET_NAMES.map((name) => ({
            id: name,
            says: LETTER_SETS[name].label,
            note: LETTER_SETS[name].like,
            picture: drawn(letters.way, name),
          }))}
          onChange={([to]) => to && step(set('look/letters/set', to, words.did.set))}
        />
      )}
    </div>
  );
}

function Type({ page, step }: LookPicksProps) {
  const now = dress(page.look);
  const ground = { ...groundStyle(page.look.ground, now), color: now.ink };
  return (
    <div className={styles.all}>
      <Pick
        label={words.type}
        name="look-text"
        shape="wide"
        value={[page.look.text]}
        items={(Object.keys(TEXT_FACES) as TextFace[]).map((id) => ({
          id,
          says: TEXT_FACES[id].label,
          note: TEXT_FACES[id].like,
          picture: (
            <span
              className={`${styles.sample} ${styles.words}`}
              style={{ ...ground, fontFamily: faceOf(id).family }}
            >
              {page.line || page.name}
            </span>
          ),
        }))}
        onChange={([to]) => to && step(set('look/text', to, words.did.type))}
      />
      <Pick
        label={words.hand}
        name="look-hand"
        shape="wide"
        value={[page.look.hand]}
        items={(Object.keys(HANDS) as HandName[]).map((id) => ({
          id,
          says: HANDS[id].label,
          note: HANDS[id].like,
          picture: (
            <span
              className={`${styles.sample} ${styles.words}`}
              style={{
                ...ground,
                fontFamily: handOf(id).family,
                fontSize: `${1.125 * handOf(id).size}rem`,
              }}
            >
              {words.handSays}
            </span>
          ),
        }))}
        onChange={([to]) => to && step(set('look/hand', to, words.did.hand))}
      />
    </div>
  );
}

function Held({ page, pictures, step }: LookPicksProps) {
  const now = dress(page.look);
  const ground = groundStyle(page.look.ground, now);
  const [first] = pictures;
  return (
    <Pick
      label={words.held}
      shape="small"
      name="look-tie"
      value={[page.look.tie]}
      items={(Object.keys(TIES) as Tie[]).map((tie) => {
        const held = thingDials({ id: `t_${tie}`, is: 'own/picture', tie }, page.look, now, false);
        return {
          id: tie,
          says: TIES[tie].label,
          picture: (
            <span
              className={styles.print}
              style={{ ...ground, '--card': fiveOf(now)[1] } as CSSProperties}
            >
              <span className="hz-thing hz-is-picture" {...held.data} style={held.style}>
                <span className="hz-picture">
                  <span className="hz-crop" data-shape="own">
                    {first ? (
                      // biome-ignore lint/performance/noImgElement: a small print of the person's own picture, already in the browser
                      <img src={first.url} alt="" />
                    ) : (
                      <span className={styles.none} style={{ backgroundColor: now.second }} />
                    )}
                  </span>
                </span>
              </span>
            </span>
          ),
        };
      })}
      onChange={([to]) => to && step(set('look/tie', to, words.did.held))}
    />
  );
}
