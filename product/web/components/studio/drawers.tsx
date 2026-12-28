'use client';

import { type Band, bandsOf, type Thing, thingsOf } from '@hrizzup/page';
import { lazy, useEffect, useState } from 'react';
import { ways } from '@/components/sheet/ways.ts';
import { Button } from '@/components/ui/button.tsx';
import { Drawer } from '@/components/ui/drawer.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { Empty } from '@/components/ui/states.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { says } from '@/content/words/studio.ts';
import { ideas } from '@/content/words/studio-ideas.ts';
import {
  copy,
  copyBand,
  hide,
  lie,
  setBand,
  span,
  stack,
  takeBandOff,
  takeOff,
  thingOf,
  toRoom,
} from './acts.ts';
import { studioAt } from './addresses.ts';
import { Comes } from './comes.tsx';
import { useDesk } from './desk.ts';
import styles from './drawers.module.css';
import { FactsEdit } from './facts-edit.tsx';
import fieldStyles from './fields.module.css';
import { FieldEdit, ThingFields } from './fields.tsx';
import { called, recordOf } from './records.ts';
import { isTrial } from './try/ids.ts';
import { useWide } from './use-wide.ts';
import { WayPicture } from './way-picture.tsx';

// Each comes when it is opened: the studio itself starts with the hand alone.
const Add = lazy(() => import('./add.tsx').then((one) => ({ default: one.Add })));
const Look = lazy(() => import('./look.tsx').then((one) => ({ default: one.Look })));

const YourAi = lazy(() => import('./ai/your-ai.tsx').then((one) => ({ default: one.YourAi })));
const Ideas = lazy(() => import('./ideas/ideas.tsx').then((one) => ({ default: one.Ideas })));
const Share = lazy(() => import('./share.tsx').then((one) => ({ default: one.Share })));
const Who = lazy(() => import('./links/who.tsx').then((one) => ({ default: one.Who })));
const RoomForm = lazy(() => import('./rooms.tsx').then((one) => ({ default: one.RoomForm })));

const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** One drawer at a time. Those about something on the page leave the page alive beside them. */
export function Drawers() {
  const desk = useDesk();
  const { open, setOpen, chosen, page } = desk;
  const close = () => setOpen(null);
  const thing = chosen?.sort === 'thing' ? thingOf(page, chosen.id) : undefined;
  const band = chosen?.sort === 'band' ? page.bands.find((one) => one.id === chosen.id) : undefined;
  const what = open?.what;
  const [talks, setTalks] = useState(false);

  useSight(what === 'change' ? chosen?.id : undefined);
  // On a laptop each of them is a panel beside the page, so nothing on it is ever covered.
  const wide = useWide();
  const trial = isTrial(desk.draft.id);

  return (
    <div className={styles.panels}>
      <Drawer
        open={what === 'change' && Boolean(thing ?? band)}
        onClose={close}
        beside
        tall="half"
        title={thing ? upper(called(thing).replace(/^the /, '')) : says.band.title}
      >
        {thing ? (
          <ChangeThing
            key={thing.id}
            thing={thing}
            field={open?.what === 'change' ? open.field : undefined}
          />
        ) : band ? (
          <ChangeBand key={band.id} band={band} />
        ) : null}
      </Drawer>
      <Drawer
        open={what === 'more' && Boolean(thing)}
        onClose={close}
        beside={wide}
        title={says.more}
      >
        {thing ? <More thing={thing} /> : null}
      </Drawer>
      <Drawer
        open={what === 'add'}
        onClose={close}
        beside={wide}
        tall="full"
        title={says.add.title}
      >
        <Comes>{open?.what === 'add' ? <Add {...(open.at ? { at: open.at } : {})} /> : null}</Comes>
      </Drawer>
      <Drawer open={what === 'look'} onClose={close} beside tall="half" title={says.look.title}>
        <Comes>{what === 'look' ? <Look /> : null}</Comes>
      </Drawer>
      <Drawer
        open={what === 'ideas'}
        onClose={close}
        beside={wide}
        title={thing ? ideas.about(called(thing)) : ideas.title}
      >
        <Comes>
          {what === 'ideas' ? <Ideas {...(chosen ? { about: chosen.id } : {})} /> : null}
        </Comes>
      </Drawer>
      <Drawer open={what === 'share'} onClose={close} beside={wide} title={says.share.title}>
        <Comes>
          {what === 'share' ? (
            trial ? (
              <NeedsPage links={studioAt(desk.draft.id, '/links')} />
            ) : (
              <Share />
            )
          ) : null}
        </Comes>
      </Drawer>
      <Drawer
        open={what === 'ai'}
        onClose={close}
        beside
        tall={talks ? 'half' : 'fit'}
        title={says.bar.ai}
      >
        <Comes>{what === 'ai' ? trial ? <NeedsPage /> : <YourAi half={setTalks} /> : null}</Comes>
      </Drawer>
      <Drawer open={what === 'who'} onClose={close} beside={wide} title={says.links.whoSees}>
        <Comes>{open?.what === 'who' ? <Who things={open.things} /> : null}</Comes>
      </Drawer>
      <Drawer open={what === 'room'} onClose={close} beside={wide} title={says.rooms.title}>
        <Comes>
          {open?.what === 'room' ? <RoomForm {...(open.id ? { id: open.id } : {})} /> : null}
        </Comes>
      </Drawer>
      <Drawer open={what === 'steps'} onClose={close} beside={wide} title={says.steps.title}>
        {what === 'steps' ? <Steps /> : null}
      </Drawer>
      <Drawer open={what === 'all'} onClose={close} beside={wide} tall="full" title={says.all}>
        {what === 'all' ? <All /> : null}
      </Drawer>
    </div>
  );
}

/** On a page that is only to try things on: what goes to other people needs one of one's own. */
/** A page to try things on goes nowhere. How links are made can be tried all the same. */
function NeedsPage({ links }: { links?: string }) {
  return (
    <>
      <Empty
        title={says.trial.needs}
        says={says.trial.needsSays}
        act={{ says: says.trial.make, href: '/studio/pages' }}
      />
      {links && (
        <Button kind="quiet" full href={links}>
          {says.trial.links}
        </Button>
      )}
    </>
  );
}

/** What is being changed stays in sight: a phone's drawer covers the lower half, so the page moves up as far as it must. */
function useSight(id: string | undefined) {
  const { sheet } = useDesk();
  useEffect(() => {
    if (!id) return;
    const node = sheet()?.querySelector(`[data-thing="${id}"], [data-band="${id}"]`);
    if (!node) return;
    const later = setTimeout(() => {
      const rect = node.getBoundingClientRect();
      const phone = window.innerWidth < 900;
      const top = 72;
      const low = phone ? window.innerHeight * 0.45 : window.innerHeight - 80;
      if (rect.top >= top && rect.bottom <= low) return;
      const by = rect.height > low - top || rect.top < top ? rect.top - top : rect.bottom - low;
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({ top: by, behavior: calm ? 'auto' : 'smooth' });
    }, 60);
    return () => clearTimeout(later);
  }, [id, sheet]);
}

function ChangeThing({ thing, field }: { thing: Thing; field: string | undefined }) {
  const { page, step } = useDesk();
  const record = recordOf(thing);
  const band = page.bands.find((one) => one.id === thing.band);
  if (!record) return null;
  const looks = Object.keys(record.look).length > 0;
  const beside = band && ways[band.way].beside;
  const columns = band ? ways[band.way].columns(thingsOf(page, band.id).length, band.wide) : 1;
  return (
    <div className={fieldStyles.all}>
      <ThingFields thing={thing} side="fill" fields={record.fill} open={field} />
      {thing.is === 'own/facts' && <FactsEdit />}
      {(looks || beside) && <h3>{says.fields.looks}</h3>}
      {looks && <ThingFields thing={thing} side="look" fields={record.look} open={field} />}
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
    </div>
  );
}

const WAYS = Object.keys(ways) as Band['way'][];

function ChangeBand({ band }: { band: Band }) {
  const { page, step, setOpen, choose, sheet } = useDesk();
  const things = thingsOf(page, band.id);
  const { colours } = page.look;
  const names = ['ground', 'paper', 'ink', 'accent', 'second'] as const;
  const stands = band.ground?.sort === 'plain' ? (band.ground.is ?? 'ground') : band.ground?.sort;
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
      <fieldset className={fieldStyles.colours}>
        <legend>{says.band.ground}</legend>
        <div>
          <button
            type="button"
            className={styles.same}
            aria-pressed={!band.ground}
            onClick={() => band.ground && step(setBand(band.id, 'ground', null))}
          >
            {says.band.same}
          </button>
          {names.map((name, at) => (
            <button
              key={name}
              type="button"
              style={{ backgroundColor: colours[at] }}
              aria-label={says.look.five[at]}
              aria-pressed={stands === name}
              onClick={() => step(setBand(band.id, 'ground', { sort: 'plain', is: name }))}
            />
          ))}
        </div>
      </fieldset>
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

function More({ thing }: { thing: Thing }) {
  const { page, room, step, setOpen, choose, sheet } = useDesk();
  const done = (does: () => void) => () => {
    setOpen(null);
    does();
  };
  const rooms = [{ id: '', name: says.front }, ...page.rooms].filter((one) => one.id !== room);
  return (
    <div className={styles.lines}>
      <button
        type="button"
        onClick={done(() => {
          const act = copy(page, thing.id);
          step(act, { glide: true });
          if (act.id) choose({ sort: 'thing', id: act.id });
        })}
      >
        {says.copy}
      </button>
      {thing.at && (
        <>
          <button type="button" onClick={done(() => step(stack(page, thing.id, 'front')))}>
            {says.forward}
          </button>
          <button type="button" onClick={done(() => step(stack(page, thing.id, 'behind')))}>
            {says.behind}
          </button>
        </>
      )}
      {thing.is === 'own/ink' && (
        <button type="button" onClick={() => setOpen({ what: 'draw', id: thing.id })}>
          {says.draw.on}
        </button>
      )}
      <button type="button" onClick={() => setOpen({ what: 'who', things: [thing.id] })}>
        {says.links.whoSees}
      </button>
      <button type="button" onClick={done(() => step(hide(page, thing.id)))}>
        {thing.hidden ? says.show : says.hide}
      </button>
      {page.rooms.length > 0 &&
        rooms.map((one) => (
          <button
            key={one.id}
            type="button"
            onClick={done(() => {
              choose(null);
              step(toRoom(page, thing.id, one.id), { glide: true, undo: says.moved(one.name) });
            })}
          >
            {says.to(one.name)}
          </button>
        ))}
      <button type="button" onClick={done(() => choose({ sort: 'band', id: thing.band }))}>
        {says.band.choose}
      </button>
      <button
        type="button"
        onClick={done(() => {
          choose(null);
          if (sheet()) step(takeOff(page, thing.id), { glide: true, undo: says.offed });
        })}
      >
        {says.off}
      </button>
    </div>
  );
}

/** The last ten things that were done, each with a way back. */
function Steps() {
  const { draft } = useDesk();
  const undone = new Set(draft.steps.map((one) => one.undoes));
  const seen = new Set<string>();
  const last = [...draft.steps]
    .reverse()
    .filter((one) => {
      if (one.undoes !== undefined || undone.has(one.n)) return false;
      if (one.of && seen.has(one.of)) return false;
      if (one.of) seen.add(one.of);
      return true;
    })
    .slice(0, 10);
  if (last.length === 0) return <p>{says.steps.none}</p>;
  return (
    <ul className={styles.steps}>
      {last.map((one) => (
        <li key={one.ref}>
          <span>{one.by.name ? `${one.by.name}: ${one.says}` : one.says}</span>
          <Button kind="quiet" onClick={() => draft.undo(one.ref, { whole: true })}>
            {says.steps.back}
          </Button>
        </li>
      ))}
    </ul>
  );
}

/** Every thing by name, for whoever can't or doesn't want to look for it with a finger. */
function All() {
  const { page, room, choose, setOpen } = useDesk();
  return (
    <ol className={styles.all}>
      {bandsOf(page, room).flatMap((band) =>
        thingsOf(page, band.id).map((thing) => (
          <li key={thing.id}>
            <button
              type="button"
              onClick={() => {
                choose({ sort: 'thing', id: thing.id });
                setOpen({ what: 'change' });
              }}
            >
              {upper(called(thing).replace(/^the /, ''))}
            </button>
          </li>
        )),
      )}
    </ol>
  );
}
