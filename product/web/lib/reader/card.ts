import { publicUrl } from './open.ts';
import { decoded, type Said, type Thing, tidy } from './page.ts';

/**
 * What stands on a page, as far as the page itself says so: a song, a film, something for sale, a place, words, a picture. Only a
 * beginning for its owner, who sees all of it and taps what is right; nobody calls it true.
 */
export type Sort = 'song' | 'film' | 'shop' | 'place' | 'words' | 'picture';
export type Card = {
  sort: Sort;
  title: string;
  by?: string;
  words?: string;
  price?: string;
  place?: { words: string; city?: string; country?: string };
  phone?: string;
  /** Seven days from Monday, as a page's own `facts.hours.week`. */
  week?: [string, string][][];
  /** Addresses elsewhere, each picture's best one first. */
  pictures: string[][];
};

const SORTS: [Sort | null, RegExp][] = [
  [
    'song',
    /^(Music(Recording|Album|Release|Playlist)|AudioObject|Podcast(Episode|Series)|Radio(Episode|Series)|Audiobook)$/,
  ],
  ['film', /^(VideoObject|Movie|TV(Series|Episode|Season)|Clip|MovieClip|TVClip|VideoGame)$/],
  ['shop', /^(Product|ProductGroup|ProductModel|IndividualProduct|OnlineStore|OnlineBusiness)$/],
  [
    'words',
    /^(\w*Article|BlogPosting|SocialMediaPosting|Recipe|Book|CreativeWork|Event|\w+Event|Course|Review|Blog)$/,
  ],
  // These say something about the page or about who made it, never what it is about.
  [
    null,
    /^(Web(Page|Site)|\w+Page|BreadcrumbList|ListItem|ItemList|ImageObject|Person|Organization|Corporation|PostalAddress|Offer|AggregateOffer|AggregateRating|Rating|Brand|\w+Action|EntryPoint|Country|City|GeoCoordinates|OpeningHoursSpecification|PropertyValue|MusicGroup|SiteNavigationElement|WPHeader|WPFooter)$/,
  ],
];
const typesOf = (thing: Thing): string[] =>
  [thing['@type']]
    .flat()
    .flatMap((one) => (typeof one === 'string' ? [one.split('/').at(-1) ?? ''] : []));
function sortOf(thing: Thing): Sort | null {
  const types = typesOf(thing);
  for (const [sort, names] of SORTS) if (types.some((type) => names.test(type))) return sort;
  // Every kind of shop, café or office has a name of its own there: what they share is an address.
  return addressOf(thing) ? 'place' : null;
}

/** By `og:type`, for the many pages that say nothing more. */
const TAGGED: [RegExp, Sort][] = [
  [/^music\.|^(song|album)$/, 'song'],
  [/^video\./, 'film'],
  [/^(og:)?product/, 'shop'],
  [/^(place|business\.|restaurant\.|hotel)/, 'place'],
  [/^(article|book|blog)/, 'words'],
];

const LONG = { title: 120, by: 120, words: 500, place: 300, city: 80, phone: 40 } as const;
const MOST_PICTURES = 6;

export function cardOf({ title, tags, links, things }: Said, url: URL): Card {
  const tag = (...names: string[]) => {
    for (const name of names) {
      const [first] = tags.get(name) ?? [];
      if (first) return first;
    }
    return '';
  };
  const type = tag('og:type').toLowerCase();
  const tagged = TAGGED.find(([names]) => names.test(type))?.[1];
  const main = things.find((one) => {
    const sort = sortOf(one);
    // A film that stands in an article is part of it.
    return sort !== null && !(tagged === 'words' && sort !== 'words');
  });
  const business = things.find((one) => addressOf(one));
  const sort = (main && sortOf(main)) ?? tagged ?? (business ? 'place' : 'words');
  const about = main ?? (sort === 'place' ? business : undefined) ?? {};
  const site = tag('og:site_name', 'application-name');
  const called = [
    lineOf(about.name),
    lineOf(about.headline),
    tag('og:title', 'twitter:title', 'title'),
    title,
    site,
    url.hostname.replace(/^www\./, ''),
  ].find((one) => one !== '');
  const card: Card = {
    sort,
    title: short(withoutSite(called ?? '', site), LONG.title),
    pictures: picturesOf([about], tags, links, url),
  };
  const by = [
    about.byArtist,
    about.author,
    about.creator,
    about.director,
    about.brand,
    tag('author', 'article:author', 'music:musician_description', 'twitter:creator'),
    sort === 'words' || sort === 'shop' ? site : '',
  ]
    .map((one) => lineOf(one))
    .find((one) => one !== '' && !/^https?:|^@/.test(one) && one !== card.title);
  if (by) card.by = short(by, LONG.by);
  const words = [
    lineOf(about.description),
    tag('og:description', 'description', 'twitter:description'),
  ].find((one) => one !== '' && one !== card.title);
  if (words) card.words = short(words, LONG.words);
  const price = priceOf(about.offers ?? about);
  if (price) card.price = price;
  // A shop writes its address on every page: it says where the shop is, not that this page is a place.
  const facts = { ...factsOf(business ?? {}), ...factsOf(about) };
  return { ...card, ...facts };
}

/** Words out of whatever shape a page wrote them in. */
function lineOf(value: unknown, deep = 0): string {
  if (deep > 5) return '';
  if (typeof value === 'string') return tidy(decoded(value.replace(/<[^<>]{0,500}>/g, ' ')));
  if (typeof value === 'number') return String(value);
  if (Array.isArray(value)) {
    const lines = value.slice(0, 9).map((one) => lineOf(one, deep + 1));
    return lines.find((one) => one !== '') ?? '';
  }
  if (typeof value === 'object' && value !== null) {
    const thing = value as Thing;
    return lineOf(thing.name ?? thing['@value'] ?? '', deep + 1);
  }
  return '';
}

/** Cut at a word, with a sign that there is more. */
export function short(text: string, most: number): string {
  if (text.length <= most) return text;
  const cut = text.slice(0, most - 1);
  const at = cut.lastIndexOf(' ');
  return `${(at > most / 2 ? cut.slice(0, at) : cut).replace(/[\s,;:.–—-]+$/, '').replace(/[\ud800-\udbff]$/, '')}…`;
}

/** "Rye bread | Mali's Bakery" is the bread's name and the shop's. */
function withoutSite(title: string, site: string): string {
  if (!site || title.length <= site.length) return title;
  const lower = title.toLowerCase();
  if (!lower.endsWith(site.toLowerCase())) return title;
  const [, before = ''] = /^(.*\S)\s*[|–—·•:»-]\s*$/.exec(title.slice(0, -site.length)) ?? [];
  return before || title;
}

function picturesOf(
  about: Thing[],
  tags: Said['tags'],
  links: Said['links'],
  url: URL,
): string[][] {
  const all = [
    ...about.flatMap((one) =>
      [one.image, one.thumbnailUrl, one.photo].flatMap((all) => addressesIn(all)),
    ),
    ...[
      'og:image:secure_url',
      'og:image',
      'og:image:url',
      'twitter:image',
      'twitter:image:src',
    ].flatMap((name) => tags.get(name) ?? []),
    links.get('image_src') ?? '',
  ];
  const found = new Map<string, string>();
  for (const one of all) {
    const at = one && publicUrl(one, url);
    if (!at || found.size >= MOST_PICTURES) continue;
    // The same picture in another size has the same path, unless the path is a program.
    const same = /\.(jpe?g|png|webp|avif|gif)$/i.test(at.pathname)
      ? at.host + at.pathname
      : at.href;
    if (!found.has(same)) found.set(same, at.href);
  }
  return [...found.values()].map((one) => [one]);
}
const addressesIn = (value: unknown, deep = 0): string[] => {
  if (deep > 5) return [];
  if (typeof value === 'string') return [value.trim()];
  if (Array.isArray(value))
    return value.slice(0, MOST_PICTURES).flatMap((one) => addressesIn(one, deep + 1));
  if (typeof value !== 'object' || value === null) return [];
  const { url, contentUrl } = value as Thing;
  return addressesIn(contentUrl ?? url ?? '', deep + 1);
};

function priceOf(offers: unknown): string {
  const [first] = [offers].flat();
  if (typeof first !== 'object' || first === null) return '';
  const { price, lowPrice, priceCurrency, priceSpecification } = first as Thing;
  const spec = [priceSpecification].flat()[0] as Thing | undefined;
  const amount = Number.parseFloat(lineOf(price ?? lowPrice ?? spec?.price));
  const currency = lineOf(priceCurrency ?? spec?.priceCurrency).toUpperCase();
  if (!(amount > 0) || !/^[A-Z]{3}$/.test(currency)) return '';
  try {
    const isRound = Number.isInteger(amount);
    const digits = isRound ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {};
    const says = new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      ...digits,
    }).format(amount);
    return price === undefined && lowPrice !== undefined ? `from ${says}` : says;
  } catch {
    return '';
  }
}

function addressOf(thing: Thing): Card['place'] | null {
  const [address] = [thing.address].flat();
  if (typeof address === 'string') {
    const words = short(lineOf(address), LONG.place);
    return words ? { words } : null;
  }
  if (typeof address !== 'object' || address === null) return null;
  const part = address as Thing;
  const street = lineOf(part.streetAddress);
  const city = short(lineOf(part.addressLocality), LONG.city);
  const country = short(countryOf(lineOf(part.addressCountry)), LONG.city);
  const town = [lineOf(part.postalCode), city].filter(Boolean).join(' ');
  const words = short([street, town].filter(Boolean).join(', '), LONG.place);
  if (!words) return null;
  return { words, ...(city ? { city } : {}), ...(country ? { country } : {}) };
}
const countries = new Intl.DisplayNames('en', { type: 'region' });
const countryOf = (said: string) => {
  try {
    return /^[A-Z]{2}$/i.test(said) ? (countries.of(said.toUpperCase()) ?? said) : said;
  } catch {
    return said;
  }
};

function factsOf(thing: Thing): Pick<Card, 'place' | 'phone' | 'week'> {
  const place = addressOf(thing);
  const phone = lineOf(thing.telephone).replace(/^tel:/i, '');
  const week = weekOf(thing);
  return {
    ...(place ? { place } : {}),
    ...(/^[+\d][\d\s()./-]{4,38}$/.test(phone) ? { phone: short(phone, LONG.phone) } : {}),
    ...(week ? { week } : {}),
  };
}

const DAYS = ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'];
const dayOf = (said: string) =>
  DAYS.indexOf(said.trim().split('/').at(-1)?.slice(0, 2).toLowerCase() ?? '');
const timeOf = (said: unknown): string | null => {
  const [, hour, minute] = /^(\d{1,2}):(\d{2})/.exec(lineOf(said)) ?? [];
  if (!hour || !minute || Number(hour) > 24 || Number(minute) > 59) return null;
  return `${hour.padStart(2, '0')}:${minute}`;
};

/** Both ways of writing them: one entry for days with the same hours, or "Mo-Fr 09:00-17:00". */
function weekOf(thing: Thing): Card['week'] | null {
  const week: [string, string][][] = Array.from({ length: 7 }, () => []);
  const add = (days: number[], opens: string | null, closes: string | null) => {
    if (!opens || !closes || (opens === '00:00' && closes === '00:00')) return;
    const until =
      closes === '00:00' || (opens === '00:00' && closes === '23:59') ? '24:00' : closes;
    for (const day of days) {
      const hours = week[day];
      if (hours && hours.length < 6 && !hours.some(([from]) => from === opens))
        hours.push([opens, until]);
    }
  };
  for (const one of [thing.openingHoursSpecification].flat().slice(0, 60)) {
    if (typeof one !== 'object' || one === null) continue;
    const { dayOfWeek, opens, closes, validFrom, validThrough } = one as Thing;
    // Those of one holiday aren't those of every week.
    if (validFrom !== undefined && validFrom === validThrough) continue;
    add(
      [dayOfWeek]
        .flat()
        .map((day) => dayOf(lineOf(day)))
        .filter((day) => day >= 0),
      timeOf(opens),
      timeOf(closes),
    );
  }
  for (const one of [thing.openingHours].flat().slice(0, 60)) {
    if (typeof one !== 'string') continue;
    const [, days = '', opens, closes] =
      /^([a-z,\s-]+?)\s*(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/i.exec(tidy(one).slice(0, 200)) ??
      [];
    add(days.split(',').flatMap(between), timeOf(opens), timeOf(closes));
  }
  for (const hours of week) hours.sort(([a], [b]) => a.localeCompare(b));
  return week.some((hours) => hours.length > 0) ? week : null;
}
/** "Mo-Fr" as its days. */
function between(said: string): number[] {
  const [from = -1, to = from] = said.split('-').map(dayOf);
  if (from < 0 || to < 0) return [];
  return Array.from({ length: ((to - from + 7) % 7) + 1 }, (_, at) => (from + at) % 7);
}
