import { indiaTime } from '@/lib/console-format.ts';
import type { Told } from './console.ts';
import type { Live } from './live.ts';
import { type Report, readKnowledge } from './package.ts';
import { type Sentence, sentenceOf, sentenceWithId } from './ways.ts';

/**
 * What the brain's console page says, worked out from what the database told, as finished sentences: the page only sets them. Nothing
 * here points at anybody (packages/brain/CHARTER.md, 3.5): whatever rests on fewer than five people is left out, whoever counted.
 */

/** The charter's own sentence (3.4), until the first learnt way is live. */
export const KNOWS_NOTHING = 'I know what we studied, nothing from people yet.';

export type View = {
  isOn: boolean;
  isHeld: boolean;
  standing: string;
  ways: (Sentence & { standsOn: string })[];
  /** Live ways that fewer than five people stand behind. */
  hidden: number;
  struck: { id: string; says: string; since: string }[];
  apart: { number: number; day: string; far: number[] }[];
  reach: string;
  days: { day: string; came: string[]; refused: string[] }[];
  versions: {
    number: number;
    made: string;
    says: string;
    read: string;
    /** Whether an admin can go back to it. */
    isOpen: boolean;
  }[];
};

/** A run that hasn't ended after this long never will: the database lets the next one begin (docs/brain/design.md, section 3). */
const RUN_MS = 5 * 60_000;
const DAYS_SHOWN = 10;
const RUNS_SHOWN = 10;

const REASONS: Readonly<Record<string, string>> = {
  few: 'fewer than three things on the page were made or changed by hand',
  quick: 'the page was made in under two minutes',
  flood: 'too many pages came from one place that day',
  shape: 'the page couldn’t be read',
  off: 'learning was switched off',
  error: 'something went wrong on our side',
};

const dayOf = (moment: string) => indiaTime(moment).split(', ')[0] as string;
const inFives = (many: number) => Math.floor(many / 5) * 5;
/** "at least 10 pages", and "a few pages" for one to four. */
const some = (times: number | null, what: string) =>
  `${times === null ? 'a few' : `at least ${times}`} ${what}`;
const sentence = (text: string) => {
  const line = text.trim();
  return /[.!?]$/.test(line) ? line : `${line}.`;
};
/** Why a version didn't pass, or nothing when its report is gone. */
const whyOf = (report: Report | null) => (report?.why ?? []).map(sentence).join(' ');

function standingOf(told: Told, live: Live, now: number): string {
  if (!told.on) {
    return 'Learning is switched off. Nothing comes in, nothing is learnt, and our written ideas carry on.';
  }
  const lines = [];
  const at = told.versions.find((one) => one.version === live.version);
  if (live.version === null) lines.push('Learning is on.');
  else if (told.held !== null) {
    lines.push(`Learning is on. You went back to version ${live.version}, and it is live.`);
  } else {
    const since = at ? ` since ${indiaTime(at.made_at)}` : '';
    lines.push(`Learning is on, and version ${live.version} is live${since}.`);
  }
  if ((live.knowledge?.ways ?? []).length === 0) lines.push(`It says: “${KNOWS_NOTHING}”`);
  if (told.held !== null) lines.push('Newer versions wait until you press “Go on learning”.');
  const last = told.versions[0];
  if (told.running && told.begun_at) {
    lines.push(
      now - Date.parse(told.begun_at) < RUN_MS
        ? 'It is learning right now.'
        : `The run that began on ${indiaTime(told.begun_at)} never finished. It is tried again after a day, or when you press “Learn now”.`,
    );
  } else if (last && !last.passed) {
    const stays =
      live.version === null ? 'our written ideas carry on alone' : `version ${live.version} stays`;
    const why = whyOf(last.report);
    lines.push(
      `The last run, on ${indiaTime(last.made_at)}, failed its exam, so ${stays}.${why ? ` Why: ${why}` : ''}`,
    );
  }
  return lines.join(' ');
}

function waysOf(live: Live, report: Report | null | undefined) {
  const struck = new Set(live.struck);
  // Only what this code knows has a sentence: a way of newer words would only be a gap.
  const all = readKnowledge(live.knowledge)
    .ways.map(sentenceOf)
    .filter(({ id }) => !struck.has(id))
    .map((one) => ({ ...one, on: report?.ways.find(({ id }) => id === one.id) }));
  const ways = all.flatMap(({ on, ...one }) => {
    const people = inFives(on?.ones ?? 0);
    if (!on || people < 5) return [];
    const standsOn = `At least ${people} people found this by themselves, in ${on.lives} parts of life and on ${on.days} different days.`;
    return [{ ...one, standsOn }];
  });
  return { ways, hidden: all.length - ways.length };
}

function daysOf({ arrivals, refusals }: Told): View['days'] {
  const days = [...new Set([...arrivals, ...refusals].map((one) => one.day))].sort().reverse();
  return days.slice(0, DAYS_SHOWN).map((day) => ({
    day: dayOf(day),
    came: arrivals
      .filter((one) => one.day === day)
      .map(({ kind, times }) => some(times, kind === 'page' ? 'pages' : 'remixes')),
    refused: refusals
      .filter((one) => one.day === day)
      .map(({ why, times }) => `${some(times, 'times')}, because ${REASONS[why] ?? why}`),
  }));
}

function versionOf(
  { version, made_at, passed, stale, report }: Told['versions'][number],
  live: Live,
): View['versions'][number] {
  const isLive = version === live.version;
  const why = whyOf(report);
  const says = !passed
    ? `It failed its exam.${why ? ` Why: ${why}` : ''}`
    : stale
      ? `It passed its exam, but somebody it read has left since, so it can’t come back.${isLive ? ' It is live until the next run, for a day at most.' : ''}`
      : `It passed its exam.${isLive ? ' It is live now.' : ''}`;
  const people = inFives(report?.ones ?? 0);
  const read =
    report === null
      ? ''
      : people < 5
        ? 'Fewer than five people stand behind it.'
        : `It read at least ${inFives(report.records)} pages and remixes by at least ${people} people.`;
  return {
    number: version,
    made: indiaTime(made_at),
    says,
    read,
    isOpen: passed && !stale && !isLive,
  };
}

export function viewOf(told: Told, live: Live, now: number): View {
  const report = told.versions.find((one) => one.version === live.version)?.report;
  return {
    isOn: told.on,
    isHeld: told.held !== null,
    standing: standingOf(told, live, now),
    ...waysOf(live, report),
    struck: told.struck.map(({ way, at }) => ({
      id: way,
      says: sentenceWithId(way)?.says ?? `A way we no longer have words for (${way}).`,
      since: dayOf(at),
    })),
    apart: told.versions
      .filter((one) => (one.report?.apart ?? []).length > 0)
      .slice(0, RUNS_SHOWN)
      .map(({ version, made_at, report: of }) => ({
        number: version,
        day: dayOf(made_at),
        far: (of?.apart ?? []).map((one) => Math.round(one * 100)),
      })),
    reach:
      live.knowledge?.reach === 2
        ? 'It reaches further than usual right now, because pages were growing alike: of every four ideas, two come from another part of life.'
        : 'It reaches as far as usual: of every four ideas, one comes from another part of life.',
    days: daysOf(told),
    versions: told.versions.map((one) => versionOf(one, live)),
  };
}
