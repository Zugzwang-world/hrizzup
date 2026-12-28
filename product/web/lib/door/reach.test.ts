import type { Page } from '@hrizzup/page';
import { describe, expect, it } from 'vitest';
import { reachOf } from './reach.ts';
import { bakery } from './testing.ts';

/** Phone numbers and mail addresses: named for an AI, and put back where it writes their name. */
function pageWith(texts: readonly string[], facts: Page['facts'] = {}): Page {
  const page = bakery();
  const [first] = page.things;
  const things = texts.map((text, i) => ({ ...first, id: `t_reach000${i}`, fill: { text } }));
  return { ...page, line: 'Bread', facts, things } as Page;
}
const backOn = (page: Page, text: string) => {
  const reach = reachOf({ page });
  return reach.bring(reach.hide(text));
};

describe('what an AI reads', () => {
  it.each([
    'Call me on 020 7946 0123',
    'Ring +44 (0)20 7946 0123 after nine',
    '(020) 7946 0123',
    'or (555) 123-4567',
    '555.123.4567',
    '98765 43210',
    'tel:+442079460123',
    'https://wa.me/442079460123',
    '081-234-5678',
  ])('never has a phone number that stands in their words alone: %s', (text) => {
    const { hide } = reachOf({ page: pageWith([text]) });
    expect(hide(text)).toContain('(a phone number)');
    expect(hide(text).replace(/\D/g, '').length).toBeLessThan(4);
    // Nor in a line about something that isn't on the page any more.
    expect(reachOf({ page: pageWith([]) }).hide(text)).toContain('(another phone number)');
  });

  it.each([
    '01.02.2026',
    '2026-12-28',
    'Open 09.00 - 17.00',
    '0.50 1.20 3.00',
    'ISBN 978-0-306-40615-7',
    't_04512398765',
    'https://example.com/item/0123456789',
    'Since 1984, 12 loaves, 3000 people',
  ])('keeps every other number: %s', (text) => {
    expect(reachOf({ page: pageWith([text]) }).hide(text)).toBe(text);
  });

  it.each([
    'https://api.whatsapp.com/send?phone=442079460123',
    'https://api.whatsapp.com/send?text=Hi&phone=%2B442079460123',
    'https://signal.me/#p/+442079460123',
    'https://t.me/+442079460123',
    'viber://chat?number=442079460123',
    'tel:442079460123',
  ])('hides the one in an address that opens a chat, and brings it back: %s', (address) => {
    const page = pageWith([address], { phone: '+44 20 7946 0123' });
    const { hide, bring } = reachOf({ page });
    expect(hide(address)).not.toMatch(/\d{3}/);
    expect(bring(hide(address), { to: address })).toEqual({ ok: address });
  });

  it('tells two addresses apart without showing either', () => {
    const texts = ['Orders: orders@bread.example', 'Jobs: jobs@bread.example.'];
    const page = pageWith(texts, { phone: '020 7946 0123' });
    const { hide } = reachOf({ page });
    const [orders, jobs] = texts.map(hide);
    expect(orders).toMatch(/^Orders: \(mail address [a-z0-9]{2,8}\)$/);
    expect(jobs).toMatch(/^Jobs: \(mail address [a-z0-9]{2,8}\)\.$/);
    expect(orders?.slice(8)).not.toBe(jobs?.slice(6, -1));
    expect(hide('Ring +44 20 7946 0123')).toBe('Ring (their phone)');
  });
});

describe('what comes back', () => {
  it('has the real ones in it again, in whatever order', () => {
    const texts = [
      'Orders: orders@bread.example',
      'Jobs: jobs@bread.example',
      'Ring 0207 946 0123',
    ];
    const page = pageWith(texts, { phone: '020 7946 0123', mail: 'ada@bread.example' });
    for (const text of texts) expect(backOn(page, text)).toMatchObject({ ok: expect.anything() });
    const { hide, bring } = reachOf({ page });
    const [orders, jobs] = texts.map((text) => hide(text).split(': ')[1]);
    expect(
      bring({ to: [`Work here? ${jobs}`, { and: `Bread? ${orders} (THEIR PHONE)` }] }),
    ).toEqual({
      ok: {
        to: ['Work here? jobs@bread.example', { and: 'Bread? orders@bread.example 020 7946 0123' }],
      },
    });
  });

  it('is refused when it names one that is not there', () => {
    const { bring } = reachOf({ page: pageWith([]) });
    for (const name of ['(a mail address)', '(their phone)', '(another phone number)']) {
      expect(bring({ to: `Write to ${name}.` })).toEqual({
        no: expect.stringContaining(`${name} stands for one you aren't told`),
      });
    }
    expect(bring({ to: 'Write to me (by post)', n: 3, no: null })).toEqual({
      ok: { to: 'Write to me (by post)', n: 3, no: null },
    });
  });

  it('is meant by the name it had before, and never guessed between two', () => {
    const texts = [
      'Orders: orders@bread.example',
      'Jobs: jobs@bread.example',
      'Ring 020 7946 0123',
    ];
    const before = reachOf({ page: pageWith(texts) });
    const [, jobs] = texts.map((text) => before.hide(text).split(': ')[1]);
    expect(before.bring('(a mail address)')).toEqual({
      no: expect.stringMatching(
        /There are \(mail address \w+\), \(mail address \w+\), \(a phone number\)\. Write that/,
      ),
    });
    // Meanwhile one address went, and the number became the page's own.
    const now = pageWith(texts.slice(1), { phone: '020 7946 0123' });
    const { bring } = reachOf({ page: now });
    expect(bring(`${jobs} (a phone number)`)).toEqual({ ok: 'jobs@bread.example 020 7946 0123' });
    expect(bring('(mail address zz)')).toHaveProperty('no');
  });

  it('never grows together with a word, where it would be told the next time', () => {
    const { hide, bring } = reachOf({ page: pageWith(['98765 43210']) });
    const { ok } = bring('Call me on(a phone number)today') as { ok: string };
    expect(ok).toBe('Call me on(98765 43210)today'.replace(/[()]/g, ' '));
    expect(hide(ok)).toBe('Call me on (a phone number) today');
  });

  it('knows what they said when they began', () => {
    const page = pageWith([]);
    const { hide, bring } = reachOf({ page, words: 'I bake. Call 020 7946 0123.' });
    expect(hide('Call 020 7946 0123.')).toBe('Call (a phone number).');
    expect(bring('Call (a phone number).')).toEqual({ ok: 'Call 020 7946 0123.' });
  });
});
