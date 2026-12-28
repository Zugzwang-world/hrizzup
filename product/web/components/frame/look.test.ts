import type { ElementRecord } from '@hrizzup/shelf';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { holdsOf, lookOf } from './look.ts';

const book = {
  name: 'Look book',
  fill: { name: { kind: 'text', from: 'name', max: 60 }, looks: { kind: 'list' } },
  look: {
    border: { kind: 'choice', label: 'Round it', options: [], default: 'thin' },
    ground: { kind: 'colour', label: 'Ground' },
  },
} as never;
const small = { ...(book as object), small: true } as never;

describe('how an element is to look', () => {
  it('says to a core one what nobody has chosen, and to a small one only what somebody has', () => {
    expect(lookOf(book, { ground: '#ffffff' })).toEqual({ border: 'thin', ground: '#ffffff' });
    expect(lookOf(book, { border: 'wide' })).toEqual({ border: 'wide' });
    expect(lookOf(small, { ground: '#ffffff' })).toEqual({ ground: '#ffffff' });
  });

  it('leaves no core element without a word about any part of its look that has a standard', () => {
    for (const { key } of shelf.cards.filter((one) => one.key.startsWith('core/'))) {
      const record = shelf.get(key);
      if (!record) continue;
      const look = lookOf(record, {});
      for (const [name, field] of Object.entries(record.look))
        if (field.kind === 'choice') expect(look[name], `${record.key} ${name}`).toBeTruthy();
    }
  });
});

describe('what a core element holds, before it is there', () => {
  const of = (key: string, fill: object) =>
    holdsOf(shelf.get(`core/${key}`) as ElementRecord, fill as { [name: string]: unknown });

  it('is its owner’s name and their photographs, each once', () => {
    const looks = [
      { photos: ['f_one', 'f_two'] },
      { photos: ['f_two'] },
      { name: 'Red', photos: [] },
    ];
    expect(of('lookbook', { name: 'Marta Lindqvist', looks })).toEqual({
      name: 'Marta Lindqvist',
      pictures: ['f_one', 'f_two'],
      words: ['Red'],
    });
    const pictures = Array.from({ length: 20 }, (_, at) => ({ picture: `f_${at}`, says: 'Sea' }));
    expect(of('photostory', { name: 'Cape', pictures }).pictures).toHaveLength(6);
  });

  it('is what somebody loves, and what they called a recipe or a set', () => {
    expect(of('shelf', { titles: 'Chess\n\nMoss\n' })).toEqual({
      name: '',
      pictures: [],
      words: ['Chess', 'Moss'],
    });
    const items = [{ title: 'Emma', by: 'Jane Austen', words: 'Read it twice' }];
    expect(of('shelf', { items }).words).toEqual(['Emma']);
    expect(of('recipe', { title: 'Lentil soup' }).name).toBe('Lentil soup');
    expect(of('set', { title: 'Sunday', songs: [{ name: 'Blue' }] })).toMatchObject({
      name: 'Sunday',
      words: ['Blue'],
    });
  });

  it('is only the element’s own name while nobody has put anything into it, whatever stands in it by mistake', () => {
    expect(of('lookbook', {}).name).toBe('Look book');
    expect(of('lookbook', { name: 7, looks: 'none' })).toEqual({
      name: 'Look book',
      pictures: [],
      words: [],
    });
  });
});
