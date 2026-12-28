import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * What an address asks for, and the one read a render makes (docs/design/pages.md, section 3.1 and T2). `parseAddress` is pure, so the
 * database is stood in for by a spy that must stay unused; the read is checked for the statement it sends and the time it
 * is given.
 */

const database = vi.fn();
const transaction = vi.fn();
vi.mock('@/lib/db.ts', () => ({ database: () => database() }));
vi.mock('@hrizzup/db', () => ({
  transaction: (...args: unknown[]) => transaction(...args),
}));

const { loadPublicPage, PAGE_READ_TIMEOUT_MS, parseAddress } = await import('./page.ts');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('an address that fits as it is', () => {
  it('is the name, and the link when there is one', () => {
    expect(parseAddress('pim')).toEqual({ name: 'pim', link: null });
    expect(parseAddress('pim', null)).toEqual({ name: 'pim', link: null });
    expect(parseAddress('roundabout_radio', 'repairs')).toEqual({
      name: 'roundabout_radio',
      link: 'repairs',
    });
    expect(parseAddress('a1b', 'a-b-c')).toEqual({ name: 'a1b', link: 'a-b-c' });
    expect(parseAddress('a'.repeat(30), 'a'.repeat(30))).toEqual({
      name: 'a'.repeat(30),
      link: 'a'.repeat(30),
    });
  });

  it('may be a reserved word: the database says whether a name is reserved, the shape never does', () => {
    expect(parseAddress('nobody')).toEqual({ name: 'nobody', link: null });
    expect(parseAddress('api', 'json')).toEqual({ name: 'api', link: 'json' });
  });
});

describe('capitals in an address that is otherwise right', () => {
  it('give the lower-case address, for either part or both', () => {
    expect(parseAddress('Pim')).toEqual({ recase: '/pim' });
    expect(parseAddress('PIM')).toEqual({ recase: '/pim' });
    expect(parseAddress('Roundabout_Radio', 'Repairs')).toEqual({
      recase: '/roundabout_radio/repairs',
    });
    expect(parseAddress('roundabout_radio', 'Repairs')).toEqual({
      recase: '/roundabout_radio/repairs',
    });
    expect(parseAddress('Roundabout_Radio', 'repairs')).toEqual({
      recase: '/roundabout_radio/repairs',
    });
    expect(parseAddress('PIM', 'No-Such-View')).toEqual({ recase: '/pim/no-such-view' });
  });

  it('never changes a code behind one of the words a code follows', () => {
    const code = 'aB3dE5fG7hI9jK1lM2nO4p';
    for (const word of ['link', 'gift', 'meet']) {
      const typed = `${word[0]?.toUpperCase()}${word.slice(1)}`;
      expect(parseAddress(typed, code)).toEqual({ recase: `/${word}/${code}` });
      expect(parseAddress(typed)).toEqual({ bad: null });
      expect(parseAddress(typed, '//elsewhere.example')).toEqual({ bad: null });
    }
  });
});

describe('anything else is bad', () => {
  it('keeps the name only when the name fits as it is', () => {
    expect(parseAddress('pim', 'Bad_Link')).toEqual({ bad: 'pim' });
    expect(parseAddress('pim', 'bad.link')).toEqual({ bad: 'pim' });
    expect(parseAddress('pim', 'a--b')).toEqual({ bad: 'pim' });
    expect(parseAddress('pim', '1abc')).toEqual({ bad: 'pim' });
    expect(parseAddress('nobody', 'x_y')).toEqual({ bad: 'nobody' });
    // A name that would need its capitals lowered, with a link that can't be a slug even then: no name to tag.
    expect(parseAddress('Pim', 'Bad_Link')).toEqual({ bad: null });
  });

  it('is bad for names that are never usernames, whatever the letter case', () => {
    const names = [
      'ab',
      'a',
      'a__b',
      'A__B',
      '1_2',
      '123',
      'a b',
      'a.b',
      'a-b',
      'a%20b',
      'é',
      'pim\u00e9',
      'Pım',
      'İstanbul',
      'a'.repeat(31),
      'A'.repeat(31),
      '_ab',
      'ab_',
    ];
    for (const name of names) expect(parseAddress(name), name).toEqual({ bad: null });
  });

  it("lowers ASCII capitals only: a capital that lower-cases to something else isn't turned into a name", () => {
    // `toLowerCase()` makes "İ" two characters, "i" and a combining dot, so "İ" + "stanbul" is not a name once lowered either way.
    expect(parseAddress('KELVIN')).toEqual({ recase: '/kelvin' });
    expect(parseAddress('\u212Aelvin')).toEqual({ bad: null });
    expect(parseAddress('pim', '\u212Aelvin')).toEqual({ bad: 'pim' });
  });

  it('never touches the database', () => {
    for (const [name, link] of [
      ['pim', null],
      ['Pim', 'Repairs'],
      ['a.b', 'x'],
      ['pim', 'Bad_Link'],
    ] as const) {
      parseAddress(name, link);
    }
    expect(database).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
  });
});

describe('the read', () => {
  it('is one `studio.public_page` as nobody, for at most the read timeout', async () => {
    const pool = { connect: vi.fn() };
    database.mockReturnValue(pool);
    const query = vi
      .fn()
      .mockResolvedValue({ rows: [{ answer: { found: false, reason: 'no_name' } }] });
    transaction.mockImplementation((_pool, work) => work({ query }));
    const answer = await loadPublicPage('nobody', null);
    expect(answer).toEqual({ found: false, reason: 'no_name' });
    expect(query).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledWith('select studio.public_page($1, $2) as answer', [
      'nobody',
      null,
    ]);
    expect(transaction).toHaveBeenCalledWith(pool, expect.any(Function), {
      account: null,
      statementTimeoutMs: PAGE_READ_TIMEOUT_MS,
    });
    expect(PAGE_READ_TIMEOUT_MS).toBe(3000);
  });

  it('fails when the database is not set up, or gives no answer, and never turns that into "not found"', async () => {
    database.mockReturnValue(null);
    await expect(loadPublicPage('pim', 'a')).rejects.toThrow('not set up');
    database.mockReturnValue({ connect: vi.fn() });
    transaction.mockImplementation((_pool, work) =>
      work({ query: vi.fn().mockResolvedValue({ rows: [] }) }),
    );
    await expect(loadPublicPage('pim', 'b')).rejects.toThrow('answered nothing');
    transaction.mockRejectedValue(new Error('the database is busy'));
    await expect(loadPublicPage('pim', 'c')).rejects.toThrow('busy');
  });
});
