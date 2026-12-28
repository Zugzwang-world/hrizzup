import type { FileFacts, Page } from '@hrizzup/page';
import { examples } from '@/examples/index.ts';

/** One published page as the front shows it. */
export type WallPage = {
  id: string;
  /** Its address. */
  href: string;
  /** What this person or place does, in a few words. */
  what: string;
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
  stills?: Readonly<Record<string, string>>;
  /** Invented by us, and marked so wherever it stands. */
  example: boolean;
};

/** What stands on the front, in its three parts. An admin chooses it; an empty part isn't shown. */
export type Wall = {
  journey: WallPage | null;
  here: readonly WallPage[];
  others: readonly WallPage[];
};

/** The front's wall. Until the database has one, the example pages stand on it. */
export async function getWall(): Promise<Wall> {
  const all = examples.map(
    ({ word, what, page, files }): WallPage => ({
      id: word,
      href: `/home/${word}`,
      what,
      page,
      files,
      example: true,
    }),
  );
  const journey = all.find(({ id }) => id === 'tomasz') ?? null;
  return {
    journey,
    here: all.filter((one) => !one.page.gift && one !== journey),
    others: all.filter(({ page }) => page.gift),
  };
}
