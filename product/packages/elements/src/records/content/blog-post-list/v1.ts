import type { ElementRecord, Problem } from '../../../contract/types.ts';

export const record = {
  key: 'content/blog-post-list',
  version: 1,
  name: 'Blog post list with tags',
  summary:
    'A terminal-window list of blog posts with dates, excerpts and #tags, plus tag buttons that filter the list.',
  kinds: ['for_visitors'],
  defaultKind: 'for_visitors',
  tokens: {
    '--ik-font': {
      type: 'font',
      label: 'monospace font',
      default: '"Courier New", Courier, monospace',
    },
    '--ik-bg': {
      type: 'colour',
      label: 'window background',
      default: '#0b140d',
    },
    '--ik-text': {
      type: 'colour',
      label: 'main text',
      default: '#c8f5c8',
    },
    '--ik-dim': {
      type: 'colour',
      label: 'dates and excerpts',
      default: '#7fb589',
    },
    '--ik-accent': {
      type: 'colour',
      label: 'title and hover line',
      default: '#ffd447',
    },
    '--ik-tag': {
      type: 'colour',
      label: 'tags and filter buttons',
      default: '#67d6ff',
    },
    '--ik-border': {
      type: 'colour',
      label: 'borders',
      default: '#2d6b3a',
    },
    '--ik-bar-bg': {
      type: 'colour',
      label: 'title bar',
      default: '#1e3a24',
    },
  },
  slots: {
    // Fixed in version 1: the bar's dots, the "$ " before the heading and the cursor after it, the "all" button, the label "Filter posts by tag".
    // The filter buttons come from the posts' tags: "all", then each distinct tag, #tag.
    window_title: {
      kind: 'text',
      label: 'Window title',
      min: 1,
      max: 40,
      default: '~/notes/posts',
    },
    title: {
      kind: 'text',
      label: 'Heading',
      min: 1,
      max: 40,
      default: 'ls -t posts',
    },
    posts: {
      kind: 'list',
      label: 'Posts',
      min: 0,
      max: 20,
      of: {
        kind: 'group',
        label: 'Post',
        fields: {
          date: {
            kind: 'date',
            label: 'Date',
          },
          title: {
            kind: 'text',
            label: 'Title',
            min: 1,
            max: 120,
          },
          href: {
            kind: 'link',
            label: 'Address',
          },
          excerpt: {
            kind: 'long_text',
            label: 'Short excerpt',
            min: 0,
            max: 300,
          },
          tags: {
            kind: 'list',
            label: 'Tags',
            min: 0,
            max: 4,
            of: {
              kind: 'text',
              label: 'Tag',
              min: 1,
              max: 20,
              pattern: 'slug',
            },
          },
        },
      },
      default: [
        {
          date: '2026-11-02',
          title: 'I deleted my own website and got it back in an hour',
          href: '',
          excerpt: 'A tale of one wrong command, a forgotten backup and a very patient cat.',
          tags: ['code', 'life'],
        },
        {
          date: '2026-10-19',
          title: 'Building a radio out of a biscuit tin',
          href: '',
          excerpt:
            'Three diodes, one coil and a signal that sounds like a distant argument in French.',
          tags: ['diy', 'music'],
        },
        {
          date: '2026-09-30',
          title: 'Why this site has no JavaScript (mostly)',
          href: '',
          excerpt: 'Short answer: it loads before you can blink. Long answer: also this.',
          tags: ['code'],
        },
        {
          date: '2026-09-04',
          title: 'Notes from a very small gig',
          href: '',
          excerpt: 'Nine people, one broken amp, and the best encore I have ever heard.',
          tags: ['life', 'music'],
        },
        {
          date: '2026-08-12',
          title: 'The shed project, part 3: the roof I did not plan',
          href: '',
          excerpt: 'Measure twice, cut once, and apologise to the neighbours always.',
          tags: ['diy', 'life'],
        },
      ],
    },
  },
  words: [
    'window_title',
    'title',
    'posts[].date',
    'posts[].title',
    'posts[].excerpt',
    'posts[].tags[]',
  ],
  behaviour: {
    config: [],
  },
  refine: (slots) => {
    const posts = Array.isArray(slots.posts)
      ? (slots.posts as readonly { tags?: readonly string[] }[])
      : [];
    const problems: Problem[] = [];
    posts.forEach((post, i) => {
      const tags = post.tags ?? [];
      if (new Set(tags).size < tags.length)
        problems.push({ path: `slots.posts[${i}].tags`, code: 'rule', rule: 'repeated_tag' });
      // The kit's own filter row marks "show everything" with the tag `all`, so a post's tag `all` would draw two
      // buttons with `data-tag="all"`, one of which shows everything.
      tags.forEach((tag, j) => {
        if (tag === 'all')
          problems.push({
            path: `slots.posts[${i}].tags[${j}]`,
            code: 'rule',
            rule: 'reserved_tag',
          });
      });
    });
    const distinct = new Set(posts.flatMap((post) => post.tags ?? []));
    if (distinct.size > 8)
      problems.push({ path: 'slots.posts', code: 'rule', rule: 'distinct_tags' });
    return problems;
  },
  provenance: 'common-pattern',
  sources: [
    {
      kind: 'seen_on',
      site: 'aywren.com',
      url: 'https://aywren.com/',
      note: 'Vertical list of dated posts, each with title and short excerpt.',
    },
    {
      kind: 'seen_on',
      site: 'bungles.net',
      url: 'https://bungles.net/',
      note: 'Recent list of eight dated posts.',
    },
    {
      kind: 'seen_on',
      site: 'combatbaby.neocities.org',
      url: 'https://combatbaby.neocities.org/',
      note: 'Four dated entries with flower bullets and view-more links.',
    },
    {
      kind: 'seen_on',
      site: 'daliwali.neocities.org',
      url: 'https://daliwali.neocities.org/',
      note: 'Journal as a list of year links from 2009 to the present.',
    },
    {
      kind: 'seen_on',
      site: 'dimden.neocities.org',
      url: 'https://dimden.neocities.org/',
      note: 'Ten dated posts with titles.',
    },
    {
      kind: 'seen_on',
      site: 'koilwood.neocities.org',
      url: 'https://koilwood.neocities.org/',
      note: "'Notes' list of three linked items to music and papers pages.",
    },
  ],
  kit: {
    commit: '08e5b103c4274ad6b484fb1ab665cbbca6f38b04',
    path: 'components/content/blog-post-list',
  },
} as const satisfies ElementRecord;
