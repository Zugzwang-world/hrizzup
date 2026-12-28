'use client';

import type { ElementRecord, Files, Page } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf';
import { Sheet } from '@/components/sheet/index.tsx';
import { Button } from '@/components/ui/button.tsx';

/** One page on the wall, with the line that stands beside it. */
export type WallItem = {
  id: string;
  part: 'journey' | 'here' | 'others';
  says: string;
  to: string;
  page: Page;
  files: Files;
};
export type WallProps = { items: readonly WallItem[] };

/** The landing page's wall of real pages. */
export function Wall({ items }: WallProps) {
  return items.map((item) => (
    <article key={item.id}>
      <a href={item.to}>{item.says}</a>
      <Sheet page={item.page} files={item.files} mode="still" />
    </article>
  ));
}

export type ShelfProps = {
  /** In a drawer, beside a page. */
  small?: boolean;
  /** The page it is for: what goes with it stands first. */
  page?: Page;
  onPick: (record: ElementRecord) => void;
};

/** The shelf to pick from: everything people can put on a page. */
export function Shelf({ onPick }: ShelfProps) {
  return (
    <ul>
      {shelf.find().map((record) => (
        <li key={`${record.key}@${record.version}`}>
          <Button kind="plain" onClick={() => onPick(record)}>
            {record.name}
          </Button>
        </li>
      ))}
    </ul>
  );
}
