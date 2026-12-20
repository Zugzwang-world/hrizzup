import { describe, expect, it } from 'vitest';
import { records } from '../records/index.ts';
import { hostOk, linkOk, linkRel, normaliseLink, schemesOf } from './links.ts';
import { longestSettings } from './samples.ts';

const long = (length: number, start: string): string => start + 'a'.repeat(length - start.length);

/** A host name of exactly `length` characters: three labels of 63, then letters. */
const hostOf = (length: number): string =>
  `${'a'.repeat(63)}.${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(length - 192)}`;

/** T10: link addresses (data-model.md section 4.9, made exact). */
describe('linkOk', () => {
  it.each([
    'https://example.com/',
    'https://example.com/a?b=c#d',
    'http://xn--bcher-kva.example/',
    `https://${'a'.repeat(63)}.example/`,
    `https://${hostOf(253)}/`,
    'https://sub.domain.example.co.uk/a%20b',
    'https://example.com:8080/',
    'mailto:roar@gummysaurus.example',
    'mailto:first.last+tag@example.com',
    `mailto:${'w'.repeat(64)}@example.com`,
    'tel:+44-20-7946-0000',
    'tel:0123456789',
    'tel:+1.555.0100',
  ])('accepts %s', (value) => {
    expect(linkOk(value)).toBe(true);
  });

  it("accepts the contact card's longest email sample, 261 characters", () => {
    const record = records['social/contact-bullet-row-envelope@1'];
    const email = longestSettings(record).slots.email as string;
    expect(email).toHaveLength(261);
    expect(linkOk(email, { schemes: ['mailto'], max: 261 })).toBe(true);
  });

  it.each([
    ['javascript:alert(1)', 'a script'],
    ['JavaScript:alert(1)', 'a script in capitals'],
    [' javascript:alert(1)', 'a script after a space'],
    ['java\tscript:alert(1)', 'a script with a tab'],
    ['https://example.com', 'not canonical (no path)'],
    ['https://EXAMPLE.com/', 'not canonical (upper case)'],
    ['HTTPS://example.com/', 'a scheme in capitals'],
    ['https://example.com:443/', 'not canonical (the default port)'],
    ['https://user:pw@example.com/', 'a name and password'],
    ['https://user@example.com/', 'a name'],
    ['https://127.0.0.1/', 'an IPv4 address'],
    ['https://0x7f.1/', 'an IPv4 address in another form'],
    ['https://2130706433/', 'an IPv4 address as one number'],
    ['https://[::1]/', 'an IPv6 address'],
    ['https://localhost/', 'localhost'],
    ['https://a.localhost/', 'a name under localhost'],
    ['https://printer.local/', 'a .local name'],
    ['https://x.internal/', 'an .internal name'],
    ['https://router.home.arpa/', 'an .arpa name'],
    ['https://intranet/', 'a single label'],
    ['https://example.com./', 'a trailing dot'],
    [`https://${'a'.repeat(64)}.example/`, 'a host label of 64 characters'],
    [`https://${hostOf(254)}/`, 'a host name of 254'],
    ['https://-a.example/', 'a label starting with a hyphen'],
    ['https://a-.example/', 'a label ending with a hyphen'],
    ['https://a.b/', 'a one-letter last label'],
    ['https://example.123/', 'a last label of digits'],
    ['data:text/html,x', 'a data address'],
    ['file:///etc/passwd', 'a file address'],
    ['ftp://example.com/', 'an ftp address'],
    ['//example.com/', 'a protocol-relative address'],
    ['/a', 'a relative address'],
    ['#top', 'a fragment alone'],
    [' https://example.com/', 'a leading space'],
    ['https://example.com/ ', 'a trailing space'],
    ['https://exa mple.com/', 'a space inside'],
    ['mailto:a@b.example?bcc=c', 'a mailto with a query'],
    ['mailto:a?bcc=x@y.example', 'a mailto with a hidden copy'],
    ['mailto:a#b@y.example', 'a mailto with a fragment'],
    ['mailto:.a@y.example', 'a local part starting with a dot'],
    ['mailto:a.@y.example', 'a local part ending with a dot'],
    ['mailto:a..b@y.example', 'a local part with two dots in a row'],
    ['mailto:a%40b@c.example', 'a mailto with a percent'],
    ['mailto:a,b@c.example', 'a mailto with two addresses'],
    ['mailto:a@b.example,c@d.example', 'a mailto with a second address'],
    [`mailto:${'w'.repeat(65)}@example.com`, 'a 65-character local part'],
    ['mailto:a@localhost', 'a mailto to localhost'],
    ['mailto:a@b.localhost', 'a mailto under localhost'],
    ['mailto:', 'a mailto with nothing'],
    ['mailto:a@', 'a mailto with no host'],
    ['mailto:a@b', 'a mailto to one label'],
    ['mailto:a@b@c.example', 'a mailto with two at signs'],
    ['tel:abc', 'a phone number of letters'],
    ['tel:+', 'a phone number of nothing'],
    ['tel:1', 'a phone number too short'],
    ['tel:+1 555 0100', 'a phone number with spaces'],
    ['tel:+1555;ext=1', 'a phone number with an extension'],
    ['', 'an empty address (a field holds that for "not set")'],
  ])('refuses %s: %s', (value) => {
    expect(linkOk(value)).toBe(false);
  });

  it('refuses an address over 2,048 characters, or over the field\u2019s own maximum', () => {
    expect(linkOk(long(2048, 'https://example.com/'))).toBe(true);
    expect(linkOk(long(2049, 'https://example.com/'))).toBe(false);
    expect(linkOk(long(100, 'https://example.com/'), { max: 99 })).toBe(false);
    expect(linkOk(long(99, 'https://example.com/'), { max: 99 })).toBe(true);
  });

  it('holds an address to the schemes its field allows', () => {
    expect(linkOk('mailto:a@b.example', { schemes: ['https'] })).toBe(false);
    expect(linkOk('https://example.com/', { schemes: ['mailto'] })).toBe(false);
    expect(linkOk('http://example.com/', { schemes: ['https'] })).toBe(false);
    expect(linkOk('tel:+441234567', { schemes: ['tel'] })).toBe(true);
  });

  it('lets a profile link be https or http only', () => {
    expect(schemesOf({ kind: 'profile_link' })).toEqual(['https', 'http']);
    expect(linkOk('https://example.com/me', { kind: 'profile_link' })).toBe(true);
    expect(linkOk('mailto:a@b.example', { kind: 'profile_link' })).toBe(false);
    expect(linkOk('tel:+441234567', { kind: 'profile_link', schemes: ['tel'] })).toBe(false);
  });

  it('refuses what is not a string', () => {
    expect(linkOk(undefined as unknown as string)).toBe(false);
  });
});

describe('hostOk', () => {
  it('takes a public domain name and nothing else', () => {
    expect(hostOk('example.com')).toBe(true);
    expect(hostOk('xn--bcher-kva.example')).toBe(true);
    expect(hostOk('a.example.xn--p1ai')).toBe(true);
    expect(hostOk('localhost')).toBe(false);
    expect(hostOk('127.0.0.1')).toBe(false);
    expect(hostOk('Example.com')).toBe(false);
    expect(hostOk('')).toBe(false);
    expect(hostOk('a..example')).toBe(false);
    expect(hostOk('.example')).toBe(false);
  });
});

describe('normaliseLink', () => {
  it('gives the canonical form for the editor and the API to store', () => {
    expect(normaliseLink('https://EXAMPLE.com')).toBe('https://example.com/');
    expect(normaliseLink('  https://example.com/a  ')).toBe('https://example.com/a');
    expect(normaliseLink('http://bücher.example/')).toBe('http://xn--bcher-kva.example/');
    expect(normaliseLink('MAILTO:a@b.example')).toBe('mailto:a@b.example');
    expect(normaliseLink('mailto:a@Example.com')).toBe('mailto:a@example.com');
    expect(normaliseLink('Mailto:First.Last@EXAMPLE.ORG')).toBe('mailto:First.Last@example.org');
    expect(normaliseLink('TEL:+441234567')).toBe('tel:+441234567');
  });

  it('gives an address that then passes linkOk, a capital in its host or not', () => {
    for (const typed of [
      'mailto:a@Example.com',
      'MAILTO:a@EXAMPLE.COM',
      '  mailto:A@b.Example  ',
    ]) {
      const normal = normaliseLink(typed) as string;
      expect(linkOk(normal), `${typed} -> ${normal}`).toBe(true);
    }
    expect(linkOk('mailto:a@Example.com')).toBe(false);
  });

  it('gives null for anything else, and judges nothing itself', () => {
    expect(normaliseLink('javascript:alert(1)')).toBeNull();
    expect(normaliseLink('//example.com/')).toBeNull();
    expect(normaliseLink('not an address')).toBeNull();
    expect(normaliseLink('')).toBeNull();
    expect(normaliseLink('https://')).toBeNull();
    expect(normaliseLink('https://localhost')).toBe('https://localhost/');
    expect(linkOk(normaliseLink('https://localhost') as string)).toBe(false);
  });
});

describe('linkRel', () => {
  it('says a profile link is the page owner\u2019s, and every address a person\u2019s', () => {
    expect(linkRel({ kind: 'profile_link' })).toBe('me ugc noopener');
    expect(linkRel({ kind: 'link' })).toBe('ugc noopener');
    expect(linkRel({})).toBe('ugc noopener');
  });
});
