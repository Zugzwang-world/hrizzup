import type { Facts, FileFacts, Page, Thing } from '@hrizzup/page';
import type { Dressed } from '@hrizzup/remix';
import { type CSSProperties, lazy, type ReactNode, Suspense } from 'react';
import { dayLine, weekLines } from './hours.ts';
import { curve, PEN } from './ink.ts';
import { Large } from './large.tsx';
import { away, placeOf, safeLink } from './links.ts';
import { OpenNow } from './open-now.tsx';
import { Picture } from './picture.tsx';
import { Player } from './player.tsx';
import type { Read } from './read.ts';
import type { Met, Mode } from './types.ts';
import { ACCENTS, asBigAsItGoes, HANGS, STACKED, widthOf } from './wide.ts';

/**
 * The page's own things (`own/…`; what each holds is `ownRecords` in `@hrizzup/page`). Plain, real text and real links: readable
 * with no code in the browser, by a screen reader and by a machine.
 *
 * `data-field` marks the words that can be typed where they stand: the studio finds them by it. In the studio an empty one shows
 * its question; on a page it isn't there.
 */
export type OwnProps = {
  thing: Thing;
  page: Page;
  fill: Read;
  look: Read;
  mode: Mode;
  /** The one heading of the page. */
  top: boolean;
  /** On the first screen. */
  first: boolean;
  /** How much of the window's width it has on a laptop. */
  share: number;
  /** And on a phone. */
  phone: number;
  /** It fills a whole screen, and words may lie over it. */
  fills: boolean;
  met: readonly Met[];
  /** The page's colours on what stands behind it here. */
  dressed: Dressed;
  /** A print with a torn edge, on a looser page. */
  torn: CSSProperties | undefined;
};

type FieldProps = {
  as: 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'span' | 'figcaption';
  at: string;
  text: string;
  ask: string;
  mode: Mode;
  className?: string;
  style?: CSSProperties;
};

/** One piece of the person's own words. */
function Field({ as: Tag, at, text, ask, mode, className, style }: FieldProps) {
  if (!text && mode !== 'edit') return null;
  const edit = mode === 'edit' ? { 'data-field': at, 'data-ask': ask } : {};
  return (
    <Tag className={className} style={style} dir="auto" {...edit}>
      {text}
    </Tag>
  );
}

// Plain type needs none of it, so it comes only with a page whose titles are made.
const Made = lazy(() => import('./made.tsx'));

function Title({ thing, page, fill, look, mode, top, dressed }: OwnProps) {
  const text = fill.text('text');
  const size = look.one('size', ['small', 'normal', 'big', 'huge'], 'normal');
  const { text: face } = page.look;
  const { way = 'one' } = page.bands.find(({ id }) => id === thing.band) ?? {};
  const shares = way === 'side' || way === 'grid';
  const fit =
    size === 'huge'
      ? { '--fit': asBigAsItGoes(text, face, STACKED.test(text) ? 1.22 : 0.9, shares) }
      : { '--words-wide': widthOf(text, face).toFixed(2) };
  const align = look.one('align', ['left', 'middle', 'right'], 'left');
  const made = text !== '' && (page.look.letters?.way ?? 'plain') !== 'plain';
  const as = top ? 'h1' : 'h2';
  const seed = [...thing.id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7);
  const draw = (Tag: 'h1' | 'h2' | 'span') => (
    <Suspense fallback={<Tag dir="auto">{text}</Tag>}>
      <Made look={page.look} {...{ dressed, text, size, align, seed }} as={Tag} />
    </Suspense>
  );
  return (
    <hgroup
      className={`hz-title hz-size-${size}`}
      data-align={align}
      data-made={made || undefined}
      data-tall={(size !== 'huge' && ACCENTS.test(text)) || STACKED.test(text) || undefined}
      data-hangs={HANGS.test(text) || undefined}
    >
      {made && mode !== 'edit' ? (
        draw(as)
      ) : (
        <Field
          as={as}
          at="fill/text"
          text={text}
          ask="What should it say?"
          mode={mode}
          style={fit as CSSProperties}
        />
      )}
      {/* In the studio the drawing lies over the words, and gives way while they are typed. */}
      {made && mode === 'edit' ? (
        <div className="hz-drawn" aria-hidden="true">
          {draw('span')}
        </div>
      ) : null}
      {fill.text('under') ? (
        <Field as="p" at="fill/under" text={fill.text('under')} ask="A line under it" mode={mode} />
      ) : null}
    </hgroup>
  );
}

const ADDRESS = /(https:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]])/g;

/** An address typed into a text leads there. */
function withLinks(text: string): ReactNode[] {
  return text.split(ADDRESS).map((part, at) => {
    const href = at % 2 === 1 ? safeLink(part) : null;
    return href ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: pieces of one text, always drawn anew together
      <a key={at} {...away(href)}>
        {part.replace(/^https:\/\/(www\.)?/, '')}
      </a>
    ) : (
      part
    );
  });
}

function Words({ fill, look, mode }: OwnProps) {
  const text = fill.text('text');
  const as = look.one('as', ['plain', 'lead', 'quote', 'hand'], 'plain');
  const data = {
    className: `hz-words hz-as-${as} hz-size-${look.one('size', ['small', 'normal', 'big'], 'normal')}`,
    'data-align': look.one('align', ['left', 'middle', 'right'], 'left'),
  };
  if (mode === 'edit') {
    return (
      <div {...data}>
        <Field
          as="div"
          at="fill/text"
          text={text}
          ask="Write what you want to say"
          mode={mode}
          className="hz-typed"
        />
      </div>
    );
  }
  const Tag = as === 'quote' ? 'blockquote' : 'div';
  return (
    <Tag {...data}>
      {text
        .split(/\n{2,}/)
        .filter((part) => part.trim())
        .map((part, at) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: paragraphs of one text, always drawn anew together
          <p key={at} dir="auto">
            {withLinks(part)}
          </p>
        ))}
    </Tag>
  );
}

function OnePicture({ fill, look, mode, first, share, phone, fills, torn }: OwnProps) {
  if (fills)
    return (
      <Filling
        file={fill.file('picture')}
        alt={fill.text('alt') || fill.text('says')}
        at={`${look.number('x', 50)}% ${look.number('y', 50)}%`}
        first={first}
      />
    );
  const shape = look.one('shape', ['own', 'square', 'tall', 'wide', 'round'], 'own');
  const [x, y, close] = [look.number('x', 50), look.number('y', 50), look.number('close', 100)];
  const says = fill.text('says');
  const picture = (
    <span className="hz-crop" data-shape={shape} data-torn={torn ? '' : undefined} style={torn}>
      <Picture
        file={fill.file('picture')}
        alt={fill.text('alt') || says}
        share={share}
        phone={phone}
        first={first}
        style={
          shape === 'own'
            ? undefined
            : {
                objectPosition: `${x}% ${y}%`,
                ...(close > 100 ? { scale: `${close / 100}`, transformOrigin: `${x}% ${y}%` } : {}),
              }
        }
      />
    </span>
  );
  const to = safeLink(fill.text('to'));
  return (
    <figure className="hz-picture">
      {to && mode === 'show' ? <a {...away(to)}>{picture}</a> : picture}
      {says ? (
        <Field
          as="figcaption"
          at="fill/says"
          text={says}
          ask="A line under the photo"
          mode={mode}
        />
      ) : null}
    </figure>
  );
}

/** A photograph that fills the screen. It is a ground, so words may stand on it: they bring their own paper. */
function Filling({
  file,
  alt,
  at,
  first,
}: {
  file: FileFacts | undefined;
  alt: string;
  at: string;
  first: boolean;
}) {
  if (!file) return <span className="hz-gone hz-filling" role="img" aria-label={alt} />;
  const sizes = file.sizes ?? [];
  const large = sizes.at(-1)?.[1] ?? file.url;
  const small = sizes.find(([wide]) => wide >= 1000)?.[1] ?? large;
  // The style sheet takes the small one below 56rem and the large one from there: the same is fetched ahead, and never both.
  const ahead = { rel: 'preload', as: 'image', fetchPriority: 'high' } as const;
  return (
    <>
      {first && file.url.startsWith('/') ? (
        <>
          <link {...ahead} href={small} media="(max-width: 55.99rem)" />
          <link {...ahead} href={large} media="(min-width: 56rem)" />
        </>
      ) : null}
      <span
        className="hz-filling"
        role="img"
        aria-label={alt}
        data-later={!first || undefined}
        style={
          {
            '--small': `url("${small}")`,
            '--large': `url("${large}")`,
            backgroundPosition: at,
            ...(file.wide && file.tall ? { '--ratio': (file.wide / file.tall).toFixed(3) } : {}),
          } as CSSProperties
        }
      />
    </>
  );
}

function Pictures({ fill, look, first, share, phone, mode }: OwnProps) {
  const way = look.one('way', ['wall', 'two', 'strip', 'one'], 'wall');
  const pictures = fill.list('pictures');
  const columns = way === 'wall' ? 3 : way === 'two' ? 2 : 1;
  const all = (
    <ul className={`hz-pictures hz-lie-${way}`}>
      {pictures.map((one, at) => {
        const file = one.file('picture');
        const ratio = file?.wide && file.tall ? file.wide / file.tall : 1;
        return (
          <li
            key={one.id}
            data-item={one.id}
            style={{ '--ratio': ratio.toFixed(3) } as CSSProperties}
          >
            <Picture
              file={file}
              alt={one.text('says')}
              share={share / columns}
              phone={columns > 1 ? phone / 2 : phone}
              first={first && at < 2}
            />
            {one.text('says') ? <p dir="auto">{one.text('says')}</p> : null}
          </li>
        );
      })}
    </ul>
  );
  return mode === 'show' && pictures.length > 1 ? <Large label="Pictures">{all}</Large> : all;
}

function Cut({ fill, look, first, share, phone }: OwnProps) {
  const size = look.number('size', 70);
  return (
    <div className="hz-cut" style={{ width: `${size}%`, rotate: `${look.number('turn', 0)}deg` }}>
      <Picture
        file={fill.file('picture')}
        alt={fill.text('alt')}
        share={(share * size) / 100}
        phone={(phone * size) / 100}
        first={first}
      />
    </div>
  );
}

/** One of the page's five colours by its number, or the ink of the words around it. */
function colourOf({ look }: Page, at: number): string {
  const colour = look.colours[at];
  return colour && /^#[0-9a-fA-F]{6}$/.test(colour) ? colour : 'currentColor';
}

function Ink({ fill, look, page }: OwnProps) {
  const picture = fill.file('picture');
  if (picture) {
    return (
      <div className="hz-ink">
        {look.yes('own', true) ? (
          <Picture file={picture} alt={fill.text('alt')} />
        ) : (
          <span
            role="img"
            aria-label={fill.text('alt')}
            style={{
              aspectRatio: `${picture.wide ?? 1} / ${picture.tall ?? 1}`,
              maskImage: `url("${picture.url}")`,
            }}
            className="hz-ink-dyed"
          />
        )}
      </div>
    );
  }
  const tall = fill.number('tall', 600);
  return (
    <svg
      className="hz-ink"
      viewBox={`0 0 1000 ${tall}`}
      role="img"
      aria-label={fill.text('alt') || 'A drawing'}
    >
      {fill.list('lines').map((line) => (
        <path
          key={line.id}
          d={curve(line.text('path'))}
          stroke={colourOf(page, line.number('colour', 2))}
          strokeWidth={PEN[line.one('pen', ['fine', 'brush', 'marker'], 'fine')]}
        />
      ))}
    </svg>
  );
}

function OneLink({ fill, look, mode }: OwnProps) {
  const href = safeLink(fill.text('to'));
  const as = look.one('as', ['line', 'button', 'card'], 'button');
  const inside = (
    <>
      {as === 'card' && fill.file('picture') ? (
        <Picture file={fill.file('picture')} share={0.3} />
      ) : null}
      <span className="hz-link-words">
        <Field
          as="span"
          at="fill/says"
          text={fill.text('says')}
          ask="What does it say?"
          mode={mode}
          className="hz-link-says"
        />
        {fill.text('note') ? (
          <span className="hz-link-note" dir="auto">
            {fill.text('note')}
          </span>
        ) : null}
        {as === 'card' && href ? <span className="hz-link-place">{placeOf(href)}</span> : null}
      </span>
    </>
  );
  const data = {
    className: `hz-link hz-as-${as}`,
    'data-align': look.one('align', ['left', 'middle', 'right'], 'left'),
  };
  return (
    <div {...data}>
      {href ? <a {...away(href)}>{inside}</a> : <span className="hz-link-open">{inside}</span>}
    </div>
  );
}

function Links({ fill, look }: OwnProps) {
  return (
    <ul className={`hz-links hz-as-${look.one('as', ['lines', 'buttons', 'words'], 'lines')}`}>
      {fill.list('links').map((one) => {
        const href = safeLink(one.text('to'));
        return href ? (
          <li key={one.id} data-item={one.id}>
            <a {...away(href)}>
              <span dir="auto">{one.text('says') || placeOf(href)}</span>
            </a>
          </li>
        ) : null;
      })}
    </ul>
  );
}

function OneList({ fill, look, mode, share }: OwnProps) {
  const as = look.one('as', ['lines', 'pictures', 'days', 'columns'], 'lines');
  const size = look.one('size', ['small', 'normal', 'big'], 'normal');
  return (
    <div className={`hz-list hz-as-${as} hz-size-${size}`}>
      <Field
        as="h3"
        at="fill/title"
        text={fill.text('title')}
        ask="What is this a list of?"
        mode={mode}
      />
      <ul>
        {fill.list('items').map((one) => {
          const href = safeLink(one.text('link'));
          const off = one.yes('off', false);
          const name = <span dir="auto">{one.text('name')}</span>;
          return (
            <li key={one.id} data-item={one.id} data-off={off || undefined}>
              {as === 'pictures' && one.file('picture') ? (
                <Picture file={one.file('picture')} share={share / 3} />
              ) : null}
              {one.text('when') ? <span className="hz-when">{one.text('when')}</span> : null}
              <span className="hz-name">
                {href ? <a {...away(href)}>{name}</a> : name}
                {one.text('note') ? (
                  <span className="hz-note" dir="auto">
                    {one.text('note')}
                  </span>
                ) : null}
              </span>
              {off ? (
                <span className="hz-price">Sold out</span>
              ) : one.text('price') ? (
                <span className="hz-price">{one.text('price')}</span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Song({ fill, look, mode, share }: OwnProps) {
  const link = safeLink(fill.text('link'));
  const as = look.one('as', ['sleeve', 'line', 'wide'], 'sleeve');
  const title = fill.text('title');
  const words = (
    <span className="hz-song-words">
      <strong dir="auto">{title}</strong>
      {fill.text('by') ? <span dir="auto">{fill.text('by')}</span> : null}
    </span>
  );
  const inside = (
    <>
      {as === 'line' ? null : (
        <Picture file={fill.file('cover')} share={as === 'wide' ? share : 0.3} />
      )}
      {words}
    </>
  );
  return (
    <div className={`hz-song hz-as-${as}`}>
      {link ? (
        <Player link={link} title={title} still={mode !== 'show'}>
          {inside}
        </Player>
      ) : (
        <div className="hz-play">{inside}</div>
      )}
      {fill.text('why') ? <p dir="auto">{fill.text('why')}</p> : null}
    </div>
  );
}

function Sound({ fill }: OwnProps) {
  const file = fill.file('sound');
  return (
    <figure className="hz-sound">
      {/* biome-ignore lint/a11y/useMediaCaption: a few seconds somebody recorded; what is heard stands under it as words */}
      {file ? <audio controls preload="none" src={file.url} /> : null}
      {fill.text('says') ? <figcaption dir="auto">{fill.text('says')}</figcaption> : null}
    </figure>
  );
}

function TheFacts({ page, fill, look, mode }: OwnProps) {
  const facts: Facts = page.facts;
  const { hours, place, phone, mail } = facts;
  const map = safeLink(place?.map);
  return (
    <div className="hz-facts">
      <Field
        as="h3"
        at="fill/title"
        text={fill.text('title')}
        ask="What should stand above it?"
        mode={mode}
      />
      {place && look.yes('place', true) ? (
        <address>
          <span dir="auto">{place.words}</span>
          {map ? <a {...away(map)}>Show me the way</a> : null}
        </address>
      ) : null}
      {hours && look.yes('hours', true) ? (
        <div className="hz-hours">
          <OpenNow zone={hours.zone} week={hours.week} />
          <dl>
            {weekLines(hours.week).map((line) => (
              <div key={line.days}>
                <dt>{line.days}</dt>
                <dd>{line.hours}</dd>
              </div>
            ))}
          </dl>
          {hours.note ? <p dir="auto">{hours.note}</p> : null}
        </div>
      ) : null}
      {phone && look.yes('phone', true) ? (
        <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
      ) : null}
      {mail && look.yes('mail', true) ? (
        <a href={safeLink(`mailto:${mail}`) ?? undefined}>{mail}</a>
      ) : null}
    </div>
  );
}

function Day({ fill, mode, share }: OwnProps) {
  const pictures = fill.list('pictures');
  const to = safeLink(fill.text('to'));
  const day = fill.text('day');
  return (
    <article className="hz-day">
      <p className="hz-when">
        {day ? <time dateTime={day}>{dayLine(day)}</time> : null}
        {fill.text('place') ? <span dir="auto">{fill.text('place')}</span> : null}
        {fill.text('people') ? <span dir="auto">with {fill.text('people')}</span> : null}
      </p>
      <Field as="h3" at="fill/title" text={fill.text('title')} ask="What was it?" mode={mode} />
      {pictures.length > 0 ? (
        <ul className="hz-pictures hz-lie-two">
          {pictures.map((one) => {
            const file = one.file('picture');
            return (
              <li
                key={one.id}
                data-item={one.id}
                style={
                  { '--ratio': ((file?.wide ?? 1) / (file?.tall ?? 1)).toFixed(3) } as CSSProperties
                }
              >
                <Picture file={file} alt={one.text('says')} share={share / 2} phone={0.5} />
                {one.text('says') ? <p dir="auto">{one.text('says')}</p> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
      <Field
        as="p"
        at="fill/text"
        text={fill.text('text')}
        ask="What happened?"
        mode={mode}
        className="hz-typed"
      />
      {to ? <a {...away(to)}>{placeOf(to)}</a> : null}
    </article>
  );
}

function PeopleMet({ page, fill, look, mode, met }: OwnProps) {
  const title =
    fill.text('title') || (page.kind === 'person' ? 'People I met' : 'People who came by');
  if (met.length === 0 && mode !== 'edit') return null;
  return (
    <div className={`hz-met hz-as-${look.one('as', ['cards', 'lines'], 'cards')}`}>
      <Field as="h3" at="fill/title" text={title} ask="What should stand above it?" mode={mode} />
      {met.length === 0 ? (
        <p className="hz-open-spot">Everybody whose line you say yes to stands here.</p>
      ) : null}
      <ul>
        {met.map((one) => {
          const inside = (
            <>
              <span className="hz-face" aria-hidden="true">
                {one.face?.startsWith('/files/') ? (
                  <img src={one.face} alt="" width={48} height={48} loading="lazy" />
                ) : (
                  [...one.name][0]
                )}
              </span>
              <strong dir="auto">{one.name}</strong>
            </>
          );
          return (
            <li key={one.id} data-item={one.id}>
              {one.page && /^\/[\w-]+$/.test(one.page) ? (
                <a href={one.page}>{inside}</a>
              ) : (
                <span>{inside}</span>
              )}
              <p dir="auto">{one.line}</p>
              <p className="hz-when">
                <time dateTime={one.day}>{dayLine(one.day)}</time>
                {one.place ? <span dir="auto">{one.place}</span> : null}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export const own: Readonly<Record<string, (props: OwnProps) => ReactNode>> = {
  'own/title': Title,
  'own/words': Words,
  'own/picture': OnePicture,
  'own/pictures': Pictures,
  'own/cut': Cut,
  'own/ink': Ink,
  'own/link': OneLink,
  'own/links': Links,
  'own/list': OneList,
  'own/player': Song,
  'own/sound': Sound,
  'own/facts': TheFacts,
  'own/day': Day,
  'own/met': PeopleMet,
};
