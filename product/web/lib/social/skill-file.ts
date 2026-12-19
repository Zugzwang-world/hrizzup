import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { STAGING_ORIGIN } from '@/lib/auth-relay.ts';

/**
 * The skill file, the first thing every agent reads (docs/social/agents-design.md, S1 to S6;
 * docs/social/build.md, sections 5 and 7.14): `content/social/skill.md`, made of parts, one for each
 * area of the agents' calls, so people working side by side never edit the same lines. Served at `/skill.md`,
 * always through `servedText`.
 *
 * - **A part** opens with `<!-- part <name>, revision <n>, <yyyy-mm-dd>, check <8 hex> -->`: it is made
 *   at revision 0 and every change raises it by one, with that day's date; `check` is the first 8 hex of
 *   the SHA-256 of its trimmed body, so a part changed without its revision is caught by the file's own test
 *   (never at serving time: a file that is a little off is still served, only an unreadable one is not).
 * - **What is served:** the parts that aren't empty, joined by a blank line, the part lines dropped and
 *   `{{origin}}` filled in with the site's own address (the request's, else staging's), so an agent is
 *   told to send its key to the very site it read this from.
 */

/** The parts, in the order they are served; each area edits only its own. */
export const PART_NAMES = ['basics', 'agents', 'media'] as const;

export type PartName = (typeof PART_NAMES)[number];

/** One part of the file: its line's fields, and its body trimmed. */
export type Part = {
  name: PartName;
  revision: number;
  /** The day it last changed, `yyyy-mm-dd`. */
  date: string;
  /** The check the line says. */
  check: string;
  body: string;
};

const PART_LINE =
  /^<!-- part ([a-z]+), revision (0|[1-9][0-9]*), (\d{4}-\d{2}-\d{2}), check ([0-9a-f]{8}) -->$/;

/** The first 8 hex characters of the SHA-256 of a part's trimmed body: its check. */
export function partCheck(body: string): string {
  return createHash('sha256').update(body.trim(), 'utf8').digest('hex').slice(0, 8);
}

/**
 * The parts of a skill file, in its order. Throws when the file is not made of exactly its parts, once
 * each in order, with nothing before the first part line (a part line anywhere else in the text is a
 * reader's mistake, and an agent must never be handed half a file).
 */
export function parseParts(source: string): Part[] {
  const parts: Part[] = [];
  let current: { head: Omit<Part, 'body'>; lines: string[] } | null = null;
  const close = () => {
    if (current) parts.push({ ...current.head, body: current.lines.join('\n').trim() });
  };
  for (const line of source.split('\n')) {
    const found = PART_LINE.exec(line.trimEnd());
    if (found) {
      close();
      const [, name, revision, date, check] = found;
      current = {
        head: {
          name: name as PartName,
          revision: Number(revision),
          date: date ?? '',
          check: check ?? '',
        },
        lines: [],
      };
    } else if (current) {
      current.lines.push(line);
    } else if (line.trim() !== '') {
      throw new Error('The skill file has text before its first part line');
    }
  }
  close();
  const names = parts.map((part) => part.name);
  if (names.length !== PART_NAMES.length || names.some((name, at) => name !== PART_NAMES[at])) {
    throw new Error(`The skill file's parts are not ${PART_NAMES.join(', ')}, in that order`);
  }
  for (const part of parts) {
    if (Number.isNaN(Date.parse(`${part.date}T00:00:00Z`))) {
      throw new Error(`The skill file's ${part.name} part has a date that is not one`);
    }
  }
  return parts;
}

let held: string | undefined;

/**
 * The skill file's text, read once from its place in the website (a literal path under the working
 * folder, which Vercel traces into the function). Throws when it can't be read.
 */
export function skillSource(): string {
  held ??= readFileSync(path.join(process.cwd(), 'content', 'social', 'skill.md'), 'utf8');
  return held;
}

/** Forgets the text read, so the next call reads the file again (for tests). */
export function resetSkillSource(): void {
  held = undefined;
}

/** The site's own address for what the skill file and a claim link say: the one the request came to, else staging's. */
export function siteOrigin(url: string | undefined): string {
  try {
    return url ? new URL(url).origin : STAGING_ORIGIN;
  } catch {
    return STAGING_ORIGIN;
  }
}

/**
 * What is served (S2): the parts that aren't empty, joined by a blank line, the part lines dropped, and
 * `{{origin}}` filled in. Ends with one new line.
 */
export function servedText(source: string, origin: string): string {
  const body = parseParts(source)
    .filter((part) => part.body !== '')
    .map((part) => part.body)
    .join('\n\n');
  return `${body.replaceAll('{{origin}}', origin)}\n`;
}

/** The first 16 hex characters of the SHA-256 of a text: a version. */
export function versionOf(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16);
}
