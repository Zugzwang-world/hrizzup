import type { ElementRecord, FileFacts, Files, Json, Page, Thing } from '@hrizzup/page';

/** What an element asks the page's message box to be about. */
export type About = { id: string; title: string; picture?: string };

export type FrameProps = {
  thing: Thing;
  page: Page;
  record: ElementRecord;
  files: Files;
  mode: 'show' | 'edit' | 'still';
  view: 'front' | 'full';
  /** Nothing runs before this turns true: until then the still shows. */
  awake: boolean;
  still: string | null;
  onSize?: (tall: number) => void;
  onAsk?: (about: About) => void;
  onChange?: (change: { set: { [path: string]: Json }; says: string }) => void;
  onGive?: (file: Blob, sort: 'picture' | 'sound' | 'model') => Promise<FileFacts>;
  onOpen?: (at: string) => void;
  onSound?: (on: boolean) => void;
  onReady?: () => void;
  onFail?: (why: string) => void;
};

/** One element, sealed. For now its still, or an empty box of the size its record gives. */
export function Frame({ thing, record, still }: FrameProps) {
  const tall = record.front?.tall?.phone ?? 320;
  if (still === null) {
    return (
      <div data-frame={thing.id} role="img" aria-label={record.name} style={{ height: tall }} />
    );
  }
  return (
    // biome-ignore lint/performance/noImgElement: a still comes in its own size already, and next/image would send it through our server
    <img
      data-frame={thing.id}
      src={still}
      alt={record.name}
      loading="lazy"
      style={{ width: '100%', height: 'auto' }}
    />
  );
}
