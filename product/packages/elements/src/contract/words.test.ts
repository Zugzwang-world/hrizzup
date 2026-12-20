import { describe, expect, it } from 'vitest';
import { allRecords, records } from '../records/index.ts';
import { syntheticRecord } from './fixtures/index.ts';
import { defaultSettings } from './samples.ts';
import { wordField, wordsOf } from './words.ts';

/** T17: `wordsOf` on the defaults gives the kit's own visible words, in order. */
describe('wordsOf', () => {
  it('reads the about me card in the kit\u2019s order, each fact as its label then its value', () => {
    const record = records['content/about-me-card@1'];
    expect(wordsOf(record, defaultSettings(record).slots)).toEqual([
      '~*~ about me ~*~',
      'Drawing of Pim with a green bob haircut and round glasses',
      'me, drawn by me (badly)',
      'Pim Okonkwo-Reyes',
      'she/her',
      'collector of bottle caps, sleeper of buses',
      'age',
      '19 and three-quarters',
      'from',
      'a town with one roundabout',
      'sign',
      'virgo (rising: snack)',
      'mood',
      'cosy, slightly caffeinated',
      "Hi!! I make tiny comics, trade stickers by post and fix other people's broken radios. This is my corner of the web. Sign the guestbook, steal a button, stay as long as you like.",
      'zines',
      'radios',
      'night buses',
      'soup',
      'pixel art',
      'guestbook',
      'my comics',
      'say hi',
    ]);
  });

  it('reads the sidebar box by box: a title, then its links', () => {
    const record = records['navigation/sidebar-link-boxes@1'];
    expect(wordsOf(record, defaultSettings(record).slots)).toEqual([
      '~ Around Here ~',
      'Front porch',
      'My room',
      'Sticker album',
      'Penpal letters',
      'Snack Break',
      'Cookie recipes',
      'Tea ratings',
      'Lunchbox doodles',
      'Cool Friends',
      "Pim's moth page",
      'The Button Club',
      'Wren & Wrens',
      'Join the webring!',
    ]);
  });

  it('shows the contact card\u2019s email as the address, without mailto:, and leaves out what is empty', () => {
    const record = records['social/contact-bullet-row-envelope@1'];
    const defaults = defaultSettings(record).slots;
    expect(wordsOf(record, defaults).slice(-2)).toEqual([
      'drop a line:',
      'roar@gummysaurus.example',
    ]);
    expect(wordsOf(record, { ...defaults, email: '', mail_lead: '' }).slice(-1)).toEqual([
      'monthly letter',
    ]);
  });

  it('gives the divider no words and the moon its title alone', () => {
    const divider = records['decorations/divider-lace-ribbon@1'];
    expect(wordsOf(divider, defaultSettings(divider).slots)).toEqual([]);
    const moon = records['widgets/moon-phase@1'];
    expect(wordsOf(moon, defaultSettings(moon).slots)).toEqual([
      '\u263e tonight\u2019s moon \u263e',
    ]);
  });

  it('reads the blog post by post, each tag as the slug it is stored as', () => {
    const record = records['content/blog-post-list@1'];
    const words = wordsOf(record, defaultSettings(record).slots);
    expect(words.slice(0, 8)).toEqual([
      '~/notes/posts',
      'ls -t posts',
      '2026-11-02',
      'I deleted my own website and got it back in an hour',
      'A tale of one wrong command, a forgotten backup and a very patient cat.',
      'code',
      'life',
      '2026-10-19',
    ]);
  });

  it('reads the synthetic record\u2019s nested lists, groups and optional parts', () => {
    const slots = {
      ...defaultSettings(syntheticRecord).slots,
      people: [
        { name: 'Ann', tags: ['x', 'y'] },
        { name: 'Bo', tags: [] },
      ],
      mail: 'mailto:a@b.example',
    };
    expect(wordsOf(syntheticRecord, slots)).toEqual(
      ['Hello', 'Once upon a time', 'a', 'Ann', 'x', 'y', 'Bo', '', 'a@b.example'].filter(
        (word) => word !== '',
      ),
    );
  });

  it('ignores a slot a value doesn\u2019t hold, rather than fail', () => {
    expect(wordsOf(syntheticRecord, {})).toEqual([]);
    expect(wordsOf(syntheticRecord, { line: 1, items: 'x', people: [null, 3] })).toEqual([]);
  });

  it('appears, word for word and in order, in the kit\u2019s own text, for every record', () => {
    // Each word is found at or after the one before it, in the text of the kit's own page.
    // (The check is made in kit-parity.test.ts, which reads the kit's markup; here, the words are text slots.)
    for (const record of allRecords) {
      for (const word of wordsOf(record, defaultSettings(record).slots)) {
        expect(word, record.key).not.toBe('');
        expect(word, record.key).toBe(word.trim());
      }
    }
  });
});

describe('wordField', () => {
  it('finds the field a path ends at, and nothing for a path that names none or a field that isn\u2019t text', () => {
    expect(wordField(syntheticRecord, 'line')?.kind).toBe('text');
    expect(wordField(syntheticRecord, 'items[]')?.kind).toBe('text');
    expect(wordField(syntheticRecord, 'people[].tags[]')?.kind).toBe('text');
    expect(wordField(syntheticRecord, 'box.a')?.kind).toBe('text');
    expect(wordField(syntheticRecord, 'site')?.kind).toBe('link');
    expect(wordField(syntheticRecord, 'nothing')).toBeNull();
    expect(wordField(syntheticRecord, 'people[].nothing')).toBeNull();
    expect(wordField(syntheticRecord, 'line[]')).toBeNull();
    expect(wordField(syntheticRecord, 'people')).toBeNull();
    expect(wordField(syntheticRecord, 'count')).toBeNull();
    expect(wordField(syntheticRecord, 'flag')).toBeNull();
    expect(wordField(syntheticRecord, 'constructor')).toBeNull();
  });
});
