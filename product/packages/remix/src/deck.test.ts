import { newStops, same } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';
import { applied } from './apply.ts';
import { answered, deal, play } from './deck.ts';
import { unsound } from './fixtures/sound.ts';
import { FILES, TEN } from './fixtures/ten.ts';
import { lostBetween } from './holds.ts';
import { DECK, isActing } from './ideas/cards.ts';
import type { Page } from './page.ts';

const pages = Object.entries(TEN);
const acting = DECK.filter(isActing);
const stated = (page: Page) => [page.name, page.line, page.facts, page.lists];

describe('the deck', () => {
  it('is forty cards, and at least thirty of them do something', () => {
    expect(DECK).toHaveLength(40);
    expect(new Set(DECK.map((card) => card.id)).size).toBe(40);
    expect(new Set(DECK.map((card) => card.says)).size).toBe(40);
    expect(acting.length).toBeGreaterThanOrEqual(30);
    for (const card of DECK) expect(card.says.length, card.says).toBeLessThanOrEqual(60);
  });

  it.each(pages)('%s: whatever is drawn, nothing of theirs is lost', (name, page) => {
    expect(unsound(page, shelf)).toEqual([]);
    const did = new Set<string>();
    for (const card of acting) {
      for (const seed of ['a', 'b', 'c']) {
        const dealt = play(page, shelf, card, seed, { files: FILES });
        if (!dealt) continue;
        did.add(card.id);
        const after = applied(page, dealt.ops);
        expect(unsound(after, shelf), card.id).toEqual([]);
        expect(newStops(page, after, shelf as never), card.id).toEqual([]);
        expect(lostBetween(page, after, shelf), card.id).toEqual([]);
        expect(same(stated(after), stated(page)), card.id).toBe(true);
        expect([...dealt.line].length, dealt.line).toBeLessThanOrEqual(80);
        if (dealt.on)
          expect(
            [...after.things, ...after.bands, ...after.rooms].some((one) => one.id === dealt.on),
            card.id,
          ).toBe(true);
      }
    }
    // even on one line and a name half of the pile does something
    expect(
      did.size,
      `${name}: ${acting.filter((c) => !did.has(c.id)).map((c) => c.id)}`,
    ).toBeGreaterThanOrEqual(17);
  });

  it('on a further page every card changes what is seen there', () => {
    /** Its look, and what stands on that page. */
    const seen = (page: Page, room: string) => {
      const bands = page.bands.filter((one) => one.room === room);
      const things = page.things.filter((one) => bands.some((band) => band.id === one.band));
      return [page.look, page.rooms, page.lists, bands, things];
    };
    for (const [name, page] of pages) {
      const room = { id: 'r_further1', word: 'further', name: 'Further' };
      const [front, ...rest] = page.bands;
      if (!front || !rest.length) continue;
      const far = {
        ...page,
        rooms: [...page.rooms, room],
        bands: [front, ...rest.map((one) => (one.room ? one : { ...one, room: room.id }))],
      } as Page;
      for (const [as, where] of [
        [{ files: FILES, room: room.id }, room.id],
        [{ files: FILES }, ''],
      ] as const)
        for (const card of acting) {
          const dealt = play(far, shelf, card, 'a', as);
          if (!dealt) continue;
          const after = applied(far, dealt.ops);
          expect(same(seen(after, where), seen(far, where)), `${name}: ${card.id}`).toBe(false);
        }
    }
  });

  it('nearly all of them do something on a page with photos, words and a list', () => {
    const page = TEN['a choir'] as Page;
    const idle = acting.filter(
      (card) => !['a', 'b', 'c'].some((seed) => play(page, shelf, card, seed, { files: FILES })),
    );
    expect(idle.map((card) => card.id)).toEqual([]);
  });

  it('the same card comes out differently', () => {
    const page = TEN['a choir'] as Page;
    const once = acting.filter((card) => {
      const ways = Array.from({ length: 12 }, (_, n) =>
        JSON.stringify(play(page, shelf, card, `${n}`, { files: FILES })?.ops),
      );
      return new Set(ways).size < 2;
    });
    expect(once.map((card) => card.id)).toEqual(['inside-out', 'your-day']);
  });

  it('shows every card before one comes again, and never asks twice in a row', () => {
    const page = TEN['a choir'] as Page;
    const shown: string[] = [];
    const asked: number[] = [];
    for (let n = 0; n < 80; n++) {
      const card = deal(page, shelf, { seed: 'hand', shown, files: FILES });
      if (!card) throw new Error('no card');
      if (card.asks) asked.push(n);
      expect(card.asks ? card.ops.length === 0 : card.ops.length > 0).toBe(true);
      shown.push(card.id);
    }
    expect(new Set(shown.slice(0, 40)).size).toBe(40);
    expect(new Set(shown.slice(40)).size).toBe(40);
    expect(shown.slice(0, 40)).not.toEqual(shown.slice(40));
    expect(asked[0]).toBeGreaterThan(2);
    for (const [n, at] of asked.entries())
      if (n) expect(at - (asked[n - 1] as number)).toBeGreaterThan(1);
  });

  it.each(pages)('on %s no card comes again before all that do something there', (_, page) => {
    const shown: string[] = [];
    for (let n = 0; n < 90; n++) {
      const card = deal(page, shelf, { shown, files: FILES });
      expect(card).toBeDefined();
      expect(card?.id).not.toBe(shown.at(-1));
      shown.push(card?.id as string);
    }
    // the pile is as large as what came before the first one came again, and goes round whole each time
    const size = shown.findIndex((id, n) => shown.indexOf(id) < n);
    expect(size).toBeGreaterThan(24);
    const first = [...shown.slice(0, size)].sort();
    const second = shown.slice(size, 2 * size);
    expect(second.length === size ? [...new Set(second)].sort() : first).toEqual(first);
    expect(second).not.toEqual(shown.slice(0, size));
  });

  it('has no card for an empty page', () => {
    const page = TEN['a choir'] as Page;
    expect(deal({ ...page, bands: [], things: [] }, shelf)).toBeUndefined();
  });

  it('lies one thing on another where the card says so, and it stays there when it is turned', () => {
    const lean = DECK.find((card) => card.id === 'lean') as (typeof DECK)[number];
    let looked = 0;
    for (const [name, page] of pages)
      for (const seed of ['a', 'b', 'c']) {
        const card = play(page, shelf, lean, seed, { files: FILES });
        if (!card) continue;
        const next = applied(page, card.ops);
        // the one that is taped, pinned or clipped now
        const over = next.things.find(
          ({ id, tie }) => tie && tie !== page.things.find((was) => was.id === id)?.tie,
        );
        if (!over) continue;
        looked++;
        const box = over.at?.phone;
        expect(box?.r, name).toBeTruthy();
        const under = next.things.some((one) => {
          const it = one.at?.phone;
          if (!it || !box || one === over || one.band !== over.band) return false;
          const across = Math.min(it.x + it.w, box.x + box.w) - Math.max(it.x, box.x);
          const along = Math.min(it.y + it.h, box.y + box.h) - Math.max(it.y, box.y);
          return across > 0 && along > 0;
        });
        expect(under, `${name}, ${seed}`).toBe(true);
      }
    expect(looked).toBeGreaterThan(5);
  });

  it('never lays a note over what is written under a photo', () => {
    const lean = DECK.find((card) => card.id === 'lean') as (typeof DECK)[number];
    let looked = 0;
    for (const [name, page] of pages)
      for (const seed of ['a', 'b', 'c', 'd']) {
        const card = play(page, shelf, lean, seed, { files: FILES });
        const next = card && applied(page, card.ops);
        for (const view of ['phone', 'wide'] as const)
          for (const photo of next?.things ?? []) {
            const box = photo.at?.[view];
            const words = photo.is === 'own/picture' && (photo.fill as { says?: string })?.says;
            if (!box || !words) continue;
            const foot = box.y + box.h * 0.8;
            for (const one of next?.things ?? []) {
              const it = one.at?.[view];
              if (!it || one === photo || one.band !== photo.band) continue;
              if (it.x + it.w <= box.x || it.x >= box.x + box.w || it.y >= box.y + box.h) continue;
              looked++;
              expect(it.y + it.h, `${name}, ${seed}, ${view}`).toBeLessThanOrEqual(foot);
            }
          }
      }
    expect(looked).toBeGreaterThan(5);
  });

  it('says so when a card only shows at night, and points below a photo that fills the screen', () => {
    const day = DECK.find((card) => card.id === 'your-day') as (typeof DECK)[number];
    const page = TEN['a bakery'] as Page;
    expect(play(page, shelf, day, 'x')?.hint).toMatch(/tonight/);
    // a page that is dark by day would never show it
    expect(play(TEN['a band'] as Page, shelf, day, 'x')).toBeUndefined();
    const [first, second] = page.bands;
    const full: Page = {
      ...page,
      bands: page.bands.map((band) => (band === first ? { ...band, way: 'full' } : band)),
    };
    expect(play(full, shelf, day, 'x')?.on).toBe(second?.id);
  });

  it('puts down what somebody wrote on a card that asks, in one step of their own', () => {
    const page = TEN['a bakery'] as Page;
    const asking = (asks: string) => {
      const card = DECK.find((one) => !isActing(one) && one.asks === asks);
      return play(page, shelf, card as (typeof DECK)[number], 'x');
    };
    const wrote = (asks: string, text: string) => {
      const card = asking(asks);
      const got = card && answered(page, shelf, card, text);
      if (!got?.ok) throw new Error(`${asks}: ${got?.says}`);
      expect(got.says).toBe(card?.line);
      return applied(page, got.ops);
    };
    const words = wrote('words', 'We burn the first loaf on purpose.');
    expect(words.things.at(-1)?.fill).toEqual({ text: 'We burn the first loaf on purpose.' });
    const longer = wrote('entry', 'Oat loaf');
    const names = (one: Page) => one.lists.flatMap((list) => list.items.map((item) => item.name));
    expect(names(longer)).toEqual(expect.arrayContaining([...names(page), 'Oat loaf']));
    expect(names(longer)).toHaveLength(names(page).length + 1);
    const photo = asking('photo');
    expect(photo && answered(page, shelf, photo, 'x')).toBeUndefined();
  });

  it('one after another, kept every time, still leaves a page that is theirs', () => {
    for (const [name, start] of pages) {
      let page = start;
      const shown: string[] = [];
      for (let n = 0; n < 40; n++) {
        const card = deal(page, shelf, { seed: name, shown, files: FILES });
        if (!card) break;
        shown.push(card.id);
        const next = applied(page, card.ops);
        expect(unsound(next, shelf), `${name}: ${shown.join(', ')}`).toEqual([]);
        page = next;
      }
      expect(lostBetween(start, page, shelf), name).toEqual([]);
      expect(newStops(start, page, shelf as never), name).toEqual([]);
    }
  });
});
