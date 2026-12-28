'use client';

import type { ElementRecord, Files, Page } from '@hrizzup/page';
import type { Card } from '@hrizzup/shelf';
import { load, loadCards } from '@hrizzup/shelf/load';
import { useEffect, useState } from 'react';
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
  const [cards, setCards] = useState<readonly Card[]>([]);
  useEffect(() => {
    loadCards().then(setCards, () => setCards([]));
  }, []);
  const pick = async (card: Card) => {
    const record = await load(card.key, card.version);
    if (record) onPick(record);
  };
  return (
    <ul>
      {cards.map((card) => (
        <li key={`${card.key}@${card.version}`}>
          <Button kind="plain" onClick={() => pick(card)}>
            {card.name}
          </Button>
        </li>
      ))}
    </ul>
  );
}
