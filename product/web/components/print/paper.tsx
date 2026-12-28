import { contrast, type Hex } from '@hrizzup/core';
import type { FileFacts, Json, Page } from '@hrizzup/page';
import {
  type Fact,
  KEEPS,
  type Part,
  type Sheet,
  type Shot,
  SIZES,
  SMALLEST,
  type Tone,
  type What,
} from '@hrizzup/print';
import type { CSSProperties, ReactNode } from 'react';
import { faceOf } from '@/components/remix/type.ts';
import { coloursOn } from '@/components/sheet/colours.ts';
import { curve, PEN } from '@/components/sheet/ink.ts';
import { read } from '@/components/sheet/read.ts';
import { Qr, qrPath } from '@/components/ui/qr.tsx';
import { print } from '@/content/words/print.ts';
import { Fitted, Keeps, Poster } from './fits.tsx';
import styles from './print.module.css';

/** The link a sheet prints: what its code opens, and the words of the address when somebody could type it. */
export type Printed = { url: string; says?: string };

type Colours = Page['look']['colours'];

/** The colours of everything that stands on one tone. White is the paper itself: nothing is printed there. */
function tones(colours: Colours, tone: Tone) {
  const [ground, paper, ink, accent, second] = colours;
  return tone === 'white'
    ? coloursOn([ground, '#ffffff', ink, accent, second], 'paper')
    : coloursOn([ground, paper, ink, accent, second], tone);
}

const HAIR = 0.2;

const u = (many: number) => `calc(${many} * var(--u))`;
/** The size of words: smaller, all together, on a sheet that is very full. */
const w = (many: number) => `calc(${many} * var(--u) * var(--s, 1))`;
/** The side of a code: that shrinks less, so a phone still reads it from where somebody stands. */
const q = (many: number) => `calc(${many} * var(--u) * max(var(--s, 1), 0.75))`;

/** The size of letters that run up a strip with this much room above its code: on up to three lines, and never too small to read. */
function along(words: string, room: number) {
  const LETTER = 0.6;
  const longest = Math.max(1, ...words.split(/[\s/]+/).map((word) => word.length));
  const sizes = [1, 2, 3].map((lines) =>
    Math.min((room * lines * 0.9) / (words.length * LETTER), 8 / lines, room / (longest * LETTER)),
  );
  return u(Math.min(4.4, Math.max(...sizes)));
}

/**
 * One sheet, drawn. Every measure is a multiple of `--u`, one millimetre on paper, so the same sheet is a real A4 for the printer and
 * a small one on the screen that chooses between them.
 */
export function Paper({
  sheet,
  what,
  page,
  files,
  link,
  unit = '1mm',
  bleed = 0,
}: {
  sheet: Sheet;
  what: What;
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
  link: Printed;
  /** How large one millimetre is drawn. */
  unit?: string;
  /** How far colour runs over the edge, for a print shop that cuts. */
  bleed?: number;
}) {
  const size = SIZES[what];
  const { look } = page;
  const face = faceOf(look.text);
  // A photograph at the edge runs on over it, so a cut that is a hair off never leaves a white line.
  const over = sheet.pad === 0 && bleed > 0;
  const draw = (part: Part, at: number, tone: Tone, deep = 0): ReactNode => {
    const box: CSSProperties = {
      ...(part.grow
        ? {
            flexGrow: part.grow,
            flexBasis: 0,
            minHeight: u((KEEPS[part.is] ?? 0) * size.tall),
            minWidth: 0,
          }
        : {}),
      ...(part.share ? { flex: `0 0 ${part.share}%`, minWidth: 0 } : {}),
    };
    switch (part.is) {
      case 'rows':
      case 'columns': {
        const on = part.tone ?? tone;
        return (
          <div
            key={at}
            className={styles[part.is]}
            data-at={part.at}
            data-tone={part.tone}
            data-across={part.across}
            style={{
              ...box,
              gap: u(part.gap ?? 0),
              padding: u(part.pad ?? 0),
              ...(part.tone ? (tones(look.colours, part.tone) as CSSProperties) : {}),
            }}
          >
            {part.parts.map((one, which) => draw(one, which, on, deep + 1))}
          </div>
        );
      }
      case 'poster':
        return (
          <Poster
            key={at}
            text={part.text}
            turned={part.turned}
            className={`${styles.poster} ${styles.loud}`}
            style={box}
          />
        );
      case 'large':
        return (
          <Fitted
            key={at}
            most={part.most}
            {...(part.top ? { top: part.top } : {})}
            className={`${styles.large} ${part.as === 'name' || !part.grow ? styles.loud : styles.said}`}
            style={{ ...box, ...(part.tall ? { maxHeight: w(part.tall) } : {}) }}
          >
            <p dir="auto">{part.text}</p>
          </Fitted>
        );
      case 'words':
        return part.text ? (
          <p
            key={at}
            className={part.strong ? styles.strong : part.soft ? styles.soft : undefined}
            style={{ ...box, fontSize: w(part.size) }}
            dir="auto"
          >
            {part.text}
          </p>
        ) : null;
      case 'picture':
        return (
          <Photo
            key={at}
            shot={part.shot}
            file={files[part.shot.file]}
            whole={part.whole}
            style={
              over && deep === 1 && at === 0
                ? {
                    ...box,
                    flexBasis: `calc(${part.share}% + ${u(bleed)})`,
                    margin: `${u(-bleed)} 0 ${u(-bleed)} ${u(-bleed)}`,
                  }
                : box
            }
          />
        );
      case 'pictures':
        return (
          <div
            key={at}
            className={styles.pictures}
            style={{ ...box, gridTemplateColumns: `repeat(${part.columns}, 1fr)` }}
          >
            {part.shots.map((shot) => (
              <Photo key={shot.file} shot={shot} file={files[shot.file]} />
            ))}
          </div>
        );
      case 'drawing':
        return (
          <Drawn key={at} fill={part.drawing.fill} colours={look.colours} tone={tone} style={box} />
        );
      case 'table':
        return <Rows key={at} part={part} style={box} />;
      case 'facts':
        return <Facts key={at} part={part} style={box} />;
      case 'code':
        return (
          <Code
            key={at}
            wide={part.wide}
            link={link}
            name={page.name}
            colours={look.colours}
            tone={tone}
          />
        );
      case 'address':
        // A picture that is only looked at has no code beside it: without an address to read there is nothing to say.
        if (!link.says && (what === 'share' || what === 'square')) return null;
        return (
          <p key={at} className={styles.address} style={{ ...box, fontSize: w(part.size) }}>
            {part.scan && <span>{print.scan}</span>}
            {link.says ? (
              <strong>
                <Says says={link.says} />
              </strong>
            ) : (
              !part.scan && <span>{print.scan}</span>
            )}
          </p>
        );
      case 'tabs':
        return (
          <ul
            key={at}
            className={styles.tabs}
            style={{ ...box, height: u(part.tall) }}
            aria-hidden="true"
          >
            {Array.from({ length: part.many }, (_, one) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: the same strip, many times
              <li key={one}>
                <p>
                  <strong style={{ fontSize: along(page.name, part.tall - 26) }} dir="auto">
                    {page.name}
                  </strong>
                  <span style={{ fontSize: along(link.says ?? print.scan, part.tall - 26) }}>
                    {link.says ? <Says says={link.says} /> : print.scan}
                  </span>
                </p>
                <Code
                  wide={17}
                  size={u}
                  link={link}
                  name={page.name}
                  colours={look.colours}
                  tone={tone}
                />
              </li>
            ))}
          </ul>
        );
      case 'made':
        return (
          <p key={at} className={styles.made} style={{ fontSize: u(what === 'card' ? 2 : 2.8) }}>
            {print.made}
          </p>
        );
      default:
        return <hr key={at} className={styles.line} />;
    }
  };
  return (
    <section
      className={styles.sheet}
      data-text={look.text}
      data-what={what}
      data-way={sheet.way}
      style={
        {
          '--u': unit,
          fontFamily: face.family,
          // For the knife, a hair wider than its page: rounding never leaves a white line at the edge it may miss.
          width: bleed > 0 ? `calc(${size.wide + bleed * 2} * var(--u) + ${HAIR}mm)` : u(size.wide),
          marginRight: bleed > 0 ? `-${HAIR}mm` : undefined,
          height: u(size.tall + bleed * 2),
          padding: u(sheet.edge),
        } as CSSProperties
      }
    >
      <Keeps
        className={styles.field}
        smallest={SMALLEST[what]}
        style={
          {
            ...tones(look.colours, sheet.tone),
            padding: u(sheet.pad + bleed),
            gap: u(sheet.gap),
          } as CSSProperties
        }
      >
        {sheet.parts.map((part, at) => draw(part, at, sheet.tone))}
      </Keeps>
    </section>
  );
}

/** An address, never broken inside a name: if it has to, it goes on after the stroke. */
function Says({ says }: { says: string }) {
  const at = says.indexOf('/') + 1;
  return (
    <>
      {says.slice(0, at)}
      <wbr />
      {says.slice(at)}
    </>
  );
}

function Photo({
  shot,
  file,
  whole,
  style,
}: {
  shot: Shot;
  file: FileFacts | undefined;
  whole?: true | undefined;
  style?: CSSProperties;
}) {
  if (!file) return <div style={style} />;
  return (
    <div className={styles.photo} data-whole={whole || shot.cut || undefined} style={style}>
      {/* biome-ignore lint/performance/noImgElement: a sheet for the printer takes the largest there is, and only that */}
      <img
        src={file.sizes?.at(-1)?.[1] ?? file.url}
        alt={shot.alt}
        // Stands with the first words, on the screen and when the printer asks for the sheet.
        decoding="sync"
        style={{ maxWidth: u(shot.most) }}
      />
    </div>
  );
}

/** A drawing in its own colours, except a line that would vanish on what it is printed on. */
function Drawn({
  fill,
  colours,
  tone,
  style,
}: {
  fill: Json;
  colours: Colours;
  tone: Tone;
  style?: CSSProperties;
}) {
  const on = tones(colours, tone);
  const ink = (which: number) => {
    const colour = colours[which] ?? '';
    return contrast(colour as Hex, on['--on'] as Hex) >= 1.8 ? colour : 'var(--words)';
  };
  const drawing = read(fill, {});
  return (
    <div className={styles.drawing} style={style}>
      <svg
        viewBox={`0 0 1000 ${drawing.number('tall', 600)}`}
        role="img"
        aria-label={drawing.text('alt')}
      >
        {drawing.list('lines').map((line) => (
          <path
            key={line.id}
            d={curve(line.text('path'))}
            stroke={ink(line.number('colour', 2))}
            strokeWidth={PEN[line.one('pen', ['fine', 'brush', 'marker'], 'fine')]}
          />
        ))}
      </svg>
    </div>
  );
}

function Rows({ part, style }: { part: Extract<Part, { is: 'table' }>; style: CSSProperties }) {
  const times = Math.max(0, ...part.rows.map(({ when = '' }) => when.length));
  const rows = (
    <>
      {part.name && <h2 dir="auto">{part.name}</h2>}
      <ul>
        {part.rows.map(({ when, name, note, price }) => (
          <li key={`${when}${name}`}>
            {times > 0 && (
              <span className={styles.when} style={{ flexBasis: `${times * 0.55 + 0.6}em` }}>
                {when}
              </span>
            )}
            <span dir="auto">
              <strong>{name}</strong>
              {note && <small dir="auto">{note}</small>}
            </span>
            {price && <span className={styles.price}>{price}</span>}
          </li>
        ))}
      </ul>
    </>
  );
  return part.grow ? (
    <Fitted className={`${styles.table} ${styles.grows}`} top={13} style={style}>
      {rows}
    </Fitted>
  ) : (
    <div className={styles.table} style={{ ...style, fontSize: w(6.4) }}>
      {rows}
    </div>
  );
}

function Facts({ part, style }: { part: Extract<Part, { is: 'facts' }>; style: CSSProperties }) {
  const lines = ({ lines: all }: Fact) => all.map((line) => <span key={line}>{line}</span>);
  return part.facts.length === 0 ? null : (
    <ul
      className={styles.facts}
      data-beside={part.beside}
      style={{ ...style, fontSize: w(part.size) }}
    >
      {part.facts.map((fact) => (
        <li key={fact.what} dir="auto">
          {lines(fact)}
        </li>
      ))}
    </ul>
  );
}

/** The code: straight on the colour where a phone can read it there, else on a white field of its own. */
function Code({
  wide,
  link,
  name,
  colours,
  tone,
  size = q,
}: {
  wide: number;
  link: Printed;
  name: string;
  colours: Colours;
  tone: Tone;
  size?: (many: number) => string;
}) {
  const on = tones(colours, tone);
  const [ground, ink] = [on['--on'], on['--words']] as [Hex, Hex];
  const plain = contrast('#000000', ground) >= 9 && contrast(ink, ground) >= 7;
  // Without a field of its own the empty border isn't seen: the code itself ends where the words above it end.
  const border = plain ? (4 / qrPath(link.url).size) * wide : 0;
  return (
    <div className={styles.code} style={{ width: size(wide), marginRight: size(-border) }}>
      <Qr value={link.url} label={print.code(name)} {...(plain ? { ink, ground } : {})} />
    </div>
  );
}
