import { identity } from '@hrizzup/api';
import { allRecords, longestSettings } from '@hrizzup/elements';
import { describe, expect, it } from 'vitest';
import type { DirectoryAnswer, PublicElement } from '../answer.ts';
import { directoryAfter, directoryCursor } from './cursor.ts';
import { FORM_MAX_BYTES, formElements } from './elements.ts';
import {
  ACCOUNT_ID,
  contact,
  divider,
  elementId,
  found,
  moon,
  ORIGIN,
  placed,
} from './fixtures.ts';
import { pageListOf, pageReadOf } from './read.ts';
import { pageText } from './text.ts';

/**
 * T31 (docs/design/identity-machine.md, section 13): the API's answers. `pageReadOf` builds `PageRead` field by field (a padded answer gives the same
 * result; order, cap, addresses and `noindex` as the text has them; the divider kept with empty words and addresses; elements the code
 * doesn't have, or whose settings are refused, left out), `pageListOf` maps every row, and the cursor survives a round trip while a bad,
 * foreign or truncated one is `null`.
 */

describe('pageReadOf', () => {
  const answer = found({
    account: {
      kind: 'business',
      username: 'roundabout_radio',
      display_name: 'Roundabout Radio Repair',
    },
    link: { slug: 'repairs', title: 'Repairs', listed: true },
    links: [
      { slug: null, title: null },
      { slug: 'repairs', title: 'Repairs' },
    ],
    elements: [contact(1), divider(2), moon(3)],
  });

  it('is the account, the view, the listed views, what the elements say, the cap’s count, the version and noindex', () => {
    const read = pageReadOf(answer, ORIGIN);
    expect(read.account).toEqual({
      id: ACCOUNT_ID,
      kind: 'business',
      username: 'roundabout_radio',
      displayName: 'Roundabout Radio Repair',
      listed: true,
      claimed: true,
      createdAt: '2026-12-19T09:30:00.500Z',
    });
    expect(read.view).toEqual({
      link: 'repairs',
      title: 'Repairs',
      listed: true,
      address: 'https://staging.hrizzup.com/roundabout_radio/repairs',
      text: 'https://staging.hrizzup.com/roundabout_radio/repairs.md',
    });
    expect(read.views).toEqual([
      {
        link: null,
        title: null,
        address: 'https://staging.hrizzup.com/roundabout_radio',
        text: 'https://staging.hrizzup.com/roundabout_radio.md',
      },
      {
        link: 'repairs',
        title: 'Repairs',
        address: 'https://staging.hrizzup.com/roundabout_radio/repairs',
        text: 'https://staging.hrizzup.com/roundabout_radio/repairs.md',
      },
    ]);
    expect(read.omitted).toBe(0);
    expect(read.version).toEqual({ number: 3, publishedAt: '2026-12-20T05:40:34.190Z' });
    expect(read.noindex).toBe(false);
    expect(Object.keys(read).sort()).toEqual(
      ['account', 'elements', 'noindex', 'omitted', 'version', 'view', 'views'].sort(),
    );
  });

  it('gives every element in the owner’s order, the divider kept with empty words and addresses', () => {
    const read = pageReadOf(answer, ORIGIN);
    expect(read.elements.map((element) => element.id)).toEqual([
      elementId(1),
      elementId(2),
      elementId(3),
    ]);
    expect(read.elements[0]).toEqual({
      id: elementId(1),
      element: 'social/contact-bullet-row-envelope',
      version: 1,
      name: 'Contact row with envelope',
      words: [
        'find me elsewhere',
        'the shop',
        'sketchbook',
        'not yet',
        'drop a line:',
        'hi@example.com',
      ],
      links: [
        { href: 'https://example.com/shop', profile: true },
        { href: 'https://example.com/sketchbook', profile: true },
        { href: 'mailto:hi@example.com', profile: false },
      ],
    });
    expect(read.elements[1]).toEqual({
      id: elementId(2),
      element: 'decorations/divider-lace-ribbon',
      version: 1,
      name: 'Lace and ribbon dividers',
      words: [],
      links: [],
    });
    expect(read.elements[2]?.words).toEqual(['tonight’s moon']);
  });

  it('is the main view with a null link and title, and never names a view that is not listed', () => {
    const main = pageReadOf(found(), ORIGIN);
    expect(main.view).toMatchObject({ link: null, title: null, listed: true });
    expect(main.view.address).toBe('https://staging.hrizzup.com/pim');
    expect(main.view.text).toBe('https://staging.hrizzup.com/pim.md');
    const unlisted = pageReadOf(
      found({
        link: { slug: 'secret', title: null, listed: false },
        links: [{ slug: null, title: null }],
      }),
      ORIGIN,
    );
    expect(unlisted.view).toMatchObject({ link: 'secret', listed: false });
    expect(unlisted.noindex).toBe(true);
    expect(JSON.stringify(unlisted.views)).not.toContain('secret');
  });

  it('says noindex for an unlisted account, an unclaimed one or an unlisted view, and not otherwise', () => {
    expect(pageReadOf(found(), ORIGIN).noindex).toBe(false);
    expect(pageReadOf(found({ account: { listed: false } }), ORIGIN).noindex).toBe(true);
    expect(pageReadOf(found({ account: { claimed: false } }), ORIGIN).noindex).toBe(true);
    expect(
      pageReadOf(found({ link: { slug: 'x', title: null, listed: false } }), ORIGIN).noindex,
    ).toBe(true);
  });

  it('leaves out an element the code does not have and one whose settings are refused, and counts neither', () => {
    const unknown: PublicElement = { ...moon(1), element: 'widgets/nothing' };
    const newer: PublicElement = { ...moon(2), version: 99 };
    const refused: PublicElement = {
      ...moon(3),
      settings: { tokens: {}, slots: { title: 'x', extra: 1 } },
    };
    const read = pageReadOf(found({ elements: [unknown, newer, refused, moon(4)] }), ORIGIN);
    expect(read.elements.map((element) => element.id)).toEqual([elementId(4)]);
    expect(read.omitted).toBe(0);
  });

  it('counts what the size cap leaves out, in order, as the text does', () => {
    const record = allRecords.find((r) => r.key === 'content/about-me-card');
    if (!record) throw new Error('the about record');
    const big: PublicElement = {
      ...placed(1, 'content/about-me-card'),
      settings: longestSettings(record),
    };
    const [one] = formElements([big], { cap: false }).elements;
    const encoder = new TextEncoder();
    const size =
      encoder.encode(one?.words.join('\n') ?? '').length +
      encoder.encode(one?.links.map((link) => link.href).join('\n') ?? '').length;
    const fits = Math.floor(FORM_MAX_BYTES / size);
    const many = Array.from({ length: fits + 4 }, (_, index) => ({
      ...big,
      id: elementId(index + 1),
    }));
    const read = pageReadOf(found({ elements: many }), ORIGIN);
    expect(read.elements).toHaveLength(fits);
    expect(read.omitted).toBe(4);
    // The elements taken are the first ones, in order, and the text holds exactly the same ones.
    expect(read.elements.map((element) => element.id)).toEqual(
      many.slice(0, fits).map((element) => element.id),
    );
    expect(pageText(found({ elements: many }), ORIGIN).match(/^## About me card$/gm)).toHaveLength(
      fits,
    );
  });

  it('gives the same answer for an answer padded with fields it never names', () => {
    const plain = found({ elements: [contact(1), moon(2)] });
    const padded = {
      ...plain,
      members: [{ id: 'm1', email: 'owner@example.com' }],
      settings: { secret: 'the-secret' },
      account: {
        ...plain.account,
        email: 'owner@example.com',
        tribute: true,
        made_by: { username: 'maker', display_name: 'Maker' },
      },
      version: { ...plain.version, snapshot: { secret: 'the-secret' } },
    };
    expect(pageReadOf(padded, ORIGIN)).toEqual(pageReadOf(plain, ORIGIN));
    expect(JSON.stringify(pageReadOf(padded, ORIGIN))).not.toMatch(
      /owner@example|the-secret|maker/,
    );
  });

  it('prints every time with three decimals, as the API prints them', () => {
    const read = pageReadOf(
      found({
        account: { created_at: '2026-12-19T09:30:00Z' },
        version: { published_at: '2026-12-20T05:40:34.1Z' },
      }),
      ORIGIN,
    );
    expect(read.account.createdAt).toBe('2026-12-19T09:30:00.000Z');
    expect(read.version.publishedAt).toBe('2026-12-20T05:40:34.100Z');
  });

  it('is an answer the contract accepts', () => {
    const parsed = identity.pageRead.safeParse(pageReadOf(answer, ORIGIN));
    expect(parsed.success).toBe(true);
  });
});

describe('pageListOf', () => {
  const answer: DirectoryAnswer = {
    accounts: [
      {
        username: 'roundabout_radio',
        display_name: 'Roundabout Radio Repair',
        kind: 'business',
        published_at: '2026-12-20T05:40:34.19063Z',
      },
      {
        username: 'pim',
        display_name: 'Pim Okonkwo-Reyes',
        kind: 'person',
        published_at: '2026-12-19T00:00:00Z',
      },
    ],
    next: ACCOUNT_ID,
  };

  it('maps every row to a page’s name, kind, last publish and addresses, and gives the next page as a cursor', () => {
    const list = pageListOf(answer, ORIGIN);
    expect(list.pages).toEqual([
      {
        username: 'roundabout_radio',
        displayName: 'Roundabout Radio Repair',
        kind: 'business',
        publishedAt: '2026-12-20T05:40:34.190Z',
        address: 'https://staging.hrizzup.com/roundabout_radio',
        text: 'https://staging.hrizzup.com/roundabout_radio.md',
      },
      {
        username: 'pim',
        displayName: 'Pim Okonkwo-Reyes',
        kind: 'person',
        publishedAt: '2026-12-19T00:00:00.000Z',
        address: 'https://staging.hrizzup.com/pim',
        text: 'https://staging.hrizzup.com/pim.md',
      },
    ]);
    expect(list.next).toBe(directoryCursor(ACCOUNT_ID));
    expect(directoryAfter(list.next ?? '')).toBe(ACCOUNT_ID);
    expect(identity.pageList.safeParse(list).success).toBe(true);
  });

  it('has no next on the last page, and names only what it maps', () => {
    const last = pageListOf({ accounts: [], next: null }, ORIGIN);
    expect(last).toEqual({ pages: [], next: null });
    const padded = {
      accounts: answer.accounts.map((row) => ({
        ...row,
        email: 'x@example.com',
        account_id: ACCOUNT_ID,
      })),
      next: null,
    };
    expect(JSON.stringify(pageListOf(padded, ORIGIN))).not.toMatch(
      /example\.com\/?"|account_id|x@example/,
    );
    expect(Object.keys(pageListOf(padded, ORIGIN).pages[0] ?? {}).sort()).toEqual(
      ['address', 'displayName', 'kind', 'publishedAt', 'text', 'username'].sort(),
    );
  });
});

describe('the cursor', () => {
  it('survives a round trip, and is base64url of `dir1:<id>`', () => {
    for (const id of [
      ACCOUNT_ID,
      '00000000-0000-0000-0000-000000000000',
      'ffffffff-ffff-ffff-ffff-ffffffffffff',
    ]) {
      const cursor = directoryCursor(id);
      expect(cursor).toMatch(/^[A-Za-z0-9_-]+$/);
      expect(Buffer.from(cursor, 'base64url').toString()).toBe(`dir1:${id}`);
      expect(directoryAfter(cursor)).toBe(id);
    }
  });

  it('is null for a bad one, a foreign one, a truncated one or a changed one', () => {
    const good = directoryCursor(ACCOUNT_ID);
    const b64 = (text: string) => Buffer.from(text).toString('base64url');
    const bad = [
      '',
      'x',
      'not a cursor',
      ACCOUNT_ID,
      good.slice(0, -1),
      good.slice(0, 10),
      `${good}A`,
      `${good}=`,
      good.replace(/[A-Za-z]/, '*'),
      Buffer.from(`dir1:${ACCOUNT_ID}`).toString('base64'),
      b64('dir1:'),
      b64('dir1:not-a-uuid'),
      b64(`dir2:${ACCOUNT_ID}`),
      b64(`DIR1:${ACCOUNT_ID}`),
      b64(`dir1:${ACCOUNT_ID.toUpperCase()}`),
      b64(`dir1:${ACCOUNT_ID} `),
      b64(`dir1:${ACCOUNT_ID}\n`),
      b64(`xdir1:${ACCOUNT_ID}`),
      b64(`dir1:${ACCOUNT_ID}:more`),
      b64("dir1:'; drop table identity.accounts; --"),
      'a'.repeat(200),
    ];
    for (const cursor of bad) expect(directoryAfter(cursor), JSON.stringify(cursor)).toBeNull();
  });
});
