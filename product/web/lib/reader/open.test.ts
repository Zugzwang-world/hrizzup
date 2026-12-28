import { gzipSync } from 'node:zlib';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { type Asked, isPublicPlace, openPublic, publicUrl, Unread } from './open.ts';
import { leadsTo, says, type Web, webHere } from './testing.ts';

describe('an address somebody typed', () => {
  it('is taken as people write it', () => {
    const taken = {
      'mybakery.com': 'https://mybakery.com/',
      ' http://www.mybakery.co.th/menu#bread ': 'https://www.mybakery.co.th/menu',
      'https://bücher.example/a?b=c': 'https://xn--bcher-kva.example/a?b=c',
    };
    for (const [typed, address] of Object.entries(taken))
      expect(publicUrl(typed)?.href).toBe(address);
  });

  it('is never one of a house, a machine, a cloud or another way of speaking', () => {
    for (const typed of [
      '',
      'hello',
      'localhost',
      'https://localhost/',
      'https://router.local/',
      'https://db.internal/',
      'https://metadata.google.internal/computeMetadata/v1/',
      'https://127.0.0.1/',
      'https://169.254.169.254/latest/meta-data/',
      'https://2130706433/',
      'https://0x7f.1/',
      'https://127.1/',
      'https://[::1]/',
      'https://[::ffff:10.0.0.1]/',
      'https://mybakery.com:8443/',
      'https://ada:secret@mybakery.com/',
      'ftp://mybakery.com/',
      'file:///etc/passwd',
      'javascript:alert(1)',
      'data:text/html,hello',
      `https://mybakery.com/${'a'.repeat(2000)}`,
    ])
      expect(publicUrl(typed), typed).toBeNull();
  });
});

it('knows which places are public', () => {
  for (const address of [
    '1.1.1.1',
    '93.184.216.34',
    '172.32.0.1',
    '2606:4700::1111',
    '2a00:1450:4001::1',
  ])
    expect(isPublicPlace(address), address).toBe(true);
  for (const address of [
    '0.0.0.0',
    '10.1.2.3',
    '100.64.0.1',
    '127.0.0.53',
    '169.254.169.254',
    '172.16.0.1',
    '172.31.255.255',
    '192.168.1.1',
    '198.18.0.1',
    '224.0.0.1',
    '255.255.255.255',
    '::',
    '::1',
    '::ffff:10.0.0.1',
    '::ffff:1.1.1.1',
    '64:ff9b::a00:1',
    'fc00::1',
    'fd00:ec2::254',
    'fe80::1',
    'ff02::1',
    '2001:db8::1',
    '2002:a00:1::1',
    'nonsense',
  ])
    expect(isPublicPlace(address), address).toBe(false);
});

describe('opening one', () => {
  let web: Web;
  beforeAll(async () => {
    web = await webHere(['a.example', 'b.example', 'inside.example']);
  });
  afterAll(() => web.away());
  beforeEach(() => {
    web.asked.length = 0;
  });
  const page = (over: Partial<Asked> = {}): Asked => ({
    accept: 'text/html',
    takes: /^text\/html/,
    most: 1000,
    ends: Date.now() + 5000,
    ...over,
  });
  const open = (address: string, over?: Partial<Asked>, ways = web.ways) =>
    openPublic(new URL(address), page(over), ways);
  const why = (work: Promise<unknown>) =>
    work.then(
      () => 'opened',
      (error) => (error instanceof Unread ? error.why : error),
    );

  it('follows it where it leads, three times at most', async () => {
    web.put('a.example/1', leadsTo('/2'));
    web.put('a.example/2', leadsTo('http://b.example/3'));
    web.put('b.example/3', leadsTo('https://a.example/4'));
    web.put('a.example/4', says('here'));
    const opened = await open('https://a.example/1');
    expect(opened).toMatchObject({ url: { href: 'https://a.example/4' } });
    web.put('a.example/round', leadsTo('/round'));
    web.asked.length = 0;
    expect(await why(open('https://a.example/round'))).toBe('away');
    expect(web.asked).toHaveLength(4);
  });

  it('never goes inside: by name, by what a name leads to, or by a redirect', async () => {
    const ways = {
      ...web.ways,
      isPublic: isPublicPlace,
      find: async (host: string) =>
        host === 'inside.example'
          ? [
              { address: '93.184.216.34', family: 4 },
              { address: '10.0.0.7', family: 4 },
            ]
          : [{ address: '127.0.0.1', family: 4 }],
    };
    expect(await why(open('https://inside.example/', {}, ways))).toBe('no-address');
    expect(await why(open('https://a.example/', {}, ways))).toBe('no-address');
    for (const to of [
      'https://169.254.169.254/',
      'https://localhost/',
      'https://a.example:22/',
      'gopher://b.example/',
    ]) {
      web.put('a.example/away', leadsTo(to));
      expect(await why(open('https://a.example/away')), to).toBe('no-address');
    }
    // Checked anew at each redirect, not only at the first address.
    web.put('b.example/in', leadsTo('https://inside.example/'));
    const later = {
      ...web.ways,
      isPublic: (address: string) => address === '127.0.0.1',
      find: async (host: string) => [
        { address: host === 'inside.example' ? '10.0.0.7' : '127.0.0.1', family: 4 },
      ],
    };
    expect(await why(open('https://b.example/in', {}, later))).toBe('no-address');
    expect(web.asked.filter((one) => one.startsWith('inside'))).toEqual([]);
  });

  it('reads no more than it wants, however much there is and however small it is packed', async () => {
    let sent = 0;
    web.put('a.example/endless', (_, response) => {
      response.writeHead(200, { 'content-type': 'text/html' });
      const piece = Buffer.alloc(64 * 1024, 'a');
      const more = () => {
        while (!response.destroyed && sent < 50e6) {
          sent += piece.length;
          if (!response.write(piece)) return void response.once('drain', more);
        }
        response.end();
      };
      more();
    });
    const most = 100_000;
    expect(await open('https://a.example/endless', { most, cut: true })).toMatchObject({
      bytes: { byteLength: most },
    });
    expect(sent).toBeLessThan(20e6);
    expect(await why(open('https://a.example/endless', { most }))).toBe('not-that');
    const bomb = gzipSync(Buffer.alloc(50e6));
    web.put('a.example/bomb', says(bomb, { 'content-encoding': 'gzip' }));
    expect(await open('https://a.example/bomb', { most, cut: true })).toMatchObject({
      bytes: { byteLength: most },
    });
    expect(await why(open('https://a.example/bomb', { most }))).toBe('not-that');
  });

  it('says plainly why it couldn’t', async () => {
    web.put('a.example/login', says('', {}, 403));
    web.put('a.example/broken', says('', {}, 500));
    web.put('a.example/film', says('', { 'content-type': 'video/mp4' }));
    web.put('a.example/odd', says('x', { 'content-encoding': 'zstd' }));
    web.put('a.example/silent', () => undefined);
    web.put('a.example/drops', (request) => request.socket.destroy());
    const other = 'HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: x\r\n\r\n';
    web.put('a.example/other', (request) => void request.socket.write(other));
    expect(await why(open('https://a.example/login'))).toBe('refused');
    expect(await why(open('https://a.example/broken'))).toBe('away');
    expect(await why(open('https://a.example/nothing'))).toBe('away');
    expect(await why(open('https://a.example/film'))).toBe('not-that');
    expect(await why(open('https://a.example/odd'))).toBe('not-that');
    expect(await why(open('https://a.example/drops'))).toBe('away');
    expect(await why(open('https://a.example/other'))).toBe('away');
    expect(await why(open('https://staging.hrizzup.com/ada'))).toBe('refused');
    expect(await why(open('https://a.example/silent', { ends: Date.now() + 200 }))).toBe('slow');
    const nobody = { ...web.ways, find: async () => Promise.reject(new Error('ENOTFOUND')) };
    expect(await why(open('https://a.example/', {}, nobody))).toBe('away');
  });

  it('takes nobody’s word for who they are', async () => {
    const { ca: _, ...ways } = web.ways;
    expect(await why(open('https://a.example/4', {}, ways))).toBe('away');
  });
});
