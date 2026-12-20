import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { PublicElement } from '../answer.ts';
import { SAME_AS_MAX } from './elements.ts';
import {
  ACCOUNT_ID,
  contact,
  divider,
  elementId,
  found,
  moon,
  ORIGIN,
  placed,
} from './fixtures.ts';
import { jsonLdText, profileJsonLd } from './jsonld.ts';

/**
 * T30 (docs/design/identity-machine.md, section 13): the structured labels. The object is section 6's exactly, key order included, for each kind
 * of account; `sameAs` holds the profile links only, each once, at most 50, and is left out when there are none; and the text a script
 * element holds has no `<`, `>`, `&` or line separator, which `JSON.parse` turns back into the object.
 */

describe('the object', () => {
  it('is a ProfilePage of a Person for a person, with its keys in section 6’s order', () => {
    const labels = profileJsonLd(found({ elements: [contact(1), moon(2)] }), ORIGIN);
    expect(labels).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: 'https://staging.hrizzup.com/pim',
      dateCreated: '2026-12-19T09:30:00.500Z',
      dateModified: '2026-12-20T05:40:34.190Z',
      mainEntity: {
        '@type': 'Person',
        name: 'Pim Okonkwo-Reyes',
        alternateName: 'pim',
        identifier: ACCOUNT_ID,
        url: 'https://staging.hrizzup.com/pim',
        sameAs: ['https://example.com/shop', 'https://example.com/sketchbook'],
      },
    });
    expect(Object.keys(labels)).toEqual([
      '@context',
      '@type',
      'url',
      'dateCreated',
      'dateModified',
      'mainEntity',
    ]);
    expect(Object.keys(labels.mainEntity)).toEqual([
      '@type',
      'name',
      'alternateName',
      'identifier',
      'url',
      'sameAs',
    ]);
  });

  it.each(['business', 'organisation'])(
    'is an Organization for a %s (LocalBusiness waits)',
    (kind) => {
      const labels = profileJsonLd(found({ account: { kind } }), ORIGIN);
      expect(labels.mainEntity['@type']).toBe('Organization');
    },
  );

  it('names the view’s own address as the page’s url, and the main view’s as the entity’s', () => {
    const labels = profileJsonLd(
      found({ link: { slug: 'repairs', title: 'Repairs', listed: true } }),
      ORIGIN,
    );
    expect(labels.url).toBe('https://staging.hrizzup.com/pim/repairs');
    expect(labels.mainEntity.url).toBe('https://staging.hrizzup.com/pim');
  });

  it('is written for an unlisted view and an unlisted account too: the page is noindex already, so its labels are harmless and consistent', () => {
    const labels = profileJsonLd(
      found({ account: { listed: false }, link: { slug: 'secret', title: null, listed: false } }),
      ORIGIN,
    );
    expect(labels['@type']).toBe('ProfilePage');
    expect(labels.url).toBe('https://staging.hrizzup.com/pim/secret');
  });

  it('has no description, image or @id, and no interaction counts', () => {
    const text = JSON.stringify(profileJsonLd(found({ elements: [contact(1)] }), ORIGIN));
    for (const key of ['description', 'image', '@id', 'interactionStatistic']) {
      expect(text, key).not.toContain(`"${key}"`);
    }
  });

  it('writes the origin it is given: a preview’s and this Mac’s', () => {
    expect(profileJsonLd(found(), 'http://localhost:3000').url).toBe('http://localhost:3000/pim');
    expect(profileJsonLd(found(), 'https://hrizzup-abc.vercel.app').mainEntity.url).toBe(
      'https://hrizzup-abc.vercel.app/pim',
    );
  });
});

describe('sameAs', () => {
  it('holds the profile links only: an address that is not a profile (the email, an ordinary link) is left out', () => {
    const labels = profileJsonLd(found({ elements: [contact(1)] }), ORIGIN);
    expect(labels.mainEntity.sameAs).toEqual([
      'https://example.com/shop',
      'https://example.com/sketchbook',
    ]);
    // The about card's own links are ordinary `link` slots, so they are not the owner's profiles.
    const about = profileJsonLd(found({ elements: [placed(1, 'content/about-me-card')] }), ORIGIN);
    expect(about.mainEntity).not.toHaveProperty('sameAs');
  });

  it('is left out when there are no profile links, and when no element is drawn', () => {
    expect(
      profileJsonLd(found({ elements: [moon(1), divider(2)] }), ORIGIN).mainEntity,
    ).not.toHaveProperty('sameAs');
    expect(profileJsonLd(found({ elements: [] }), ORIGIN).mainEntity).not.toHaveProperty('sameAs');
  });

  it('gives each address once, in the owner’s order, across elements', () => {
    const second = placed(2, 'social/contact-bullet-row-envelope', {
      links: [
        { label: 'again', href: 'https://example.com/shop' },
        { label: 'new', href: 'https://example.com/new' },
      ],
    });
    const labels = profileJsonLd(found({ elements: [contact(1), second] }), ORIGIN);
    expect(labels.mainEntity.sameAs).toEqual([
      'https://example.com/shop',
      'https://example.com/sketchbook',
      'https://example.com/new',
    ]);
  });

  it('holds at most 50, the first 50 distinct, and the words cap does not apply (the HTML shows every element)', () => {
    const elements: PublicElement[] = [];
    for (let n = 0; n < 8; n++) {
      elements.push(
        placed(n + 1, 'social/contact-bullet-row-envelope', {
          links: Array.from({ length: 8 }, (_, index) => ({
            label: `link ${index}`,
            href: `https://example.com/p/${n}-${index}`,
          })),
        }),
      );
    }
    const labels = profileJsonLd(found({ elements }), ORIGIN);
    const same = labels.mainEntity.sameAs ?? [];
    expect(SAME_AS_MAX).toBe(50);
    expect(same).toHaveLength(50);
    expect(new Set(same).size).toBe(50);
    expect(same[0]).toBe('https://example.com/p/0-0');
    expect(same[49]).toBe('https://example.com/p/6-1');
  });

  it('leaves out an element the code does not have and one whose settings are refused', () => {
    const unknown: PublicElement = { ...contact(1), element: 'social/nothing' };
    const refused: PublicElement = {
      ...contact(2),
      id: elementId(2),
      settings: { tokens: {}, slots: { title: 'x', extra: 1 } },
    };
    expect(
      profileJsonLd(found({ elements: [unknown, refused] }), ORIGIN).mainEntity,
    ).not.toHaveProperty('sameAs');
  });
});

describe('the text of the script', () => {
  const NASTY = '</script><script>x</script><!--&';

  it('has no `<`, `>`, `&`, U+2028 or U+2029, and parses back to the very same object', () => {
    const labels = profileJsonLd(
      found({
        account: { display_name: `${NASTY} \u2028 \u2029 end`, username: 'pim' },
        elements: [contact(1)],
      }),
      ORIGIN,
    );
    const text = jsonLdText(labels);
    for (const character of ['<', '>', '&', '\u2028', '\u2029']) {
      expect(text, JSON.stringify(character)).not.toContain(character);
    }
    expect(text).toContain('\\u003c/script\\u003e');
    expect(text).toContain('\\u0026');
    expect(JSON.parse(text)).toEqual(labels);
    expect((JSON.parse(text) as typeof labels).mainEntity.name).toBe(`${NASTY} \u2028 \u2029 end`);
  });

  it('is exactly JSON.stringify for text with none of those characters', () => {
    const labels = profileJsonLd(found(), ORIGIN);
    expect(jsonLdText(labels)).toBe(JSON.stringify(labels));
    expect(jsonLdText({ a: "it's", b: 'quote " and \\ slash' })).toBe(
      JSON.stringify({ a: "it's", b: 'quote " and \\ slash' }),
    );
  });

  it('rendered as a script element holds exactly one `</script>`, the one that closes it', () => {
    const labels = profileJsonLd(found({ account: { display_name: NASTY } }), ORIGIN);
    const html = renderToStaticMarkup(
      createElement('script', {
        type: 'application/ld+json',
        // biome-ignore lint/security/noDangerouslySetInnerHtml: the test of the escaping this is written with
        dangerouslySetInnerHTML: { __html: jsonLdText(labels) },
      }),
    );
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html.match(/<script/g)).toHaveLength(1);
    expect(html.endsWith('</script>')).toBe(true);
    expect(html).not.toContain('<!--');
    const inner = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</script>'));
    expect(JSON.parse(inner)).toEqual(labels);
  });
});
