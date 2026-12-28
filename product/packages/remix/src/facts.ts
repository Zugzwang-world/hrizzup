import { isPlainObject } from './apply.ts';
import { type Desk, No } from './desk.ts';
import { weekIn } from './hours.ts';
import { type Done, type MovesAs, needed, orSay, short, told } from './means.ts';
import { linkIn, settle } from './settle.ts';
import { noted, pageWords } from './things.ts';
import type { MoveOf } from './vocabulary.ts';

const FACT_SAYS: Record<MoveOf<'fact'>['fact'], string> = {
  name: 'Wrote down the name',
  line: 'Wrote the line under the name',
  for: 'Wrote down what people come for',
  loves: 'Wrote down what they love',
  hours: 'Wrote down the hours',
  place: 'Wrote down the place',
  phone: 'Wrote down the phone number',
  mail: 'Wrote down the mail address',
  link: 'Wrote down a link',
  song: 'Wrote down the song',
};

const linkOf = (said: unknown) => (typeof said === 'string' ? linkIn(said) : undefined);

export function fact(desk: Desk, one: MoveOf<'fact'>, as: MovesAs): Done {
  if (!told(one.said, as)) {
    throw new No(
      'shape',
      'A fact needs "said": their own words it comes from. If they haven’t said it, ask them.',
    );
  }
  const { facts } = desk.page;
  const says = FACT_SAYS[one.fact];
  const text = (max: number, name: string = one.fact) =>
    String(orSay(settle({ kind: 'text', max }, one.to, name)));
  const raw = isPlainObject(one.to) ? one.to : {};
  switch (one.fact) {
    case 'name':
    case 'line':
      return pageWords(desk, one.fact, one.to);
    case 'for':
    case 'loves': {
      const most = one.fact === 'for' ? 3 : 12;
      if (typeof one.to !== 'string' && !Array.isArray(one.to)) {
        throw new No('shape', `“${one.fact}” takes words with commas between them.`);
      }
      const said = Array.isArray(one.to)
        ? one.to.slice(0, 40)
        : one.to.slice(0, 2000).split(/[,;\n]/);
      const all = said
        .map((v) => String(orSay(settle({ kind: 'text', max: 60 }, v, one.fact))))
        .filter(Boolean);
      desk.set(`facts/${one.fact}`, [...new Set(all)].slice(0, most));
      return { says, ...noted(all.length > most ? `Only the first ${most} are kept.` : undefined) };
    }
    case 'hours': {
      const week = weekIn(raw.week ?? raw.hours ?? one.to);
      if (!week) {
        throw new No(
          'shape',
          'I can’t read these hours for sure. Say them like "Mon-Fri 07:00-16:00, Sat 08:00-12:00, Sun closed", with 04:00 or 4 pm where 4 could be either. Anything else goes into "note".',
        );
      }
      const zone = [raw.zone, facts.hours?.zone, as.zone].find(
        (z) => typeof z === 'string' && isZone(z),
      ) as string | undefined;
      if (!zone)
        throw new No(
          'shape',
          'Say the time zone too: {"week":"Mon-Fri 7-16","zone":"Asia/Bangkok"}.',
        );
      const note =
        typeof raw.note === 'string'
          ? String(orSay(settle({ kind: 'text', max: 200 }, raw.note, 'note')))
          : facts.hours?.note;
      desk.set('facts/hours', { zone, week, ...(note ? { note } : {}) });
      return { says };
    }
    case 'place': {
      const words = needed(raw.words ?? raw.address ?? one.to, 200, 'place');
      const more: Record<string, string> = {};
      for (const name of ['city', 'country'] as const) {
        const value = raw[name];
        if (typeof value === 'string' && value)
          more[name] = String(orSay(settle({ kind: 'text', max: 80 }, value, name)));
      }
      const map = typeof raw.map === 'string' ? linkIn(raw.map) : undefined;
      const before = { ...facts.place };
      const gone = (['city', 'country', 'map'] as const).filter(
        (name) => before[name] && !more[name] && !(name === 'map' && map),
      );
      desk.set('facts/place', { words, ...more, ...(map ? { map } : {}) });
      return {
        says,
        ...noted(
          gone.length
            ? `What stood there before went with the old address: ${gone.map((name) => `${name} “${short(String(before[name]))}”`).join(', ')}. Say it again if it still holds.`
            : undefined,
        ),
      };
    }
    case 'phone': {
      const phone = text(40).replace(/^tel:/, '');
      if (!/^\+?[\d\s().-]{4,40}$/.test(phone)) throw new No('shape', 'That isn’t a phone number.');
      desk.set('facts/phone', phone);
      return { says };
    }
    case 'mail': {
      const mail = text(200).replace(/^mailto:/i, '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail))
        throw new No('shape', 'That isn’t a mail address.');
      desk.set('facts/mail', mail);
      return { says };
    }
    case 'link': {
      const to = linkOf(raw.to ?? raw.link ?? raw.url ?? one.to);
      if (!to)
        throw new No(
          'shape',
          'A link begins with https://. Give it as {"to":"https://…","says":"Instagram"}.',
        );
      const had = facts.links ?? [];
      if (had.length >= 20) throw new No('full', 'There can be 20 links.');
      const name = typeof raw.says === 'string' && raw.says ? raw.says : hostOf(to);
      const saying = needed(name, 80, 'says');
      const same = had.find((l) => l.to === to);
      if (same) desk.set(`facts/links/${same.id}/says`, saying);
      else desk.do({ do: 'add', in: 'facts/links', one: { id: desk.name('k'), to, says: saying } });
      return { says };
    }
    case 'song': {
      const link = linkOf(raw.link ?? raw.to ?? raw.url ?? one.to);
      if (!link)
        throw new No('shape', 'A song needs its link: {"link":"https://…","title":"…","by":"…"}.');
      const title = needed(raw.title ?? 'A song', 120, 'title');
      const by =
        typeof raw.by === 'string' && raw.by
          ? String(orSay(settle({ kind: 'text', max: 120 }, raw.by, 'by')))
          : undefined;
      // the same song with another title is still by the same people
      const same = facts.song?.link === link ? facts.song : undefined;
      desk.set('facts/song', {
        ...same,
        link,
        title: raw.title || !same ? title : same.title,
        ...(by ? { by } : {}),
      });
      return { says };
    }
  }
}

const hostOf = (link: string) => {
  try {
    const url = new URL(link);
    return url.hostname.replace(/^www\./, '') || url.pathname;
  } catch {
    return link;
  }
};
const isZone = (zone: string): boolean => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
};
