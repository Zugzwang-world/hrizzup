import {
  type Band,
  clean,
  emptyPage,
  type Json,
  newId,
  type Page,
  type Switches,
  type Thing,
} from '@hrizzup/page';
import { type Random, random } from '@hrizzup/page/testing';

/** A word that stands once on the page, and the keys that all have to be on for anybody to see it; `null`: nobody ever does. */
export type Token = { says: string; needs: readonly string[] | null };

/**
 * A page with a hundred things in every way a band has, three further pages, lists, facts, links, a gift and elements of the shelf.
 * Every word on it is one nobody else uses, so a test can say of any answer which of them are in it.
 */
export function fullPage(seed: number): { page: Page; tokens: Token[] } {
  const r: Random = random(seed);
  const tokens: Token[] = [];
  const token =
    (needs: Token['needs']) =>
    (what: string, more: readonly string[] = []) => {
      const says = `${what}${r.id('', 10)}`;
      tokens.push({ says, needs: needs && [...needs, ...more] });
      return says;
    };
  const always = token([]);
  const never = token(null);
  const many = <T>(count: number, make: (i: number) => T) =>
    Array.from({ length: count }, (_, i) => make(i));
  const phone = `+66${many(9, () => r.whole(1, 9)).join('')}`;
  tokens.push({ says: phone, needs: ['facts/phone'] });
  // The same number as people type it: in the middle of a sentence, after another one, right behind a word.
  const [one, two, three] = [phone.slice(-9, -7), phone.slice(-7, -4), phone.slice(-4)];
  const ways = [' ', '-', '–', '.', '\u202f', ''].map((sep) => `0${[one, two, three].join(sep)}`);
  for (const says of ways) tokens.push({ says, needs: ['facts/phone'] });
  const typed = ways[0] as string;
  const inThai = typed.replace(/\d/g, (digit) => String.fromCodePoint(0xe50 + Number(digit)));
  tokens.push({ says: inThai, needs: ['facts/phone'] });
  const hours = '10.00-18.00';

  const lists = many(4, () => {
    const id = r.id('l_', 8);
    return {
      id,
      name: never('listname'),
      items: many(6, () => {
        const item = r.id('i_', 8);
        const say = token([`${id}/${item}`]);
        return {
          id: item,
          name: say('item'),
          note: say('note'),
          price: say('p', ['prices']),
          ...(r.chance(0.5) ? { when: say('when') } : {}),
          ...(r.chance(0.5) ? { link: `https://${say('itemlink')}.example/` } : {}),
        };
      }),
    };
  });
  const rooms = many(3, () => {
    const id = r.id('r_', 8);
    const word = r.id('w', 10);
    tokens.push({ says: word, needs: [id] });
    return { id, word, name: token([id])('room') };
  });
  // An address made from a name with the number in it goes with the number.
  const [first] = rooms;
  if (first) {
    tokens.push({ says: `${first.word}-${ways[1]}`, needs: [first.id, 'facts/phone'] });
    first.name = `${first.name} ${typed}`;
    first.word = `${first.word}-${ways[1]}`;
  }
  const bands: Band[] = ['', ...rooms.map((room) => room.id)].flatMap((room) =>
    (['one', 'side', 'grid', 'strip', 'list', 'full', 'free'] as const).map((way, i) => {
      const id = r.id('b_', 8);
      const isHidden = i === 5 && room !== '';
      const say = isHidden ? never : token([id, room].filter((key) => key !== ''));
      return {
        id,
        room,
        way,
        ...(i % 2 === 0 ? { title: say('title') } : {}),
        ...(isHidden ? { hidden: true as const } : {}),
      };
    }),
  );
  type Say = ReturnType<typeof token>;
  type Made = Pick<Thing, 'is'> & Partial<Thing> & { fill: { [key: string]: Json } };
  /** What stands in a line of a thing alone, which has a key of its own. */
  const lines = (
    count: number,
    id: string,
    say: Say,
    make: (say: Say) => { [key: string]: Json },
  ) =>
    many(count, () => {
      const item = newId('item');
      return { ...make((what, more = []) => say(what, [`${id}/${item}`, ...more])), id: item };
    });
  const fills: ((say: Say, id: string) => Made)[] = [
    (say) => ({ is: 'own/words', fill: { text: say('words') } }),
    (say) => ({
      is: 'own/title',
      // What it held as a link before it became a title stays its owner's.
      fill: {
        text: say('big'),
        under: say('under'),
        note: never('leftover'),
        to: { $from: 'facts/phone', as: 'link' },
      },
      back: { words: never('back') },
    }),
    (say) => ({
      is: 'own/link',
      fill: { to: `https://${say('to')}.example/`, says: say('says'), note: say('about') },
      does: { open: `https://wa.me/${say('chat', ['reach'])}` },
    }),
    (say) => ({
      is: 'own/list',
      fill: { title: say('head'), items: { $from: `lists/${r.one(lists).id}`, as: 'own' } },
    }),
    (say, id) => ({
      is: 'own/list',
      fill: {
        title: say('head'),
        items: lines(3, id, say, (own) => ({ name: own('typed'), price: own('tp', ['prices']) })),
      },
    }),
    () => ({ is: 'own/links', fill: { links: { $from: 'facts/links' } } }),
    (say, id) => ({
      is: 'own/links',
      fill: {
        links: lines(2, id, say, (own) => ({
          to: `mailto:${own('typedmail', ['reach'])}@a.example`,
          says: own('writeto', ['reach']),
        })),
      },
    }),
    (say) => ({ is: 'own/facts', fill: { title: say('factshead') } }),
    (say) => ({
      is: 'own/link',
      fill: { says: say('callme', ['facts/phone']), to: { $from: 'facts/phone', as: 'link' } },
    }),
    (say) => ({
      is: 'own/words',
      fill: {
        text: `${say('before')} ${hours} / ${[...ways, inThai].join(' / ')} ${say('call')}${ways.at(-1)}, https://t.me/${say('telegram', ['reach'])} ${say('after')}`,
      },
    }),
    (say, id) => ({
      is: 'small/everything-on-offer',
      fill: {
        offers: lines(3, id, say, (own) => ({
          name: own('offer'),
          price: own('o', ['prices']).slice(0, 12),
          was: own('', ['prices']),
        })),
      },
    }),
    (say) => ({
      is: 'small/everything-on-offer',
      fill: {
        words: { footer: say('footer') },
        offers: { $from: `lists/${r.one(lists).id}`, as: 'offers' },
      },
    }),
    (say, id) => ({
      is: 'small/whos-awake',
      fill: {
        people: lines(2, id, say, (own) => ({
          name: own('sleeper'),
          tel: own('tel', ['reach']),
          write: own('writeat', ['reach']),
        })),
      },
    }),
    (say) => ({
      is: 'own/day',
      fill: {
        day: '2026-12-28',
        title: say('day'),
        text: say('happened'),
        place: say('where'),
        people: say('whom'),
      },
    }),
  ];
  const things: Thing[] = many(100, (i) => {
    const band = bands[i % bands.length] as Band;
    const id = newId('thing');
    const isHidden = i % 13 === 0;
    const isSeen = !isHidden && band.hidden !== true;
    const say = isSeen ? token([id, band.id, band.room].filter((key) => key !== '')) : never;
    const made = (fills[i % fills.length] as (typeof fills)[number])(say, id);
    return {
      ...made,
      id,
      band: band.id,
      ver: 1,
      look: {},
      ...(band.way === 'free'
        ? {
            at: {
              phone: { x: 24, y: 40 + 90 * Math.floor(i / bands.length), w: 340, h: 80, r: 0 },
            },
          }
        : {}),
      ...(i % 9 === 0 && !made.does ? { does: { open: r.one(rooms).id } } : {}),
      ...(i % 11 === 0
        ? { from: { page: never('frompage'), remix: never('fromremix'), by: say('fromby') } }
        : {}),
      ...(isHidden ? { hidden: true as const } : {}),
    };
  });
  const mail = `${token(['facts/mail'])('mail')}@a.example`;
  const page = clean({
    ...emptyPage('business', always('name')),
    line: `${always('line')} ${typed} ${mail}`,
    facts: {
      loves: [never('loves')],
      for: [never('for')],
      phone,
      mail,
      place: {
        words: token(['facts/place'])('street'),
        city: never('city'),
        country: never('country'),
      },
      hours: {
        zone: 'Asia/Bangkok',
        week: [[['07:00', '16:00']], [], [], [], [], [], []],
        note: token(['facts/hours'])('hoursnote'),
      },
      links: many(4, () => {
        const id = r.id('u_', 8);
        const say = token([`links/${id}`]);
        return { id, to: `https://${say('linkto')}.example/`, says: say('linksays') };
      }),
      song: { link: `https://${never('song')}.example/`, title: never('songtitle') },
    },
    gift: {
      to: never('receiver'),
      from: token(['gift'])('giver'),
      words: never('giftwords'),
      day: '2026-11-11',
    },
    lists,
    rooms,
    bands,
    things,
  });
  return { page, tokens };
}

/** Of these words, those a link must never show, read off its switches the plain way and not with the code that is being looked at. */
export function hiddenBy(link: Switches, tokens: readonly Token[]): string[] {
  const isPrivate = link.news === 'hide';
  const isOff = (key: string): boolean => {
    if (link.hide.includes(key)) return true;
    if (/^facts\/(?:phone|mail|place)$/.test(key) && link.hide.includes('reach')) return true;
    if (link.show.includes(key)) return false;
    // A room or a band stands there with what is in it, and a line with its list: those are left to the rest of the check.
    return key === 'gift' || (isPrivate && /^(?:t_[^/]*$|facts\/|links\/)/.test(key));
  };
  return tokens.filter(({ needs }) => needs === null || needs.some(isOff)).map((one) => one.says);
}
