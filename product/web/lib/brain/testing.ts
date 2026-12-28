import type { Told } from './console.ts';
import type { Live } from './live.ts';
import { type LearntWay, type Report, wayId } from './package.ts';

/** An invented brain for the tests: nobody published anything of this. */

export const NOW = Date.parse('2026-12-28T12:00:00Z');

export const WAYS: LearntWay[] = [
  ['beside', 'dated', 'map', 1, ['music', 'travel and roads']],
  ['band', 'picture', 'full', 0, ['food and drink']],
  ['pour', 'dated', 'clock or counter', 0, []],
];
export const idOf = (at: number) => wayId(WAYS[at] as LearntWay);

export const report = (more: Partial<Report> = {}): Report => ({
  records: 90,
  ones: 70,
  ways: [
    { id: idOf(0), ones: 25, lives: 4, days: 12, dose: 1.2 },
    { id: idOf(1), ones: 40, lives: 5, days: 20, dose: 1.4 },
    { id: idOf(2), ones: 15, lives: 3, days: 9, dose: 1 },
  ],
  apart: [0.44, 0.43, 0.41, 0.41],
  reach: 1,
  why: [],
  ...more,
});

const version = (
  number: number,
  day: string,
  more: Partial<Told['versions'][number]> = {},
): Told['versions'][number] => ({
  version: number,
  made_at: `2026-12-${day}T03:30:00.123456+00:00`,
  passed: true,
  stale: false,
  report: report(),
  ...more,
});

export const told = (more: Partial<Told> = {}): Told => ({
  on: true,
  held: null,
  running: false,
  begun_at: '2026-12-28T03:29:58+00:00',
  versions: [
    version(4, '28'),
    version(3, '27', {
      passed: false,
      report: report({ why: ['Two ideas of the same kind followed each other'] }),
    }),
    version(2, '26'),
    version(1, '25', { stale: true, report: null }),
  ],
  arrivals: [
    { day: '2026-12-28', kind: 'page', times: 10 },
    { day: '2026-12-28', kind: 'remix', times: null },
    { day: '2026-12-26', kind: 'page', times: null },
  ],
  refusals: [
    { day: '2026-12-28', why: 'few', times: null },
    { day: '2026-12-27', why: 'quick', times: 5 },
  ],
  struck: [],
  ...more,
});

export const live = (more: Partial<Live> = {}): Live => ({
  version: 4,
  knowledge: { ways: WAYS, dose: { [idOf(0)]: 1.2 }, reach: 1 },
  struck: [],
  due: false,
  keep: 600,
  ...more,
});

/** The site's Redis, in memory. */
export function redisInMemory() {
  const held = new Map<string, unknown>();
  const calls: unknown[][] = [];
  return {
    held,
    calls,
    async get(key: string) {
      calls.push(['get', key]);
      return (held.get(key) ?? null) as never;
    },
    async set(key: string, value: unknown, options?: { nx?: boolean }) {
      calls.push(['set', key, options]);
      if (options?.nx && held.has(key)) return null as never;
      held.set(key, JSON.parse(JSON.stringify(value)));
      return 'OK' as never;
    },
  };
}

/** The brain learns on staging, and not where a test runs. */
export function onStaging(stub: (name: string, value: string) => unknown): void {
  stub('VERCEL', '1');
  stub('VERCEL_TARGET_ENV', 'staging');
}
