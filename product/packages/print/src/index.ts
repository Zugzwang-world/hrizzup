import { type Files, type Page, resolve, words } from '@hrizzup/page';

/** What can be printed from one link of a page. */
export type Sheet = 'flyer' | 'cards' | 'share';

/** One thing on a sheet, in the sheet's own unit from its top left corner. */
export type PrintPart = {
  x: number;
  y: number;
  w: number;
  h: number;
  sort: 'title' | 'words' | 'picture' | 'code' | 'made';
  /** The words, a file's address, or what the code to scan says. */
  says: string;
  size?: number;
};

export type PrintSheet = { wide: number; high: number; unit: 'mm' | 'px'; parts: PrintPart[] };

/** The sheets' sizes. */
export const SHEETS = {
  flyer: { wide: 210, high: 297, unit: 'mm' },
  cards: { wide: 85, high: 55, unit: 'mm' },
  share: { wide: 1200, high: 630, unit: 'px' },
} as const;

/**
 * Lays out what one link shows. The page is what `shown` gave for that link, `address` where the link leads, and `turn` which of the
 * layouts: "Another one" is the next number.
 */
export function layout(
  what: Sheet,
  page: Page,
  from: { address: string; files: Files; turn?: number },
): PrintSheet {
  const { wide, high, unit } = SHEETS[what];
  const edge = unit === 'mm' ? 8 : 48;
  const code = Math.min(wide, high) * (what === 'flyer' ? 0.2 : 0.3);
  const thing = page.things.find((one) => one.is === 'own/picture');
  const { picture } = (thing ? resolve(page, thing) : {}) as { picture?: string };
  const url = picture === undefined ? undefined : from.files[picture]?.url;
  const says = words(page)
    .slice(1, 6)
    .map((one) => one.says)
    .join('\n');
  const inner = wide - 2 * edge;
  const parts: PrintPart[] = [
    {
      x: edge,
      y: edge,
      w: inner,
      h: high * 0.2,
      sort: 'title',
      says: page.name,
      size: high * 0.08,
    },
    ...(url
      ? [{ x: edge, y: high * 0.28, w: inner, h: high * 0.36, sort: 'picture' as const, says: url }]
      : []),
    {
      x: edge,
      y: high * 0.68,
      w: inner - code - edge,
      h: high * 0.24,
      sort: 'words',
      says,
      size: high * 0.02,
    },
    {
      x: wide - edge - code,
      y: high - edge - code,
      w: code,
      h: code,
      sort: 'code',
      says: from.address,
    },
  ];
  return { wide, high, unit, parts };
}
