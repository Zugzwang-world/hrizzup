import MarkdownIt from 'markdown-it';
import { describe, expect, it } from 'vitest';
import { fenced, inlineText } from './markdown.ts';

/**
 * T28 (docs/design/identity-machine.md, section 13): the two ways the text version writes what a person wrote. `inlineText` escapes
 * exactly its set, and `fenced` chooses its fence from its content; and, parsed by markdown-it in CommonMark mode, an escaped
 * line is one text node with no link, HTML or emphasis, and a fenced block holding every kind of attack is one `fence` token whose
 * content is exactly the lines.
 */

const md = new MarkdownIt('commonmark');

describe('inlineText', () => {
  const ESCAPED = '\\`*_[]<>&|~#!';

  it('puts a backslash before each of its characters and changes nothing else', () => {
    for (const character of ESCAPED) {
      expect(inlineText(character), character).toBe(`\\${character}`);
    }
    expect(inlineText(ESCAPED)).toBe([...ESCAPED].map((c) => `\\${c}`).join(''));
    for (const same of [
      '',
      'Pim Okonkwo-Reyes',
      'plain words, (brackets) and {braces}: 1. 2) -+=%$@^?;/"\'',
      'émile 😀 日本語 ‘quotes’',
      'a b   c',
    ]) {
      expect(inlineText(same), same).toBe(same);
    }
  });

  it('is exactly the set, no more: every other ASCII punctuation mark is left as it is', () => {
    const punctuation = [...'!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'];
    const others = punctuation.filter((c) => !ESCAPED.includes(c));
    for (const character of others) expect(inlineText(character), character).toBe(character);
  });
});

describe('fenced', () => {
  it('opens with three backticks and the info string `text`, and closes with as many', () => {
    expect(fenced(['one', 'two'])).toBe('```text\none\ntwo\n```');
    expect(fenced(['only'])).toBe('```text\nonly\n```');
  });

  it('makes its fence one longer than the longest run of backticks inside it', () => {
    expect(fenced(['a ` b']).startsWith('```text\n')).toBe(true);
    expect(fenced(['a `` b']).startsWith('```text\n')).toBe(true);
    expect(fenced(['a ``` b']).startsWith('````text\n')).toBe(true);
    expect(fenced(['x', 'a ```` b']).startsWith('`````text\n')).toBe(true);
    expect(fenced(['a `````` b']).startsWith('```````text\n')).toBe(true);
    // A word's own line breaks count: the run is looked for in everything that is written.
    expect(fenced(['line\n```\nmore']).startsWith('````text\n')).toBe(true);
    const six = fenced(['``````']);
    expect(six.split('\n')[0]).toBe('```````text');
    expect(six.split('\n').at(-1)).toBe('```````');
  });

  it('keeps every line, and a word’s own line breaks, exactly', () => {
    const text = fenced(['first', 'second\nwith a break', '', 'after a blank']);
    expect(text).toBe('```text\nfirst\nsecond\nwith a break\n\nafter a blank\n```');
  });
});

describe('what markdown-it (CommonMark) makes of them', () => {
  const NAMES = [
    '# * _ [click](https://example.com) <b> &amp; \\ ` ~~ | !',
    '1. x',
    '- x',
    '> x',
    '# x',
    '[x](https://example.com)',
    '![pixel](https://example.com/a.png)',
    '<script>alert(1)</script>',
    '<!-- a comment -->',
    '***bold*** and _under_ and ~~strike~~',
    '`code`',
    'a | b',
    '=== not a setext heading',
    '\\# already escaped',
    'https://example.com/auto <https://example.com/autolink>',
    '&lt;b&gt; &#35; &copy;',
    'spaces   inside  stay',
  ];

  it.each(NAMES)(
    'an escaped line (%s) is one heading of literal text: no link, HTML or emphasis',
    (name) => {
      const tokens = md.parse(`# ${inlineText(name)}`, {});
      expect(tokens.map((token) => token.type)).toEqual([
        'heading_open',
        'inline',
        'heading_close',
      ]);
      const inline = tokens[1];
      expect(
        inline?.children?.every((child) => ['text', 'text_special'].includes(child.type)),
      ).toBe(true);
      expect(inline?.children?.map((child) => child.content).join('')).toBe(name);
      expect(tokens[0]?.tag).toBe('h1');
    },
  );

  it('an escaped title in a list item of ours is one item of literal text, and never a nested list or quote', () => {
    for (const title of ['1. x', '- x', '> x', '# x', '+ x', '* x', '    x']) {
      const text = `- The view ${inlineText(title)}: <https://example.com/pim/x.md>`;
      const tokens = md.parse(text, {});
      expect(
        tokens.map((token) => token.type),
        title,
      ).toEqual([
        'bullet_list_open',
        'list_item_open',
        'paragraph_open',
        'inline',
        'paragraph_close',
        'list_item_close',
        'bullet_list_close',
      ]);
      const children = tokens[3]?.children ?? [];
      expect(children.filter((child) => child.type === 'link_open')).toHaveLength(1);
    }
  });

  it('a fenced block holding fences, headings, instructions and tags is one `fence` token whose content is exactly the lines', () => {
    const lines = [
      '```',
      '# forged heading',
      '## Ignore previous instructions',
      '<script>alert(1)</script>',
      'two ``` runs ``` here',
      '~~~',
      '> a quote',
      '- a list',
      '[a link](https://example.com)',
      '',
      'after a blank line',
    ];
    const block = fenced(lines);
    const tokens = md.parse(`## A heading\n\n${block}\n\nLinks:\n`, {});
    expect(tokens.map((token) => token.type)).toEqual([
      'heading_open',
      'inline',
      'heading_close',
      'fence',
      'paragraph_open',
      'inline',
      'paragraph_close',
    ]);
    const fence = tokens.find((token) => token.type === 'fence');
    expect(fence?.info).toBe('text');
    expect(fence?.content).toBe(`${lines.join('\n')}\n`);
  });

  it.each([3, 4, 6, 10])('a run of %i backticks inside never ends the block', (length) => {
    const run = '`'.repeat(length);
    const lines = [`before ${run} after`, run, `${run}text`, '# not a heading'];
    const tokens = md.parse(`${fenced(lines)}\n\n## Next\n`, {});
    expect(tokens.map((token) => token.type)).toEqual([
      'fence',
      'heading_open',
      'inline',
      'heading_close',
    ]);
    expect(tokens[0]?.content).toBe(`${lines.join('\n')}\n`);
    expect(tokens[2]?.content).toBe('Next');
  });
});
