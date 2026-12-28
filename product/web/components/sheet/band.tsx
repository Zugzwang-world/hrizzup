import {
  type Band as BandType,
  cells,
  fillsRows,
  isWordy,
  resolve,
  type Thing,
  tallOf,
  thingsOf,
} from '@hrizzup/page';
import { busy, type Dressed, dress } from '@hrizzup/remix';
import type { CSSProperties } from 'react';
import { placeDials, thingDials } from '@/components/remix/hold.ts';
import { Element } from './element.tsx';
import { dressedOn, looseStyle, under } from './ground.ts';
import { Large } from './large.tsx';
import { own } from './own.tsx';
import { read } from './read.ts';
import type { Drawn } from './types.ts';
import { halfOnPhone, ways } from './ways.ts';

/** Words that stand on any ground by themselves: large ones, and ones on a button. */
const ALONE: ReadonlySet<string> = new Set(['own/title', 'own/link']);

type BandProps = Drawn & { band: BandType; first: boolean; topTitle: string | undefined };

const seen = (mode: Drawn['mode']) => (one: { hidden?: true }) => mode === 'edit' || !one.hidden;

/** What stands in one band, and how it lies there: the numbers. What they look like is `sheet.css`. */
export function Band({ band, first, topTitle, ...drawn }: BandProps) {
  const { page, files, mode, now } = drawn;
  const things = thingsOf(page, band.id).filter(seen(mode));
  const groups = cells(band, things);
  const columns = (ways[band.way] ?? ways.one).columns(groups.length, band.wide);
  const loose = band.way === 'free';
  const on = dressedOn(band.ground, now);
  // Where a picture fills the screen its words have their own ground already.
  const filled = band.way === 'full' && !things.every(isWordy);
  const deep = filled ? undefined : busy(band.ground ?? page.look.ground);
  const tall = loose ? tallOf(band, things) : null;
  const style = {
    ...(band.ground ? under(band.ground, now, files) : {}),
    '--columns': columns,
    ...(tall ? { '--tall': tall.phone, '--tall-wide': tall.wide } : {}),
  } as CSSProperties;

  // On a phone a grid has two columns: with an odd number of small things the first one takes both, so none is left alone.
  const halves = groups.filter((group) => halfOnPhone(group[0] as Thing)).length;
  const alone = band.way === 'grid' && halves === groups.length && halves % 2 === 1;

  const inside = groups.map((group, at) => {
    const lead = group[0] as Thing;
    const wide = Number(lead.span) || 1;
    const span = Math.min(wide, Math.max(columns, 1));
    const share = (span / columns) * (band.edge === 'window' || band.way === 'full' ? 1 : 0.85);
    const half = halfOnPhone(lead) && !(alone && at === 0);
    return (
      <div
        key={lead.id}
        className="hz-cell"
        data-half={half || undefined}
        data-wordy={isWordy(lead) || undefined}
        data-span={lead.span}
        style={
          {
            ...(lead.span
              ? { '--span': band.way === 'side' || band.way === 'grid' ? span : wide }
              : {}),
            ...(loose && lead.at ? { ...looseStyle(lead.at), ...placeDials(lead, page.look) } : {}),
            ...(band.way === 'strip' ? ratioStyle(lead, files) : {}),
          } as CSSProperties
        }
      >
        {group.map((thing) => (
          <OneThing
            key={thing.id}
            {...drawn}
            thing={thing}
            first={first}
            top={thing.id === topTitle}
            share={share}
            phone={(band.way === 'grid' && half) || band.way === 'strip' ? 0.5 : 1}
            fills={band.way === 'full'}
            loose={loose}
            dressed={on}
          />
        ))}
      </div>
    );
  });

  const lay = <div className="hz-lay">{inside}</div>;

  return (
    <section
      className={`hz-band hz-way-${band.way}`}
      data-band={band.id}
      data-air={band.air ?? 'normal'}
      data-edge={band.edge ?? 'page'}
      data-ground={band.ground?.sort}
      data-busy={deep}
      data-row={(band.way === 'strip' && inRows(band, things, files)) || undefined}
      data-hidden={band.hidden}
      style={style}
      aria-label={band.title}
    >
      {band.title ? (
        <h2 className="hz-band-title" dir="auto">
          {band.title}
        </h2>
      ) : null}
      {band.way === 'strip' && mode === 'show' ? (
        <Large label={band.title ?? 'Pictures'}>{lay}</Large>
      ) : (
        lay
      )}
    </section>
  );
}

/** In a strip the photographs of one row are as tall as each other, each as wide as it is. */
function ratioStyle(thing: Thing, files: Drawn['files']) {
  const ratio = ratioOf(thing, files);
  return ratio ? { '--ratio': ratio.toFixed(3) } : {};
}

/** The photographs of a strip fill their rows on a laptop, the last one too. */
function inRows(band: BandType, things: readonly Thing[], files: Drawn['files']): boolean {
  const ratios = things.flatMap((thing) => ratioOf(thing, files) ?? []);
  return ratios.length === things.length && fillsRows(ratios, band.edge);
}

function ratioOf(thing: Thing, files: Drawn['files']): number | undefined {
  if (thing.is !== 'own/picture') return undefined;
  const [fill, look] = [read(thing.fill, files), read(thing.look, files)];
  const file = fill.file('picture');
  const shape = look.one('shape', ['own', 'square', 'tall', 'wide', 'round'], 'own');
  const own = file?.wide && file.tall ? file.wide / file.tall : 1;
  return { own, square: 1, round: 1, tall: 0.8, wide: 16 / 9 }[shape];
}

type ThingProps = Drawn & {
  thing: Thing;
  first: boolean;
  top: boolean;
  share: number;
  phone: number;
  fills: boolean;
  loose: boolean;
  dressed: Dressed;
};

function OneThing({
  thing,
  first,
  top,
  share,
  phone,
  fills,
  loose,
  dressed,
  ...drawn
}: ThingProps) {
  const { page, files, mode, met, stills, now } = drawn;
  const Own = Object.hasOwn(own, thing.is) ? own[thing.is] : undefined;
  const held = thingDials(thing, page.look, now.dressed, loose, now.hour);
  // Its own dials turn its colours; what it stands on stays what it is.
  const alone = thing.tone
    ? {
        ...dress(page.look, {
          tone: thing.tone,
          ...(now.hour === undefined ? {} : { hour: now.hour }),
        }),
        ground: dressed.ground,
      }
    : dressed;
  const drawnOwn = Own ? (
    <Own
      thing={thing}
      page={page}
      fill={read(resolve(page, thing), files)}
      look={read(thing.look, files)}
      mode={mode}
      top={top}
      first={first}
      share={share}
      phone={phone}
      fills={fills}
      met={met}
      dressed={alone}
      torn={held.torn}
    />
  ) : null;
  return (
    <div
      className={`hz-thing hz-is-${Own ? thing.is.slice(4) : 'element'}`}
      data-thing={thing.id}
      {...held.data}
      data-wordy={(isWordy(thing) && !ALONE.has(thing.is) && !held.note) || undefined}
      data-hidden={thing.hidden}
      style={held.style}
    >
      {drawnOwn ? (
        held.note ? (
          <div className="hz-slip">{drawnOwn}</div>
        ) : (
          drawnOwn
        )
      ) : (
        <Element
          {...{ thing, page, files, mode, first, fills }}
          awake={drawn.awake}
          still={stills[thing.id]}
        />
      )}
    </div>
  );
}
