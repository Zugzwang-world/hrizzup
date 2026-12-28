'use client';

import { type Band, type Json, type Thing, thingsOf } from '@hrizzup/page';
import { embedAt } from '@hrizzup/shelf';
import { lazy, useEffect, useRef, useState } from 'react';
import { ways } from '@/components/sheet/ways.ts';
import { Pick } from '@/components/ui/pick.tsx';
import { Empty, Wait } from '@/components/ui/states.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { says } from '@/content/words/studio.ts';
import { fieldWords } from '@/content/words/studio-fields.ts';
import { copyBand, lie, setBand, span, takeBandOff } from './acts.ts';
import { type Desk, DeskContext, useDesk } from './desk.ts';
import styles from './drawers.module.css';
import { FactsEdit } from './facts-edit.tsx';
import fieldStyles from './fields.module.css';
import { FieldEdit, ItsFolder, ThingFields } from './fields.tsx';
import { fetchFirst, grounded, isStillThere } from './first-words.ts';
import { fetchKnown } from './known.ts';
import { patient } from './patient.ts';
import { Quietly } from './quietly.tsx';
import { type Fields, type Rec, recordOf } from './records.ts';
import { StandsOn } from './stands-on.tsx';
import { useWide } from './use-wide.ts';
import { WayPicture } from './way-picture.tsx';

const OwnLook = lazy(() =>
  patient(() => import('./own-look.tsx')).then((one) => ({ default: one.OwnLook })),
);

/** Everything a thing holds, to write and to pick. `field` is what was tapped: a place in the thing, as its element says it. */
export function ChangeThing({ thing, field }: { thing: Thing; field: string | undefined }) {
  const desk = useDesk();
  const { page, step } = desk;
  const record = useRecord(thing);
  const first = useFirst(record);
  const all = useRef<HTMLDivElement>(null);
  useTapped(all, field, first !== undefined);
  if (record === undefined || first === undefined) return <Wait says={says.wait} />;
  if (record === null) return <Empty title={fieldWords.fields.notHere} />;
  const band = page.bands.find((one) => one.id === thing.band);
  const [looked, pieces] = looksOf(record.look);
  const looks = Object.keys(looked).length > 0;
  const beside = band && ways[band.way].beside;
  const columns = band ? ways[band.way].columns(thingsOf(page, band.id).length, band.wide) : 1;
  // The first word somebody writes over an example takes what stands beside it along.
  const own: Desk = {
    ...desk,
    step: ({ ops, says: line }, how) =>
      step({ ops: grounded(desk.draft.page, thing, first, ops), says: line }, how),
  };
  return (
    <div className={fieldStyles.all} ref={all}>
      {isStillThere(first, thing.fill as Json) && (
        <p className={fieldStyles.examples}>{fieldWords.fields.examples}</p>
      )}
      <DeskContext value={own}>
        <ItsFolder value={record.front ? embedAt(record.key, record.version, '') : null}>
          <ThingFields thing={thing} side="fill" fields={record.fill} shows={first} open={field} />
        </ItsFolder>
      </DeskContext>
      {thing.is === 'own/facts' && <FactsEdit />}
      {(looks || beside) && <h3>{fieldWords.fields.looks}</h3>}
      {looks && <ThingFields thing={thing} side="look" fields={looked} open={field} />}
      {beside && columns > 1 && (
        <Pick
          label={says.width}
          name={`${thing.id}-span`}
          items={Array.from({ length: columns }, (_, at) => ({
            id: String(at + 1),
            says: says.spans(at + 1, columns),
          }))}
          value={[String(Math.min(thing.span ?? 1, columns))]}
          onChange={([to]) =>
            step(span(page, thing.id, to === '1' ? null : (Number(to) as 2 | 3 | 4)), {
              glide: true,
            })
          }
        />
      )}
      {Object.keys(pieces).length > 0 && (
        <details className={fieldStyles.pieces}>
          <summary>{fieldWords.fields.pieces}</summary>
          <ThingFields thing={thing} side="look" fields={pieces} open={field} />
        </details>
      )}
      <Quietly>
        <OwnLook thing={thing} />
      </Quietly>
    </div>
  );
}

type First = Awaited<ReturnType<typeof fetchFirst>>;

/** What an element says before anybody has written anything. Our own things ask and say nothing. */
function useFirst(record: Rec | null | undefined): First | undefined {
  const [first, setFirst] = useState<First>();
  useEffect(() => {
    if (!record?.front) return;
    let over = false;
    void fetchFirst(record)
      .catch(() => ({}))
      .then((one) => !over && setFirst(one));
    return () => {
      over = true;
    };
  }, [record]);
  return record && !record.front ? NOTHING : record === null ? NOTHING : first;
}
const NOTHING: First = {};

/** What an element is drawn with. Whoever only fills it in never needs them, and there can be twenty. */
const PIECES = ['pictures', 'swaps'];

function looksOf(look: Fields): [own: Fields, pieces: Fields] {
  const all = Object.entries(look);
  const isPiece = ([key]: [string, unknown]) => PIECES.includes(key);
  return [
    Object.fromEntries(all.filter((one) => !isPiece(one))),
    Object.fromEntries(all.filter(isPiece)),
  ];
}

/** A thing's record: at once for our own, a moment later for an element. `null` when it can't be had now. */
function useRecord(thing: Thing) {
  const [asked, setAsked] = useState(false);
  const record = recordOf(thing);
  useEffect(() => {
    if (record) return;
    let over = false;
    void fetchKnown([thing]).then(() => !over && setAsked(true));
    return () => {
      over = true;
    };
  }, [record, thing]);
  return record ?? (asked ? null : undefined);
}

/** The drawer opens at the words that were tapped, ready to type in where that doesn't bring up a keyboard over the page. */
function useTapped(
  all: React.RefObject<HTMLDivElement | null>,
  field: string | undefined,
  isThere: boolean,
) {
  const wide = useWide();
  useEffect(() => {
    if (!field || !isThere) return;
    const at = all.current?.querySelector<HTMLElement>(`[data-at$="/${CSS.escape(field)}"]`);
    if (!at) return;
    const fold = at.closest('details');
    if (fold) fold.open = true;
    at.scrollIntoView({ block: 'center' });
    at.setAttribute('data-tapped', '');
    if (wide) at.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true });
    return () => at.removeAttribute('data-tapped');
  }, [all, field, isThere, wide]);
}

const WAYS = Object.keys(ways) as Band['way'][];

/** How a part lies, on what ground, with how much air. */
export function ChangeBand({ band }: { band: Band }) {
  const { page, step, setOpen, choose, sheet } = useDesk();
  const things = thingsOf(page, band.id);
  return (
    <div className={fieldStyles.all}>
      <fieldset className={styles.ways}>
        <legend>{says.band.ways}</legend>
        <div>
          {WAYS.map((way) => (
            <label key={way}>
              <input
                type="radio"
                name={`${band.id}-way`}
                checked={band.way === way}
                onChange={() =>
                  step(
                    lie(page, band.id, way, way === 'free' ? loose(sheet(), band.id) : undefined),
                    { glide: way !== 'free' },
                  )
                }
              />
              <WayPicture way={way} things={things} columns={band.wide} />
              <span>{ways[way].says}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {(band.way === 'side' || band.way === 'grid') && (
        <Pick
          label={says.band.columns}
          name={`${band.id}-wide`}
          value={[String(ways[band.way].columns(things.length, band.wide))]}
          items={['2', '3', '4'].map((id) => ({ id, says: id }))}
          onChange={([to]) =>
            step(setBand(band.id, 'wide', Number(to) as 2 | 3 | 4), { glide: true })
          }
        />
      )}
      <StandsOn band={band} label={says.band.ground} />
      <Pick
        label={says.band.air}
        name={`${band.id}-air`}
        value={[band.air ?? 'normal']}
        items={(['close', 'normal', 'far'] as const).map((id) => ({
          id,
          says: says.band.airs[id],
        }))}
        onChange={([to]) =>
          step(setBand(band.id, 'air', to === 'normal' ? null : (to as 'close' | 'far')), {
            glide: true,
          })
        }
      />
      {band.way !== 'full' && band.way !== 'strip' && (
        <Switch
          label={says.band.edge}
          checked={band.edge === 'window'}
          onChange={(event) =>
            step(setBand(band.id, 'edge', event.target.checked ? 'window' : null), { glide: true })
          }
        />
      )}
      <FieldEdit
        at={`bands/${band.id}/title`}
        value={band.title}
        field={{ kind: 'text', max: 120 }}
        ask={says.band.heading}
        line="Changed the words above a part"
      />
      <div className={styles.lines}>
        <button type="button" onClick={() => setOpen({ what: 'four' })}>
          {says.four}
        </button>
        <button
          type="button"
          onClick={() => {
            const act = copyBand(page, band.id);
            step(act, { glide: true });
            if (act.id) choose({ sort: 'band', id: act.id });
          }}
        >
          {says.band.copy}
        </button>
        <button
          type="button"
          onClick={() => step(setBand(band.id, 'hidden', band.hidden ? null : true))}
        >
          {band.hidden ? says.band.show : says.band.hide}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(null);
            choose(null);
            step(takeBandOff(page, band.id), { glide: true, undo: says.offed });
          }}
        >
          {says.band.off}
        </button>
      </div>
    </div>
  );
}

/** Where a part's things lie now, in a loose part's own units: going loose changes nothing until somebody moves something. */
function loose(sheet: HTMLElement | null, id: string) {
  const found = new Map<string, { x: number; y: number; w: number; h: number; r: number }>();
  const band = sheet?.querySelector<HTMLElement>(`[data-band="${id}"]`);
  if (!band) return found;
  const all = band.getBoundingClientRect();
  // A laptop's rows become a phone's column of the same order: its own sheet is only 390 wide.
  const narrow = all.width < 560;
  const by = 390 / all.width;
  let y = 24;
  for (const node of band.querySelectorAll<HTMLElement>('[data-thing]')) {
    const rect = node.getBoundingClientRect();
    const key = node.dataset.thing as string;
    if (narrow) {
      found.set(key, {
        x: Math.round((rect.left - all.left) * by),
        y: Math.round((rect.top - all.top) * by),
        w: Math.round(rect.width * by),
        h: Math.round(rect.height * by),
        r: 0,
      });
      continue;
    }
    const w = 300;
    const h = Math.round(Math.min((rect.height / Math.max(rect.width, 1)) * w, 420));
    found.set(key, { x: 16 + (found.size % 2) * 58, y, w, h, r: 0 });
    y += h + 20;
  }
  return found;
}
