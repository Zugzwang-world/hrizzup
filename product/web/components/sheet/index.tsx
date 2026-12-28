import {
  type FileFacts,
  type Files,
  isObject,
  type Json,
  type Page,
  type Records,
  reading,
  recordOf,
  resolve,
  type Thing,
  wordsOf,
} from '@hrizzup/page';
import { Frame } from '@/components/frame/index.tsx';

/** The address of each thing's own still, by the thing's id. */
export type Stills = { [thing: string]: string };

export type SheetProps = {
  page: Page;
  files: Files;
  /** The room to draw; the front page when left out. */
  room?: string;
  stills?: Stills;
  mode?: 'show' | 'edit' | 'still';
  /** Whether things may wake at all. */
  awake?: boolean;
  shelf?: Records;
};

const NO_SHELF: Records = { get: () => undefined };

/** One room of a page, the same in the studio and in public. For now its bands one under the other, with words and pictures. */
export function Sheet({
  page,
  files,
  room = '',
  stills = {},
  mode = 'show',
  awake = false,
  shelf = NO_SHELF,
}: SheetProps) {
  return (
    <div
      data-sheet={room}
      style={{ background: page.look.colours[0], color: page.look.colours[2] }}
    >
      {reading(page, room).map(({ band, things }) =>
        band.hidden && mode !== 'edit' ? null : (
          <section key={band.id} data-band={band.id} style={{ padding: '1.5rem 1rem' }}>
            {band.title ? <h2>{band.title}</h2> : null}
            {things.map((thing) =>
              thing.hidden && mode !== 'edit' ? null : (
                <div key={thing.id} data-thing={thing.id}>
                  <Drawn
                    {...{ page, files, thing, mode, awake, shelf }}
                    still={stills[thing.id] ?? null}
                  />
                </div>
              ),
            )}
          </section>
        ),
      )}
    </div>
  );
}

type DrawnProps = Required<Omit<SheetProps, 'room' | 'stills'>> & {
  thing: Thing;
  still: string | null;
};

function Drawn({ page, files, thing, mode, awake, shelf, still }: DrawnProps) {
  const record = recordOf(thing, shelf);
  if (record && !thing.is.startsWith('own/')) {
    return <Frame {...{ thing, page, record, files, mode, awake, still }} view="front" />;
  }
  const fill = resolve(page, thing, record);
  const says = wordsOf(page, thing, shelf);
  const Word = thing.is === 'own/title' ? 'h1' : 'p';
  return (
    <>
      {picturesIn(fill, files).map((file) => (
        // biome-ignore lint/performance/noImgElement: a person's picture comes in its own three sizes already
        <img
          key={file.id}
          src={file.url}
          alt={says[0] ?? ''}
          width={file.wide}
          height={file.tall}
          loading="lazy"
          style={{ maxWidth: '100%', height: 'auto' }}
        />
      ))}
      {says.map((text, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the words of one thing have no ids, and are drawn afresh each time
        <Word key={i} style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-line' }}>
          {text}
        </Word>
      ))}
    </>
  );
}

function picturesIn(value: Json, files: Files): FileFacts[] {
  if (typeof value === 'string') {
    const file = Object.hasOwn(files, value) ? files[value] : undefined;
    return file && file.sort !== 'sound' && file.sort !== 'model' ? [file] : [];
  }
  if (Array.isArray(value)) return value.flatMap((one) => picturesIn(one, files));
  return isObject(value) ? Object.values(value).flatMap((one) => picturesIn(one, files)) : [];
}
