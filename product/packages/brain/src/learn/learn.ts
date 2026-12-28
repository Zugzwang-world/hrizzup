import { PATTERNS } from '../knowledge/patterns.ts';
import type { Learnt } from '../pattern.ts';
import { MOST_WAYS, toPattern } from '../ways.ts';
import { GOES, type Goes } from '../words.ts';
import { examining } from './exam.ts';
import {
  newestOf,
  type One,
  onesOf,
  type Read,
  reachOf,
  read,
  type Told,
  unlikeOthers,
} from './people.ts';
import { brake, inHundredths, waysOfBook } from './rehearse.ts';
import { atOnce } from './stretches.ts';
import { chanceOn, idOf, sharesOf, type WayKey, wayOf, waysIn } from './ways.ts';

/**
 * Learning, each time from all records, as if for the first time (docs/brain/design.md, section 4). It
 * may answer three things and no more (CHARTER.md, 7.2): which ways there are, how often to offer each,
 * and how far to reach. The same records give the same bytes, in whatever order they come.
 */
export type Knowledge = Pick<Learnt, 'ways' | 'dose' | 'reach'>;

/** What each way stands on, for our console: nothing that rests on fewer than five people. */
export type Report = {
  /** All counts of people and records in fives. */
  records: number;
  ones: number;
  ways: { id: string; ones: number; lives: number; days: number; dose: number }[];
  /** How far apart the newest pages stand, in four windows from old to new. */
  apart: number[];
  reach: 1 | 2;
  /** Why it didn't pass, and why it reaches further. */
  why: string[];
};

const NEW = { ones: 10, lives: 3, days: 5, times: 1.5, luck: Math.log(1000) } as const;
/** Fewer people than this are nobody's business, not even ours. */
const HIDDEN_BELOW = 5;
/** What our own study weighs: as much as twenty people. */
const STUDY = { ones: 20, chance: 5, again: 20, stayed: 17 } as const;
const DOSE = { least: 0.25, most: 3 } as const;

/** What everybody together did with one way. */
type Count = {
  /** Who did it by hand, with the first record of theirs that shows it. */
  did: Map<number, Told>;
  /** What chance would have brought each person. */
  chance: Map<number, number>;
  /** Who had it before they changed their page again, and how much of it is still there. */
  byHand: Map<number, number>;
  fromUs: Map<number, number>;
};

/** Always in the same order, so that the same numbers give the same sum to the last digit. */
const sum = (values: Iterable<number>): number =>
  [...values].sort((a, b) => a - b).reduce((all, one) => all + one, 0);

const isOnlyByHand = (record: Told, of: WayKey): boolean => {
  const by = record.ways.get(of);
  return by === undefined || (by.size === 1 && by.has('hand'));
};

/** The same way stands there still, even when the page's life has moved and near has become far. */
function isStill(record: Told, of: WayKey): boolean {
  return record.ways.has(of) || record.ways.has(`${of.slice(0, -1)}${of.endsWith('1') ? 0 : 1}`);
}

function count(ones: readonly One[]): Map<WayKey, Count> {
  const counts = new Map<WayKey, Count>();
  const countOf = (of: WayKey): Count => {
    const known = counts.get(of);
    if (known) return known;
    const made: Count = { did: new Map(), chance: new Map(), byHand: new Map(), fromUs: new Map() };
    counts.set(of, made);
    return made;
  };
  const shares = sharesOf(
    ones.map(({ records }) => new Set(records.flatMap((one) => [...one.byHand]))),
  );
  ones.forEach((one, i) => {
    // The very same page again is the same throw of the dice, not another one.
    const seen = new Set<string>();
    const records = one.records.filter(({ holds }) => !seen.has(holds) && seen.add(holds));
    const missed = new Map<WayKey, number>();
    const again = { hand: new Map<WayKey, number[]>(), idea: new Map<WayKey, number[]>() };
    for (const record of records) {
      for (const [of, chance] of chanceOn(record.digest, shares)) {
        if (isOnlyByHand(record, of)) missed.set(of, (missed.get(of) ?? 1) * (1 - chance));
      }
      for (const of of record.byHand) {
        const { did } = countOf(of);
        if (isOnlyByHand(record, of) && !did.has(i)) did.set(i, record);
      }
      for (const [of, by] of record.before ? waysIn(record.before) : []) {
        for (const who of ['hand', 'idea'] as const) {
          if (!by.has(who)) continue;
          again[who].set(of, [...(again[who].get(of) ?? []), isStill(record, of) ? 1 : 0]);
        }
      }
    }
    for (const [of, miss] of missed) countOf(of).chance.set(i, 1 - miss);
    // Somebody with several pages is one voice here too: half kept is half a voice.
    for (const [of, stayed] of again.hand) countOf(of).byHand.set(i, sum(stayed) / stayed.length);
    for (const [of, stayed] of again.idea) countOf(of).fromUs.set(i, sum(stayed) / stayed.length);
  });
  return counts;
}

/**
 * How much more one voice counts whose page is unlike the others: up to double, and never so much that
 * one person is more than a tenth of what a way stands on.
 */
export function weightOf(study: number, others: number, unlike: number): number {
  return unlike >= 10 ? 2 : Math.min(2, Math.max(1, (study + others) / (10 - unlike)));
}

function doseOf(of: Count | undefined, unlike: ReadonlySet<number>, study: number): number {
  if (!of) return 1;
  const k = [...of.did.keys()].filter((one) => unlike.has(one)).length;
  const weight = weightOf(study, of.did.size - k, k);
  const weigh = (values: ReadonlyMap<number, number>) =>
    sum([...values].map(([one, value]) => (unlike.has(one) ? weight * value : value)));
  const each = (values: ReadonlyMap<number, unknown>) =>
    weigh(new Map([...values.keys()].map((one) => [one, 1])));
  const kept = (values: ReadonlyMap<number, number>) =>
    (weigh(values) + STUDY.stayed) / (each(values) + STUDY.again) / (STUDY.stayed / STUDY.again);
  const found = (each(of.did) + STUDY.chance) / (weigh(of.chance) + STUDY.chance);
  // Our own idea, taken and kept, is no reason to offer it more; taken off again, it is one to offer it less.
  const dose = found * kept(of.byHand) * Math.min(1, kept(of.fromUs));
  return Math.min(DOSE.most, Math.max(DOSE.least, dose));
}

/** How unlikely it is that chance did this: the logarithm of one in so many. */
export function luckOf(did: number, chance: number): number {
  return did <= chance ? 0 : did * Math.log(did / chance) - (did - chance);
}

const standsOn = (did: Count['did']) => {
  const lives = new Map<Goes, number>();
  const days = new Set<string>();
  for (const { digest, came } of did.values()) {
    const [life] = digest.life;
    if (life) lives.set(life, (lives.get(life) ?? 0) + 1);
    days.add(came);
  }
  return { lives, days: days.size };
};

/**
 * Where a way is at home: up to three parts of life with five people or more. When those are fewer than
 * half of all who do it, it is at home everywhere, and nowhere would it come from far away.
 */
function homeOf(lives: ReadonlyMap<Goes, number>, all: number): Goes[] {
  const many = (life: Goes) => lives.get(life) ?? 0;
  const home = GOES.filter((life) => many(life) >= HIDDEN_BELOW)
    .sort((a, b) => many(b) - many(a))
    .slice(0, 3);
  return sum(home.map(many)) * 2 >= all ? home : [];
}

/** What people found by themselves often enough, the least likely first. */
function found(counts: ReadonlyMap<WayKey, Count>, struck: ReadonlySet<string>) {
  const ours = new Set([...waysOfBook().values()].flat());
  return [...counts]
    .flatMap(([of, { did, chance }]) => {
      const by = sum(chance.values());
      const luck = luckOf(did.size, by);
      const { lives, days } = standsOn(did);
      const goesOn =
        did.size >= NEW.ones &&
        lives.size >= NEW.lives &&
        days >= NEW.days &&
        did.size >= NEW.times * by &&
        luck >= NEW.luck &&
        !ours.has(of) &&
        !struck.has(idOf(of));
      if (!goesOn) return [];
      const way = wayOf(of, homeOf(lives, did.size));
      return way[0] === 'swap' || toPattern(way) ? [{ of, way, luck }] : [];
    })
    .sort((a, b) => b.luck - a.luck || (a.of < b.of ? -1 : 1))
    .slice(0, MOST_WAYS);
}

const inFives = (value: number): number => value - (value % 5);

export type Learned = { knowledge: Knowledge; report: Report; passed: boolean };

/** All of it at once. */
export function learn(records: readonly Read[], struck: readonly string[]): Learned {
  return atOnce(learning(records, struck));
}

/**
 * The same in short stretches: it takes about a second, and between two of them a server can see to
 * whoever else is waiting.
 */
export function* learning(
  records: readonly Read[],
  struck: readonly string[],
): Generator<void, Learned> {
  const told = read(records);
  yield;
  const ones = onesOf(told);
  yield;
  const newest = newestOf(ones);
  const unlike = unlikeOthers(newest);
  yield;
  const { apart, reach } = reachOf(newest);
  const counts = count(ones);
  yield;
  const ways = found(counts, new Set(struck));

  const dose: Record<string, number> = {};
  const give = (id: string, much: number) => {
    if (inHundredths(much) !== 1) dose[id] = inHundredths(much);
  };
  for (const { id, rests } of PATTERNS) {
    const makes = waysOfBook().get(id) ?? [];
    const logs = makes.map((of) => Math.log(doseOf(counts.get(of), unlike, STUDY.ones)));
    const mean = logs.length ? Math.exp(sum(logs) / logs.length) : 1;
    // What the founder said and our rules stand above what people do.
    give(id, rests.some(({ source }) => source === 5) ? Math.max(1, mean) : mean);
  }
  for (const { of } of ways) give(idOf(of), doseOf(counts.get(of), unlike, 0));

  const version = brake({ version: 0, ways: ways.map(({ way }) => way), dose, reach, struck });
  yield;
  const why = yield* examining(version);

  const line = (id: string, makes: readonly WayKey[]) => {
    const did = new Map(makes.flatMap((of) => [...(counts.get(of)?.did ?? [])]));
    if (did.size < HIDDEN_BELOW) return [];
    const { lives, days } = standsOn(did);
    // Three parts of life are said as three: whoever is on the list of learnt ways has them.
    const most = lives.size >= 5 ? inFives(lives.size) : lives.size >= NEW.lives ? NEW.lives : 0;
    return [
      {
        id,
        ones: inFives(did.size),
        lives: most,
        days: inFives(days),
        dose: version.dose[id] ?? 1,
      },
    ];
  };
  const report: Report = {
    records: inFives(records.length),
    ones: inFives(ones.length),
    ways: [
      ...ways.flatMap(({ of }) => line(idOf(of), [of])),
      ...PATTERNS.flatMap(({ id }) => line(id, waysOfBook().get(id) ?? [])),
    ],
    apart: apart.map(inHundredths),
    reach,
    why: [
      ...why,
      ...(reach === 2
        ? ['Newer pages stand closer together three times running: it reaches further.']
        : []),
    ],
  };
  const { ways: kept, dose: doses } = version;
  return { knowledge: { ways: kept, dose: doses, reach }, report, passed: why.length === 0 };
}
