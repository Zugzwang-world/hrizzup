import type { FileFacts, Json } from '@hrizzup/page';

/** Reads a thing's fill and look without trusting them: what isn't there or isn't what it should be is simply not there. */
export type Read = {
  text: (key: string) => string;
  number: (key: string, or: number) => number;
  yes: (key: string, or: boolean) => boolean;
  one: <const T extends string>(key: string, of: readonly T[], or: T) => T;
  list: (key: string) => (Read & { id: string })[];
  file: (key: string) => FileFacts | undefined;
};

const isGroup = (value: Json | undefined): value is { [key: string]: Json } =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function read(value: Json | undefined, files: Readonly<Record<string, FileFacts>>): Read {
  const from: { [key: string]: Json } = isGroup(value) ? value : {};
  return {
    text: (key) => {
      const found = from[key];
      return typeof found === 'string' ? found : typeof found === 'number' ? String(found) : '';
    },
    number: (key, or) => {
      const found = from[key];
      return typeof found === 'number' && Number.isFinite(found) ? found : or;
    },
    yes: (key, or) => (typeof from[key] === 'boolean' ? (from[key] as boolean) : or),
    one: (key, of, or) => of.find((name) => name === from[key]) ?? or,
    list: (key) => {
      const found = from[key];
      if (!Array.isArray(found)) return [];
      return found.filter(isGroup).map((item, at) => ({
        ...read(item, files),
        id: typeof item.id === 'string' ? item.id : String(at),
      }));
    },
    file: (key) => {
      const found = from[key];
      return typeof found === 'string' ? files[found] : undefined;
    },
  };
}
