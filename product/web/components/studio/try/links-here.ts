import { newCode, newId, switched } from '@hrizzup/page';
import type { Link } from '../calls.ts';

/** The links of a page to try things on, kept in this browser. They can be named and switched like any other, and lead nowhere. */
type Asked = {
  id: string;
  link?: string;
  name?: string;
  show?: string[];
  hide?: string[];
  ends?: string | null;
  off?: boolean;
  renew?: true;
};

const key = (id: string) => `hz-trial-links ${id}`;
const made = (more: Pick<Link, 'name' | 'sort' | 'show' | 'hide' | 'news'>): Link => ({
  id: newId('link'),
  code: more.sort === 'private' ? newCode() : null,
  ends: null,
  off: false,
  made: new Date().toISOString(),
  address: '',
  ...more,
});

function read(id: string): Link[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(key(id)) ?? 'null');
    if (Array.isArray(kept)) return kept as Link[];
  } catch {
    // Whatever stood there can't be read: it begins again.
  }
  return [made({ name: 'My page', sort: 'main', show: [], hide: [], news: 'show' })];
}
const keep = (id: string, links: readonly Link[]) => {
  try {
    localStorage.setItem(key(id), JSON.stringify(links));
  } catch {
    // A browser that keeps nothing: they stand as long as the screen does.
  }
};
export const forgetLinks = (id: string) => localStorage.removeItem(key(id));

export function linksHere(name: string, input: Asked): object | null {
  const { id } = input;
  const links = read(id);
  if (name === 'links.list') {
    keep(id, links);
    return { links };
  }
  const { show = [], hide = [] } = input;
  if (name === 'links.make') {
    const link = made({ name: input.name ?? '', sort: 'private', show, hide, news: 'hide' });
    keep(id, [...links, link]);
    return { link };
  }
  const was = links.find((one) => one.id === input.link);
  if (!was) return null;
  if (name === 'links.off') {
    keep(
      id,
      links.filter((one) => one !== was),
    );
    return {};
  }
  if (name !== 'links.set') return null;
  const { ends = was.ends, off = was.off } = input;
  const link: Link = {
    ...switched(was, { show, hide }),
    ...{ name: input.name ?? was.name, ends, off },
    ...(input.renew ? { code: newCode() } : {}),
  };
  keep(
    id,
    links.map((one) => (one === was ? link : one)),
  );
  return { link };
}
