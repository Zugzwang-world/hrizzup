import { describe, expect, it } from 'vitest';
import { checkRecordSettings } from '../contract/check.ts';
import { defaultSettings } from '../contract/samples.ts';
import { records } from './index.ts';

const record = records['content/blog-post-list@1'];

/** A post with the given tags, and nothing else of note. */
const post = (tags: string[], n = 1) => ({
  date: '2026-11-02',
  title: `Post ${n}`,
  href: '',
  excerpt: '',
  tags,
});

const slotsWith = (posts: ReturnType<typeof post>[]) => ({
  ...defaultSettings(record),
  slots: { ...defaultSettings(record).slots, posts },
});

/** T18: the blog's rule, at most 8 distinct tags across its posts. */
describe('the blog\u2019s distinct_tags rule', () => {
  const tags = (n: number): string[] => Array.from({ length: n }, (_, i) => `tag${i + 1}`);

  it('accepts 8 distinct tags across posts', () => {
    const settings = slotsWith([post(tags(4), 1), post(tags(8).slice(4), 2)]);
    expect(checkRecordSettings(record, settings)).toEqual({ ok: true });
  });

  it('refuses 9, naming the rule and the slot', () => {
    const settings = slotsWith([post(tags(4), 1), post(tags(8).slice(4), 2), post(['tag9'], 3)]);
    expect(checkRecordSettings(record, settings)).toEqual({
      ok: false,
      problems: [{ path: 'slots.posts', code: 'rule', rule: 'distinct_tags' }],
    });
  });

  it('counts distinct tags, so the same tag on every post is one', () => {
    const settings = slotsWith(Array.from({ length: 20 }, (_, i) => post(['a', 'b', 'c', 'd'], i)));
    expect(checkRecordSettings(record, settings)).toEqual({ ok: true });
  });

  it('refuses a tag repeated within one post, naming the rule and the post\u2019s tags', () => {
    const settings = slotsWith([
      post(['a', 'b'], 1),
      post(['a', 'b', 'a'], 2),
      post(['c', 'c'], 3),
    ]);
    expect(checkRecordSettings(record, settings)).toEqual({
      ok: false,
      problems: [
        { path: 'slots.posts[1].tags', code: 'rule', rule: 'repeated_tag' },
        { path: 'slots.posts[2].tags', code: 'rule', rule: 'repeated_tag' },
      ],
    });
  });

  it('accepts the same tag on different posts, and says both rules when both are broken', () => {
    expect(
      checkRecordSettings(record, slotsWith([post(['a', 'b'], 1), post(['a', 'b'], 2)])),
    ).toEqual({ ok: true });
    const both = slotsWith([post(['a', 'a'], 1), post(tags(4), 2), post(tags(8).slice(4), 3)]);
    expect(checkRecordSettings(record, both)).toEqual({
      ok: false,
      problems: [
        { path: 'slots.posts[0].tags', code: 'rule', rule: 'repeated_tag' },
        { path: 'slots.posts', code: 'rule', rule: 'distinct_tags' },
      ],
    });
  });

  it('accepts no posts and posts with no tags', () => {
    expect(checkRecordSettings(record, slotsWith([]))).toEqual({ ok: true });
    expect(checkRecordSettings(record, slotsWith([post([])]))).toEqual({ ok: true });
  });

  it('says a slot\u2019s own problem first, and the rule only when every slot passes', () => {
    const bad = { ...post(tags(4)), title: '' };
    const settings = slotsWith([bad, post(tags(8).slice(4), 2), post(['tag9'], 3)]);
    expect(checkRecordSettings(record, settings)).toEqual({
      ok: false,
      problems: [{ path: 'slots.posts[0].title', code: 'too_short' }],
    });
  });
});
