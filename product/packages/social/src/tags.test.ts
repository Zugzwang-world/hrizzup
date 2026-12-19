import { describe, expect, it } from 'vitest';
import { checkedTags, isValidTag, MAX_TAG_BYTES, MAX_TAGS_PER_RESPONSE } from './tags.ts';

describe('edge tags', () => {
  it('are checked: no commas, spaces, control characters, or 256 bytes or more', () => {
    expect(isValidTag('health')).toBe(true);
    expect(isValidTag('')).toBe(false);
    expect(isValidTag('a,b')).toBe(false);
    expect(isValidTag('a b')).toBe(false);
    expect(isValidTag('a\nb')).toBe(false);
    expect(isValidTag('a\u0000b')).toBe(false);
    expect(isValidTag(5)).toBe(false);
    expect(isValidTag('x'.repeat(MAX_TAG_BYTES))).toBe(true);
    expect(isValidTag('x'.repeat(MAX_TAG_BYTES + 1))).toBe(false);
    // A header value is bytes: only printable ASCII, so no non-ASCII character is a tag, however short.
    expect(isValidTag('あ'.repeat(85))).toBe(false);
    expect(isValidTag('tag:caf\u00e9')).toBe(false);
    expect(isValidTag('tag:\u0000')).toBe(false);
    expect(isValidTag('tag:\u007f')).toBe(false);
    expect(isValidTag('!"#$%&\'()*+-./:;<=>?@[\\]^_`{|}~09azAZ')).toBe(true);
  });

  it('come at most 8 to a response, with no repeats', () => {
    const eight = Array.from({ length: MAX_TAGS_PER_RESPONSE }, (_, i) => `tag:t${i}`);
    expect(checkedTags(eight)).toEqual(eight);
    expect(() => checkedTags([...eight, 'tag:t9'])).toThrow(RangeError);
    expect(checkedTags(['health', 'auth-settings', 'health'])).toEqual(['health', 'auth-settings']);
    // Repeats don't count towards the 8.
    expect(checkedTags([...eight, ...eight])).toEqual(eight);
    expect(() => checkedTags(['tag:a,tag:b'])).toThrow(TypeError);
  });
});
