import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cardOf } from './card.ts';
import { saidBy } from './page.ts';
import { LASTS_MS, openPicture, readLink, readText } from './read.ts';
import { leadsTo, says, type Web, webHere } from './testing.ts';

/** Kinds of addresses people paste, each written the way its place writes it. The places themselves are played by a server here. */
let web: Web;
beforeAll(async () => {
  web = await webHere([
    'www.youtube.com',
    'youtu.be',
    'vimeo.com',
    'open.spotify.com',
    'spotify.link',
    'soundcloud.com',
    'ada.bandcamp.com',
    'www.example.com',
    'short.example',
    'pictures.example',
  ]);
});
afterAll(() => web.away());
const read = (address: string) => readLink(address, Date.now() + LASTS_MS, web.ways);
const json = (value: unknown) =>
  says(JSON.stringify(value), { 'content-type': 'application/json; charset=utf-8' });
const page = (head: string, body = '') =>
  says(`<!doctype html><html><head>${head}</head><body>${body}</body></html>`);
const facts = (value: unknown) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...(value as object) })}</script>`;

describe('a link', () => {
  it('to a film on YouTube, by its short address and with what follows people around', async () => {
    web.put(
      'www.youtube.com/oembed',
      json({
        title: 'Big Buck Bunny 60fps 4K',
        author_name: 'Blender',
        thumbnail_url: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
      }),
    );
    expect(await read('https://youtu.be/aqz-KE-bpKQ?si=follows-me&t=3')).toEqual({
      sort: 'film',
      title: 'Big Buck Bunny 60fps 4K',
      by: 'Blender',
      to: 'https://youtu.be/aqz-KE-bpKQ?t=3',
      player: 'YouTube',
      pictures: [
        [
          'https://i.ytimg.com/vi/aqz-KE-bpKQ/maxresdefault.jpg',
          'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
        ],
      ],
    });
  });

  it('to a film on Vimeo', async () => {
    web.put(
      'vimeo.com/api/oembed.json',
      json({ title: 'The New Vimeo Player', author_name: 'Vimeo' }),
    );
    expect(await read('vimeo.com/76979871')).toEqual({
      sort: 'film',
      title: 'The New Vimeo Player',
      by: 'Vimeo',
      to: 'https://vimeo.com/76979871',
      player: 'Vimeo',
      pictures: [],
    });
  });

  it('to a song on Spotify, which says on its own page who sings it, and by a short address', async () => {
    const song = '/track/4PTG3Z6ehGkBFwjybzWkR8';
    web.put('spotify.link/abc', leadsTo(`https://open.spotify.com${song}?si=x`));
    web.put(
      'open.spotify.com/oembed',
      json({ title: 'Never Gonna Give You Up', thumbnail_url: 'https://i.scdn.co/image/ab67' }),
    );
    web.put(
      `open.spotify.com${song}`,
      page(
        '<meta property="og:description" content="Rick Astley · Whenever You Need Somebody · Song · 1987"/>',
      ),
    );
    const expected = {
      sort: 'song',
      title: 'Never Gonna Give You Up',
      by: 'Rick Astley',
      to: `https://open.spotify.com${song}`,
      player: 'Spotify',
      pictures: [['https://i.scdn.co/image/ab67']],
    };
    expect(await read(`https://open.spotify.com${song}`)).toEqual(expected);
    expect(await read('https://spotify.link/abc')).toEqual(expected);
  });

  it('to a song on SoundCloud, whose title says who made it a second time', async () => {
    web.put('soundcloud.com/oembed', json({ title: 'Flickermood by Forss', author_name: 'Forss' }));
    expect(await read('https://soundcloud.com/forss/flickermood')).toMatchObject({
      sort: 'song',
      title: 'Flickermood',
      by: 'Forss',
      player: 'SoundCloud',
    });
  });

  it('to a song on Bandcamp, read from its page', async () => {
    web.put(
      'ada.bandcamp.com/track/rye',
      page(
        `<meta property="og:title" content="Rye, by Ada"><meta property="og:type" content="song">
         <meta property="og:site_name" content="Ada">${facts({
           '@type': 'MusicRecording',
           name: 'Rye',
           byArtist: { '@type': 'MusicGroup', name: 'Ada &amp; the Ovens' },
           image: 'https://f4.bcbits.com/img/a1_10.jpg',
         })}`,
      ),
    );
    expect(await read('https://ada.bandcamp.com/track/rye')).toEqual({
      sort: 'song',
      title: 'Rye',
      by: 'Ada & the Ovens',
      to: 'https://ada.bandcamp.com/track/rye',
      pictures: [['https://f4.bcbits.com/img/a1_10.jpg']],
    });
  });

  it('to something for sale', async () => {
    web.put(
      'www.example.com/products/bowl',
      page(
        `<title>Blue bowl – Ada&#39;s Pots</title><meta property="og:site_name" content="Ada's Pots">
         <meta property="og:type" content="product"><meta property="og:image" content="//pictures.example/bowl.jpg?width=1200">
         ${facts({
           '@graph': [
             { '@type': 'WebSite', name: "Ada's Pots" },
             {
               '@type': ['Product'],
               name: 'Blue bowl – Ada&#39;s Pots',
               description: '<p>Thrown by hand.</p> Holds  soup.',
               image: [
                 'https://pictures.example/bowl.jpg?width=400',
                 { '@type': 'ImageObject', url: '/side.png' },
               ],
               offers: { '@type': 'Offer', price: '42.00', priceCurrency: 'EUR' },
             },
           ],
         })}`,
      ),
    );
    expect(await read('www.example.com/products/bowl?utm_source=news&size=2')).toEqual({
      sort: 'shop',
      title: 'Blue bowl',
      by: "Ada's Pots",
      words: 'Thrown by hand. Holds soup.',
      price: '€42',
      to: 'https://www.example.com/products/bowl?size=2',
      pictures: [
        ['https://pictures.example/bowl.jpg?width=400'],
        ['https://www.example.com/side.png'],
      ],
    });
  });

  it('to a place, with where it is and when it is open', async () => {
    web.put(
      'www.example.com/',
      page(
        `<title>Mali's Bakery</title>${facts({
          '@type': 'Bakery',
          name: "Mali's Bakery",
          telephone: '+66 53 123 456',
          address: {
            '@type': 'PostalAddress',
            streetAddress: '12 Rye Street',
            postalCode: '50200',
            addressLocality: 'Chiang Mai',
            addressCountry: 'TH',
          },
          openingHoursSpecification: [
            {
              dayOfWeek: ['https://schema.org/Monday', 'Tuesday'],
              opens: '07:00:00',
              closes: '12:00',
            },
            { dayOfWeek: 'Monday', opens: '13:00', closes: '18:00' },
            { dayOfWeek: 'Friday', opens: '18:00', closes: '02:00' },
            {
              dayOfWeek: 'Sunday',
              opens: '09:00',
              closes: '10:00',
              validFrom: '2026-12-25',
              validThrough: '2026-12-25',
            },
          ],
        })}`,
      ),
    );
    expect(await read('http://www.example.com')).toEqual({
      sort: 'place',
      title: "Mali's Bakery",
      to: 'https://www.example.com/',
      phone: '+66 53 123 456',
      place: { words: '12 Rye Street, 50200 Chiang Mai', city: 'Chiang Mai', country: 'Thailand' },
      week: [
        [
          ['07:00', '12:00'],
          ['13:00', '18:00'],
        ],
        [['07:00', '12:00']],
        [],
        [],
        [['18:00', '02:00']],
        [],
        [],
      ],
      pictures: [],
    });
    web.put(
      'www.example.com/bar',
      page(
        facts({
          '@type': 'BarOrPub',
          name: 'Bar',
          address: 'Under the bridge',
          openingHours: ['Sa-Mo 20:00-24:00', 'We 08:00-09:30'],
        }),
      ),
    );
    const { week, place } = await read('https://www.example.com/bar');
    expect(place).toEqual({ words: 'Under the bridge' });
    expect(week?.map((day) => day.length)).toEqual([1, 0, 1, 0, 0, 1, 1]);
  });

  it('to words, with a film in the middle of them', async () => {
    web.put(
      'www.example.com/story',
      page(
        `<title>How I learned to bake | The Paper</title><meta name="author" content="Ada">
         <meta property="og:type" content="article"><meta property="og:site_name" content="The Paper">
         <meta name="description" content="Eleven loaves, ten of them stones.">
         ${facts({ '@type': 'VideoObject', name: 'A film', thumbnailUrl: 'https://pictures.example/film.jpg' })}`,
      ),
    );
    expect(await read('https://www.example.com/story')).toEqual({
      sort: 'words',
      title: 'How I learned to bake',
      by: 'Ada',
      words: 'Eleven loaves, ten of them stones.',
      to: 'https://www.example.com/story',
      pictures: [],
    });
  });

  it('to a picture', async () => {
    web.put('pictures.example/my_blue-bowl.jpg', says('…', { 'content-type': 'image/jpeg' }));
    expect(await read('https://pictures.example/my_blue-bowl.jpg')).toEqual({
      sort: 'picture',
      title: 'my blue bowl',
      to: 'https://pictures.example/my_blue-bowl.jpg',
      pictures: [['https://pictures.example/my_blue-bowl.jpg']],
    });
  });

  it('to a picture whose name isn’t written the way it should be', async () => {
    for (const [name, title] of [
      ['100%.jpg', '100'],
      ['caf%E9-morning.jpg', 'caf morning'],
    ]) {
      web.put(`pictures.example/${name}`, says('x', { 'content-type': 'image/jpeg' }));
      expect(await read(`https://pictures.example/${name}`)).toMatchObject({ title });
    }
  });

  it('to a place that lets nobody read, also behind a short address: it says so and never asks there', async () => {
    web.put('short.example/a', leadsTo('https://www.instagram.com/ada/'));
    web.asked.length = 0;
    for (const [address, says] of [
      ['https://www.instagram.com/ada/', "Instagram doesn't let us read."],
      ['https://short.example/a', "Instagram doesn't let us read."],
      ['https://maps.app.goo.gl/abc', "Google Maps doesn't let us read."],
      ['https://www.google.co.th/maps/place/Rye', "Google Maps doesn't let us read."],
      ['https://m.facebook.com/ada', "Facebook doesn't let us read."],
      ['https://x.com/ada', "X doesn't let us read."],
      ['https://instagram.com./ada', "Instagram doesn't let us read."],
      ['https://de.linkedin.com/in/ada', "LinkedIn doesn't let us read."],
      ['https://staging.hrizzup.com/ada', 'made on Hrizzup already'],
    ])
      await expect(read(address ?? ''), address).rejects.toThrow(says);
    expect(web.asked).toEqual(['short.example/a']);
  });

  it('to a page that says nothing of itself is still called something', async () => {
    web.put('short.example/bare', says('<p>Hello'));
    expect(await read('short.example/bare')).toMatchObject({
      sort: 'words',
      title: 'short.example',
    });
  });
});

describe('a page', () => {
  it('is read however broken it is, and in the letters it is written in', async () => {
    const odd =
      saidBy(`<!-- <title>No</title> --><TITLE>Bread &amp; Caf&eacute; &#x2014; &bogus;</TITLE>
      <script>var a = '<meta name="description" content="not this">';</script>
      <meta content='It\\'s here' name=Description><meta property="og:title" content="a > b">
      <meta name="description" content="second"><link rel="shortcut icon" href=/a.ico>
      <script type="application/ld+json">{ broken }</script><svg><title>Not this</title></svg>
      <meta name="last" content="never closed`);
    expect(odd.title).toBe('Bread & Café — &bogus;');
    expect(odd.tags.get('description')).toEqual([
      "It\\'s here".replace("\\'s here", '\\'),
      'second',
    ]);
    expect(odd.tags.get('og:title')).toEqual(['a > b']);
    expect(odd.links.get('icon')).toBe('/a.ico');
    expect(odd.things).toEqual([]);
    const thai = Buffer.from('<title>\xa1\xa2</title>', 'latin1');
    web.put('short.example/thai', says(thai, { 'content-type': 'text/html; charset=tis-620' }));
    expect(await read('short.example/thai')).toMatchObject({ title: 'กข' });
  });

  it('can’t steer what its owner sees, and doesn’t hold anybody up', () => {
    const { title } = saidBy('<title>Ada\u202Egnp.\u202C\u0000\n\n  Lovelace\u200B</title>');
    expect(title).toBe('Ada gnp. Lovelace');
    for (const hard of [
      '<'.repeat(2e6),
      '<a '.repeat(6e5),
      '<meta '.repeat(3e5),
      `<title>${'&'.repeat(2e6)}`,
      `<meta ${'a="'.repeat(6e5)}`,
      '</script'.repeat(2e5),
      '<script>'.repeat(2e5),
      `<!--${'-'.repeat(2e6)}`,
      '<a/b=">"'.repeat(2.5e5),
    ]) {
      const began = performance.now();
      saidBy(hard);
      expect(performance.now() - began, hard.slice(0, 9)).toBeLessThan(1500);
    }
    const deep = `<script type="application/ld+json">${'{"@type":"A","a":'.repeat(5000)}1${'}'.repeat(5000)}</script>`;
    expect(saidBy(deep).things.length).toBeLessThanOrEqual(400);
  });

  it('may describe itself as wildly as it likes', () => {
    const called = (value: string) =>
      cardOf(
        saidBy(`<title>Ada</title><script type="application/ld+json">${value}</script>`),
        new URL('https://www.example.com/'),
      ).title;
    const began = performance.now();
    const nested = `${'{"name":'.repeat(20_000)}"x"${'}'.repeat(20_000)}`;
    expect(called(`{"@type":"Product","name":${nested}}`)).toBe('Ada');
    const many = Array.from({ length: 190_000 }, (_, at) => `"${at}":{}`).join();
    expect(called(`{"@type":"Product","name":"Rye",${many}}`)).toBe('Rye');
    const hours = `a${' '.repeat(1e6)}b`;
    expect(
      called(`{"@type":"Bakery","name":"Mali","address":"Rye Street","openingHours":"${hours}"}`),
    ).toBe('Mali');
    expect(performance.now() - began).toBeLessThan(1500);
  });
});

it('words for an element come as they are written, and never from a place that lets nobody read', async () => {
  web.put('www.example.com/run.gpx', says('<gpx/>', { 'content-type': 'application/gpx+xml' }));
  expect(await readText('https://www.example.com/run.gpx', web.ways)).toEqual({
    to: 'https://www.example.com/run.gpx',
    sort: 'data',
    body: '<gpx/>',
  });
  await expect(readText('https://www.instagram.com/ada', web.ways)).rejects.toThrow('Instagram');
  await expect(readText('https://short.example/a', web.ways)).rejects.toThrow('Instagram');
});

it('takes the best picture that is there', async () => {
  web.put('pictures.example/small.jpg', says('small', { 'content-type': 'image/jpeg' }));
  web.put('pictures.example/drawn.svg', says('<svg/>', { 'content-type': 'image/svg+xml' }));
  const ends = Date.now() + 5000;
  const open = async (...all: string[]) =>
    openPicture(
      all.map((one) => `https://pictures.example/${one}`),
      ends,
      web.ways,
    );
  expect(Buffer.from((await open('large.jpg', 'small.jpg')) ?? []).toString()).toBe('small');
  expect(await open('drawn.svg')).toBeNull();
  web.put('pictures.example/large.jpg', says(Buffer.alloc(3e6), { 'content-type': 'image/jpeg' }));
  expect(await open('large.jpg')).toBeNull();
});
