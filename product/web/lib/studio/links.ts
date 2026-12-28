import type { Link } from '@hrizzup/page';

/** A link as its owner reads it, with the whole address, ready to be copied: empty while there is none. */
export const linkSeen = (link: Link, origin: string, name: string | null) => ({
  ...link,
  code: link.code ?? null,
  ends: link.ends ?? null,
  off: link.off ?? false,
  address:
    link.sort === 'private'
      ? `${origin}/link/${link.code}`
      : name === null
        ? ''
        : `${origin}/${name}`,
});
