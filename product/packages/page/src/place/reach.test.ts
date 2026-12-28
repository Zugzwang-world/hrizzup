import { describe, expect, it } from 'vitest';
import { isReaching, type Reach, reachless } from './reach.ts';

const PHONE = '+66 81 234 5678';
const off = (facts: Reach['facts'], all = false) => reachless({ all, facts });

describe('a number that is off', () => {
  const say = off({ phone: PHONE });

  it('goes however it is typed', () => {
    const typed: [string, string | null][] = [
      ['081 234 5678', null],
      ['Call 081-234-5678.', 'Call.'],
      ['(+66) 81 234 5678', null],
      ['+66 (0)81 234 5678', null],
      ['Call 0066 81 234 5678 now', 'Call now'],
      ['(081) 234 5678', null],
      ['0 81 234 5678', null],
      ['Call 089 999 8888 / 081 234 5678', 'Call 089 999 8888'],
      ['Call 081 234 5678 / 089 999 8888', 'Call / 089 999 8888'],
      ['Open 10.00-18.00 / 081 234 5678', 'Open 10.00-18.00'],
      ['Open 10:00 / 081 234 5678 / Sunday', 'Open 10:00 / Sunday'],
      ['โทร0812345678', 'โทร'],
      ['Call0812345678', 'Call'],
      ['0812345678or come by', 'or come by'],
      ['081–234–5678', null],
      ['081\u2011234\u20115678', null],
      ['081\u202f234\u202f5678', null],
      ['081,234,5678', null],
      ['081\n234\n5678', null],
      ['๐๘๑ ๒๓๔ ๕๖๗๘', null],
      ['０８１２３４５６７８', null],
      ['𝟎𝟖𝟏 𝟐𝟑𝟒 𝟓𝟔𝟕𝟖 is mine', 'is mine'],
      ['٠٨١٢٣٤٥٦٧٨', null],
      ['0️⃣8️⃣1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣8️⃣', null],
      ['Write to https://wa.me/66812345678 now', 'Write to now'],
      ['https://a.example/?tel=%2B66%2081%20234%205678', null],
    ];
    for (const [text, left] of typed) expect(say(text), text).toBe(left);
  });

  it('goes when the fact holds two, or how to be put through', () => {
    const two = off({ phone: '02 999 8888 ext. 12, 081-234-5678' });
    expect(two('Call 02 999 8888')).toBe('Call');
    expect(two('Call +66 2 999 8888 ext 12')).toMatch(/^Call(?: ext 12)?$/);
    expect(two('Call 0812345678')).toBe('Call');
  });

  it('takes nothing else with it', () => {
    for (const text of [
      'Open 09.00-17.00 from 05.01.2027, 10,000,000 sold (1985 - 2024)',
      'Another number: 089 999 8888',
      'https://a.example/2027/01/',
      'Rye 120, wheat 90',
    ])
      expect(say(text)).toBe(text);
    expect(off({ phone: '02 000 0000' })('10,000,000 loaves')).toBe('10,000,000 loaves');
    expect(off({ phone: '1150' })('Bread 1150')).toBe('Bread 1150');
  });
});

describe('a mail or a place that is off', () => {
  it('goes however it is typed', () => {
    const say = off({ mail: "Mali.O'Brien@bakes.example" });
    expect(say("Write to mali.o'brien@bakes.example!")).toBe('Write to!');
    expect(say("mali.o'brien (at) bakes.example")).toBeNull();
    expect(say("mali.o'brien at bakes dot example")).toBeNull();
    expect(say("mailto:mali.o'brien@bakes.example?subject=Bread")).toBeNull();
    expect(say('Write to another@bakes.example')).toBe('Write to another@bakes.example');
  });

  it('takes a street whole, over two lines or by itself', () => {
    const say = off({ place: { words: '12 Canal Road, Chiang Mai 50200' } });
    expect(say('We are at 12 Canal Road.')).toBe('We are at.');
    expect(say('Come: 12 canal road\nChiang Mai 50200')).toBe('Come:');
    expect(say('The best bread in Chiang Mai')).toBe('The best bread in Chiang Mai');
    expect(off({ place: { words: 'Bangkok, Thailand' } })('Made in Bangkok')).toBe(
      'Made in Bangkok',
    );
  });
});

describe('every way to reach somebody', () => {
  const say = off({}, true);

  it('goes, as a link, a mail, a name in a chat or a number', () => {
    for (const text of [
      'wa.me/66899998888',
      't.me/malibakes',
      'line.me/ti/p/~mali',
      'https://www.wa.me/66899998888',
      'https://t.me/malibakes',
      'tel:0899998888',
      'mali@bakes.example',
      "o'brien@bakes.example",
      'LINE: @malibakes',
      'line id: mali99',
      '1-800-555-1234',
      '(415) 555-1234',
      '4155551234',
      '98765 43210',
      '+49 30 1234567',
      '089 999 8888',
      '(02) 999 8888',
      '๐๘๙ ๙๙๙ ๘๘๘๘',
    ])
      expect(say(text), text).toBeNull();
    expect(say('Mon 9-17 / 02 999 8888')).toBe('Mon 9-17');
    expect(say('Tel. 8123 4567, or come by')).toBe('Tel., or come by');
    expect(say('โทร 8123 4567')).toBe('โทร');
    expect(say('Call 081 234 5678 089 999 8888')).toBe('Call');
    expect(say('Our place: instagram.com/mali')).toBe('Our place: instagram.com/mali');
  });

  it('leaves days, hours, years, prices and counts', () => {
    for (const text of [
      'Open 09.00-17.00 from 05.01.2027',
      'Open 0900-1700',
      '(1985 - 2024) in Berlin',
      'From 2027-01-05 to 2027-02-06, 08:00-09:30',
      '01/02/2027 - 03/04/2027',
      'Closed 01.02.-05.02.2027',
      '1,200,000 loaves since 1998',
      '10 000 000',
      'Bread 120, cake 90, tart 250',
      'Call us on Monday 7 to 9',
      '18.7883, 98.9853',
      'https://a.example/2027/0812345678',
      '#012345',
    ])
      expect(say(text), text).toBe(text);
  });
});

it('knows an address that reaches somebody', () => {
  for (const one of ['tel:1', ' MAILTO:a@b.c', 'https://wa.me/1', 'chat.whatsapp.com/x', 'T.ME/x'])
    expect(isReaching(one), one).toBe(true);
  for (const one of ['https://a.example/t.me', 'https://t.me.example/x', 'https://not.example'])
    expect(isReaching(one), one).toBe(false);
});

it('takes no longer than its text, whatever that is', () => {
  const both = reachless({
    all: true,
    facts: { phone: PHONE, mail: 'a.a@a.a', place: { words: '1 1 1 1, 1 1', map: 'https://a.a' } },
  });
  const many = 60_000;
  const rows = [
    'a',
    'a.',
    'a@',
    '0',
    '0 ',
    '+',
    '(',
    '(+',
    '1 ',
    ' ',
    '1-',
    'call ',
    '9.',
    'line:',
    '.a@a',
  ];
  for (const row of [...rows, 'https://', "a'", '01.01.', '0(', '] [', '/ ', 't.me.', '1\n']) {
    const text = row.repeat(Math.ceil(many / row.length));
    const start = performance.now();
    both(text);
    both(`${text}@`);
    expect(performance.now() - start, JSON.stringify(row)).toBeLessThan(1000);
  }
});
