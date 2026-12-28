import { apply, type Op, type Page } from '@hrizzup/page';
import {
  ideasFor,
  type Learnt,
  PANEL,
  type PageLike,
  type PanelPage,
  SHELF,
  take,
} from './package.ts';

/**
 * What a learnt way would say to somebody, shown on invented pages (docs/brain/design.md, section 4.8: "the console draws its examples
 * on these pages"). The panel is eight made-up pages in three sizes, written by us: no example here is anybody's page, however many
 * people stand behind the way (packages/brain/CHARTER.md, 3.5).
 *
 * It asks the package what it would suggest on each panel page, with what has been learnt switched on, and keeps the ideas that come
 * from the ways asked about. Nothing is counted or ranked: a way has two or three, on pages of different names, in an order that
 * differs from one way to the next so that they don't all show the same page.
 */

/** One idea on one invented page. `after` is the page once it is carried out, or null where it asks the person something first. */
export type Example = {
  /** The invented page's own name. */
  page: string;
  says: string;
  why: string;
  before: Page;
  after: Page | null;
};

const MOST = 3;

/** A panel page as a whole page, the way the builder keeps one. */
const wholePage = (page: PageLike): Page => ({ v: 2, open: true, ...page }) as unknown as Page;

/** A fixed number from a word, so that every way starts from another page, the same one each time. */
function startOf(word: string, many: number): number {
  let hash = 0;
  for (const char of word) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return hash % many;
}

type Found = { on: PanelPage; says: string; why: string; carried: Op[] | null };

/** The examples of each way, by its id. A way no invented page has room for has none. */
export function examplesOf(
  learnt: Learnt,
  ways: readonly string[],
  most = MOST,
): Record<string, Example[]> {
  const wanted = new Set(ways);
  const found = new Map<string, Found[]>();
  for (const on of PANEL) {
    const asked = { shelf: SHELF, learnt, today: on.today };
    for (const idea of ideasFor(on.page, asked)) {
      if (!wanted.has(idea.pattern)) continue;
      const carried = idea.asks ? null : (take(idea, on.page, undefined, asked)?.ops ?? null);
      const so = found.get(idea.pattern) ?? [];
      so.push({ on, says: idea.says, why: idea.why, carried: carried as Op[] | null });
      found.set(idea.pattern, so);
    }
  }
  return Object.fromEntries(
    ways.map((way): [string, Example[]] => {
      const all = found.get(way) ?? [];
      const start = startOf(way, Math.max(1, all.length));
      const turned = [...all.slice(start), ...all.slice(0, start)];
      const names = new Set<string>();
      const chosen = turned.filter(({ on }) => {
        if (names.has(on.page.name)) return false;
        names.add(on.page.name);
        return true;
      });
      // Few pages of different names: the same page at another size will do, but never the same line twice.
      const said = new Set(chosen.map(({ on, says }) => `${on.page.name} ${says}`));
      const rest = turned.filter(({ on, says }) => {
        const line = `${on.page.name} ${says}`;
        if (said.has(line) || chosen.some((one) => one.on === on)) return false;
        said.add(line);
        return true;
      });
      return [
        way,
        [...chosen, ...rest].slice(0, most).map(({ on, says, why, carried }) => {
          const before = wholePage(on.page);
          const after = carried && carried.length > 0 ? apply(before, carried).page : null;
          return { page: on.page.name, says, why, before, after };
        }),
      ];
    }),
  );
}
