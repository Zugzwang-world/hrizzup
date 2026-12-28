import type { Transaction } from '@hrizzup/db';
import {
  type Link,
  type Page,
  type Records,
  type Step,
  type Switches,
  shown,
  showsOf,
} from '@hrizzup/page';
import type { SignedIn } from '@/lib/api/context.ts';
import { brainLearns } from '@/lib/env.ts';
import type { PageSort } from '@/lib/studio/store.ts';
import { type Digest, digest, type StepLike } from './package.ts';

/**
 * The one door of the site to the brain's gate (packages/brain/CHARTER.md, chapter 4; docs/brain/design.md, sections 5 and 6): nothing
 * else in the website names the database's calls, and test 2.5 (`gate.test.ts`) keeps it so. Whoever publishes calls it last in the
 * transaction that publishes, so a page can't be taken down in between, and a transaction that is rolled back leaves nothing here.
 *
 * - **It reads what is kept, and works out the rest by itself:** the page as its main link shows it (`shown`), and whether this page is
 *   to be learnt from at all: a closed main link or "Don't learn from my page" means forgetting it. So nobody can offer what the link
 *   hides, or forget to forget.
 * - **Offering never disturbs a publish.** It throws nothing, logs nothing and answers nothing, so there is nothing to show the
 *   publisher. It runs in a savepoint: without one, a call that fails would leave the transaction broken, and Postgres would answer
 *   its `commit` with a quiet rollback.
 * - **A page nobody can read is a page to forget.** When `shown` or `digest` throws, the gate is handed an empty digest. It refuses
 *   that as it refuses every wrong one: what it knew of the page goes, so nothing old outlives what the page shows, and the console
 *   counts it, which is the only sign we get that reading is broken.
 * - **Forgetting may throw,** and must: it is a promise to somebody. The database answers `{gone: false}` when the store was too busy
 *   to take the record out and wrote nothing down; that is a failure like any lock that timed out, so `transaction()` tries the whole
 *   change again, or the person hears that it didn't work. It is never held back, on a preview neither.
 *
 * ## The store's one line
 *
 * Six changes end with `await tellBrain(tx, …)`, last in the store's own transaction (`as(me, …)` in `lib/studio/store-database.ts`,
 * so `auth.uid()` is the publisher, as the database asks): `versions.publish` when it went through, a kept version put live again,
 * `links.set` of the main link, `versions.hide` in both directions, and the switch "Don't learn from my page" (`beside.learn`), either
 * way. Nothing else ever offers. It reads the page as it stands after the change, so all six say the same thing, and it needs of the
 * call only who asks and from where.
 */

/** Who asks, and from where: what only the call knows. */
export type By = {
  /** `signedIn(headers)`. An account of our checks is never learnt from. */
  who: Pick<SignedIn, 'id' | 'testAccount'>;
  /** `visitorOf(headers)` of `lib/social/limits.ts`: a hash that says "the same place" and no more, or null. */
  place: string | null;
  shelf: Records;
};

/** The most steps the store answers at once: every one it keeps. */
const STEPS = 2000;

type Asked = { id: string; owner: Buffer | null };
type LinkKept = {
  sort: Link['sort'];
  show: string[];
  hide: string[];
  new_things: Switches['news'];
  ends_at: string | null;
  off: boolean;
};
type StepKept = {
  n: number;
  who: Step['by']['who'];
  name: string | null;
  undoes: number | null;
  ops: Step['ops'];
  at: string;
};

/** What stands at a page's address with how it came to be, in one trip, or null when nothing does. */
async function standing(tx: Transaction, { id, owner }: Asked) {
  const { rows } = await tx.query<{
    sort: PageSort;
    learn: boolean | null;
    main: LinkKept;
    version: Page;
    steps: StepKept[];
  }>(
    `select p.is ->> 'sort' as sort, (p.is -> 'beside' ->> 'learn')::boolean as learn, l.main, v.is -> 'doc' as version, s.steps
     from (select studio.page_get($1, $2) as is) p
     cross join lateral (select one as main from jsonb_array_elements(studio.links_list($1, $2) -> 'links') one
                         where one ->> 'sort' = 'main') l
     cross join lateral (select studio.page_version($1, $2, (p.is -> 'live' ->> 'v')::integer) as is
                         where not (p.is -> 'live' ->> 'off')::boolean) v
     cross join lateral (select studio.steps_list($1, $2, (v.is ->> 'rev')::bigint + 1, $3, true) -> 'steps' as steps) s`,
    [id, owner, STEPS],
  );
  const [one] = rows;
  if (!one) return null;
  const { sort, learn, main, version, steps } = one;
  return {
    sort,
    version,
    link: {
      show: main.show,
      hide: main.hide,
      news: main.new_things,
      off: main.off,
      ...(main.ends_at === null ? {} : { ends: main.ends_at }),
    },
    steps: steps
      .map(({ n, who, name, undoes, ops, at }) => ({
        n,
        by: { who, ...(name === null ? {} : { name }) },
        ...(undoes === null ? {} : { undoes }),
        ops,
        at,
      }))
      .reverse(),
    learn: learn !== false,
  };
}

/**
 * What strangers see of a page has just changed: the brain learns from the version that is live, or forgets the page. `owner` is this
 * browser's secret as the store hands it to every call of the database.
 */
export async function tellBrain(tx: Transaction, { id, owner, ...by }: Asked & By): Promise<void> {
  const page = await tried(tx, () => standing(tx, { id, owner }));
  await (page ? offerPage(tx, { ...by, ...page, id }) : forgetPage(tx, id));
}

/**
 * Work that may fail without breaking the transaction it stands in: null when it did. The savepoint is left to the `commit`, which comes
 * next: letting it go would be one more trip.
 */
async function tried<T>(tx: Transaction, work: () => Promise<T>): Promise<T | null> {
  try {
    await tx.query('savepoint brain');
    try {
      return await work();
    } catch {
      await tx.query('rollback to savepoint brain');
    }
  } catch {
    // The connection is gone, and the publisher's own `commit` will say so.
  }
  return null;
}

/** Whose it is. Only a person's own pages count: never a gift nobody kept, an example of ours, or an account of our checks. */
type Whose = { who: By['who']; sort: PageSort };

/** What the digest is made from. */
type Made = {
  /** The whole published page, as kept: the gate works out what the main link shows of it. */
  version: Page;
  /** The main link, as the store holds it. */
  link: Switches & Pick<Link, 'off' | 'ends'>;
  /** Every step that is kept, oldest first: all of them its present owner's, since a page that changes hands loses its steps. */
  steps: readonly StepLike[];
  shelf: By['shelf'];
};

/** "Don't learn from my page" is a switch on the publish screen; `false` is a person who said so. */
type Willing = { learn: boolean };

const isTheirOwn = ({ who, sort }: Whose) => sort === 'mine' && !who.testAccount;

const isOpen = ({ off, ends }: Made['link']) => !off && (!ends || Date.parse(ends) > Date.now());

/**
 * What the digest is made from is the page as strangers get it, so that what a link hides is in no digest, not even as a trace. `whole`
 * is asked one thing only: which list a thing is filled from, since `shown` has poured the lists into the things. `off` takes the lines
 * out of those lists that the link keeps back.
 */
function digestOf({ version, link, steps, shelf }: Made, only?: readonly string[]): Digest | null {
  try {
    return digest(shown(version, link, shelf), {
      whole: version,
      off: showsOf(link, version),
      steps,
      mine: 0,
      shelf,
      ...(only ? { only } : {}),
    });
  } catch {
    return null;
  }
}

async function offer(
  tx: Transaction,
  kind: 'page' | 'remix',
  who: string,
  thing: string,
  what: Digest | null,
  place: string | null,
): Promise<void> {
  const values = [kind, who, thing, JSON.stringify(what ?? {}), place];
  await tried(tx, () => tx.query('select brain.offer($1, $2::uuid, $3, $4::jsonb, $5)', values));
}

/**
 * A page was published, or stands again, or its main link changed: the brain learns from what the main link shows of it, or forgets it
 * when that link is closed or its owner said "Don't learn from my page".
 */
export async function offerPage(
  tx: Transaction,
  { id, place, learn, ...page }: Whose & Made & Willing & { id: string; place: By['place'] },
): Promise<void> {
  if (!isTheirOwn(page)) return;
  // Where nothing is learnt, what was known goes all the same: it is of the page as it stood before this change.
  if (!learn || !isOpen(page.link) || !brainLearns()) return forgetPage(tx, id);
  await offer(tx, 'page', page.who.id, id, digestOf(page), place);
}

/**
 * A page's main link is off, it was taken down, or its owner said "Don't learn from my page". It throws when the database couldn't
 * promise that nothing of the page is kept any more (`{gone: false}`), as a lock that ran out does: the change is then tried again.
 */
export async function forgetPage(tx: Transaction, id: string): Promise<void> {
  const { rows } = await tx.query<{ answer: { gone?: boolean } | null }>(
    'select brain.forget($1) as answer',
    [id],
  );
  if (rows[0]?.answer?.gone !== true) throw new StillThere();
}

/** The brain was too busy to forget something. Its code is the one `transaction()` answers by trying again. */
class StillThere extends Error {
  readonly code = '55P03';
  constructor() {
    super('The brain could not forget a page just now');
    this.name = 'StillThere';
  }
}

/**
 * What a remix teaches, made when its maker offers it and kept beside it until an admin says yes: `only` are its things. Null when there
 * is nothing to learn from it, or its maker said "Don't learn from my page".
 */
export function remixDigest({
  only,
  learn,
  ...page
}: Whose & Made & Willing & { only: readonly string[] }): Digest | null {
  return learn && isTheirOwn(page) ? digestOf(page, only) : null;
}

/**
 * An admin said yes to a remix. The database asks once more whether it is an admin who does.
 *
 * **First, in the same transaction, the caller locks the maker's sign-in** (`select … from auth.users where id = … for key share`, inside
 * a function of the market's own) and doesn't call this when it is gone. Otherwise somebody who leaves in that moment leaves a record
 * behind, after everything else of theirs was forgotten.
 */
export async function offerRemix(
  tx: Transaction,
  { id, maker, digest: made }: { id: string; maker: string; digest: Digest | null },
): Promise<void> {
  if (!brainLearns() || made === null) return;
  await offer(tx, 'remix', maker, id, made, null);
}

/** A remix goes, or its maker takes it back. */
export const forgetRemix = forgetPage;
