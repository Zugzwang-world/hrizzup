import { type Json, type List, newId, type Op, type Thing } from '@hrizzup/page';
import { outsidePlayer } from '@/components/sheet/players.ts';
import { make } from './acts.ts';
import { asLink } from './links.ts';
import { readRows } from './rows.ts';

/** What dropped or pasted words become: a song or film, a link, a list, or words. */
export function fromText(text: string): { thing: Thing; first: Op[] } | null {
  const typed = text.replace(/\r/g, '').trim();
  if (!typed) return null;
  if (!/\s/.test(typed) && /^(https?:\/\/|www\.)/i.test(typed)) {
    const to = asLink(typed);
    if (to) {
      const name = placeName(to);
      return {
        thing: outsidePlayer(to)
          ? make('own/player', { link: to, title: name })
          : make('own/link', { to, says: name }, { as: 'line' }),
        first: [],
      };
    }
  }
  const rows = readRows(typed);
  const short = rows.length >= 3 && rows.every((row) => row.name.length <= 60);
  if (short && !/\n\s*\n/.test(typed)) {
    const list: List = { id: newId('list'), name: '', items: rows.slice(0, 60) };
    return {
      thing: make('own/list', {
        title: '',
        items: { $from: `lists/${list.id}`, as: 'own' },
      } as Json),
      first: [{ do: 'add', in: 'lists', one: list }],
    };
  }
  return { thing: make('own/words', { text: typed.slice(0, 4000) }), first: [] };
}

const placeName = (link: string): string => {
  try {
    return new URL(link).hostname.replace(/^www\./, '') || link;
  } catch {
    return link;
  }
};
