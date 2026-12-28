import {
  type Band,
  bandsOf,
  isFrom,
  type Page,
  resolve,
  type Thing,
  thingsOf,
} from '@hrizzup/page';
import { busy } from '@hrizzup/remix';
import type { CSSProperties } from 'react';
import { pageDials } from '@/components/remix/hold.ts';
import { faceOf, fetchFace } from '@/components/remix/type.ts';
import { Band as DrawnBand } from './band.tsx';
import { dressOf, pageStyle } from './ground.ts';
import { read } from './read.ts';
import type { Drawn, SheetProps } from './types.ts';
import { widthOf } from './wide.ts';
import './sheet.css';
import '@/components/remix/hold.css';

/** Things with a small heading of their own. */
const HEADED: ReadonlySet<string> = new Set(['own/list', 'own/day', 'own/met', 'own/facts']);

/**
 * A whole page, drawn. The same code draws it in the studio, in public, on the front and for the photographer, on the server or in
 * the browser, and a page is readable with no code in the browser at all.
 *
 * It only draws. `data-band`, `data-thing`, `data-item` and `data-field` say what each piece is, and the studio works on those from
 * outside: nothing here knows how somebody builds.
 */
export function Sheet({
  page,
  room = '',
  files,
  stills = {},
  mode = 'show',
  awake = mode === 'show',
  met = [],
  base = '',
  later = false,
  hour,
  foot,
}: SheetProps) {
  const seen = (one: { hidden?: true }) => mode === 'edit' || !one.hidden;
  const bands = bandsOf(page, room).filter(seen);
  const things = bands.flatMap((band) => thingsOf(page, band.id).filter(seen));
  const topTitle = firstTitle(page, bands, things);
  const name = page.rooms.find((one) => one.id === room)?.name ?? page.name;
  const { look } = page;
  // A page that never puts two things beside each other, and never fills the window, is a letter: it gets a letter's width.
  const letter = bands.every(
    ({ way, edge, ground }) => (way === 'one' || way === 'list') && edge !== 'window' && !ground,
  );
  const now = dressOf(look, hour);
  /** Without a title of its own the page's name stands at the top, and is written there like any other words. */
  const writable = (at: 'name' | 'line', ask: string) =>
    mode === 'edit' && !room ? { 'data-field': at, 'data-ask': ask } : {};
  const dials = pageDials(now.dressed);
  const drawn: Drawn = { page, files, stills, mode, awake, met, now };

  if (!later) fetchFace(faceOf(look.text));

  // Drawn small, there can be many on one screen, and a screen has only one main part.
  const Main = mode === 'still' ? 'div' : 'main';
  return (
    <div
      className="hz-sheet"
      data-page="sheet"
      data-text={look.text}
      data-light={now.dressed.light}
      data-mode={mode}
      data-letter={letter || undefined}
      data-busy={busy(look.ground)}
      data-dials={dials['data-dials']}
      style={{ ...pageStyle(look, now, files), ...dials.style }}
    >
      {page.rooms.length > 0 ? <Rooms page={page} room={room} base={base} /> : null}
      <Main>
        {topTitle ? null : things.length > 0 ? (
          <h1 className="hz-only-read">{name}</h1>
        ) : (
          <header className="hz-band hz-way-one" data-air="normal">
            <hgroup className="hz-lay hz-title hz-size-big">
              <h1
                dir="auto"
                style={{ '--words-wide': widthOf(name, look.text).toFixed(2) } as CSSProperties}
                {...writable('name', 'What is it called?')}
              >
                {name}
              </h1>
              {!room && (page.line || mode === 'edit') ? (
                <p dir="auto" {...writable('line', 'One line about it')}>
                  {page.line}
                </p>
              ) : null}
            </hgroup>
          </header>
        )}
        {bands.map((band, at) => (
          <DrawnBand
            key={band.id}
            {...drawn}
            band={band}
            first={at === 0 && !later}
            topTitle={topTitle}
          />
        ))}
      </Main>
      {foot}
    </div>
  );
}

/** The title that is the page's one heading: only where nothing before it has a heading of its own. */
function firstTitle(page: Page, bands: readonly Band[], things: readonly Thing[]) {
  for (const band of bands) {
    if (band.title) return undefined;
    for (const thing of things) {
      if (thing.band !== band.id) continue;
      if (thing.is === 'own/title') {
        if (read(resolve(page, thing), {}).text('text').trim()) return thing.id;
      } else if (HEADED.has(thing.is) || carriesName(thing)) return undefined;
    }
  }
  return undefined;
}

/** An element made to say whose page it is, as large as a title: then no title under it is the page's heading. */
const carriesName = ({ fill }: Thing) =>
  Object.values(fill ?? {}).some((value) => isFrom(value) && value.$from === 'name');

/** The page's other pages, in its own look. */
function Rooms({ page, room, base }: { page: Page; room: string; base: string }) {
  return (
    <nav className="hz-rooms" aria-label="Pages">
      <a href={base || '/'} data-room="" aria-current={room === '' ? 'page' : undefined} dir="auto">
        {page.name}
      </a>
      <ul>
        {page.rooms.map((one) => (
          <li key={one.id}>
            <a
              href={`${base}/${encodeURIComponent(one.word)}`}
              data-room={one.id}
              aria-current={room === one.id ? 'page' : undefined}
              dir="auto"
            >
              {one.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
