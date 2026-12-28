import type { Metadata } from 'next';
import { Charter } from '@/components/console/brain/charter.tsx';
import { Examples } from '@/components/console/brain/examples.tsx';
import { Press } from '@/components/console/brain/press.tsx';
import { Facts, Frame } from '@/components/console/social/frame.tsx';
import { CHARTER } from '@/lib/brain/charter.ts';
import { readConsole } from '@/lib/brain/console.ts';
import { type Example, examplesOf } from '@/lib/brain/examples.ts';
import { learntOf } from '@/lib/brain/live.ts';
import { type View, viewOf } from '@/lib/brain/view.ts';
import { goBackAction, learnAction, strikeAction, switchAction } from './actions.ts';

export const metadata: Metadata = {
  title: 'The brain',
  robots: { index: false, follow: false },
};

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

const ROWS = 'mt-4 divide-y divide-line border-y border-line';
const Note = ({ children }: { children: React.ReactNode }) => (
  <p className="mt-2 max-w-3xl text-muted">{children}</p>
);

/** So many ways show their examples as pictures too: a page of a hundred ways would be a hundred pictures. */
const WITH_PICTURES = 10;

function Ways({
  isOn,
  ways,
  hidden,
  struck,
  examples,
}: View & { examples: Record<string, Example[]> }) {
  return (
    <Part title="New ways it found">
      <Note>
        Ways of putting a page together that many people found by themselves. It offers them to
        others as one more possibility. The examples are on pages we made up: none is anybody’s
        page.
      </Note>
      {ways.length === 0 ? (
        <p className="mt-4">{isOn ? 'None yet.' : 'None while learning is switched off.'}</p>
      ) : (
        <ul className={ROWS} data-testid="brain-ways">
          {ways.map((way, at) => (
            <li key={way.id} className="min-w-0 py-4">
              <p className="font-medium break-words">{way.says}</p>
              <p className="break-words">Because: {way.why}</p>
              <Facts>{way.standsOn}</Facts>
              <Examples list={examples[way.id] ?? []} pictures={at < WITH_PICTURES} />
              <Press
                action={strikeAction}
                sends={{ way: way.id, struck: 'yes' }}
                label="Yes, strike it"
                waits="Striking…"
                about={way.says}
                asks={{
                  first: 'Strike it',
                  question:
                    'Strike this one? Nobody gets it as an idea any more, and it is never learnt again, until you bring it back.',
                }}
              />
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 ? (
        <Note>
          {hidden} more can’t be shown here, because fewer than five people stand behind them.
        </Note>
      ) : null}
      {struck.length > 0 ? (
        <>
          <h3 className="mt-8 font-semibold">Struck</h3>
          <ul className={ROWS} data-testid="brain-struck">
            {struck.map((way) => (
              <li key={way.id} className="min-w-0 py-4">
                <p className="font-medium break-words">{way.says}</p>
                <Facts>Struck on {way.since}</Facts>
                <Press
                  action={strikeAction}
                  sends={{ way: way.id, struck: 'no' }}
                  label="Bring it back"
                  waits="Bringing it back…"
                  about={way.says}
                />
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </Part>
  );
}

function Alike({ apart, reach }: View) {
  return (
    <Part title="How alike pages are">
      <Note>
        How far apart the newest pages stand, fifty at a time, from older to newer. 0 would mean
        that they are all the same, 100 that no two have anything in common. When the numbers fall
        three times running, pages are growing alike.
      </Note>
      {apart.length === 0 ? (
        <p className="mt-4">Too few pages to say.</p>
      ) : (
        <table className="mt-4 w-full max-w-xl text-left" data-testid="brain-apart">
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="py-2 pr-4 font-medium">
                Version
              </th>
              <th scope="col" className="py-2 font-medium">
                Older to newer pages
              </th>
            </tr>
          </thead>
          <tbody>
            {apart.map((run) => (
              <tr key={run.number} className="border-b border-line align-top">
                <td className="py-2 pr-4">
                  {run.number} <span className="text-sm text-muted">{run.day}</span>
                </td>
                <td className="py-2">{run.far.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mt-4 max-w-3xl">{reach}</p>
    </Part>
  );
}

function Days({ days }: View) {
  return (
    <Part title="What came in, what was refused">
      <Note>
        The last days on which something came. Small numbers stay vague: “a few” is one to four. A
        page that was refused stays online as it is.
      </Note>
      {days.length === 0 ? (
        <p className="mt-4">Nothing in the last thirty days.</p>
      ) : (
        <ul className={ROWS} data-testid="brain-days">
          {days.map(({ day, came, refused }) => (
            <li key={day} className="min-w-0 py-4">
              <p className="font-medium">{day}</p>
              <p>Came in: {came.length > 0 ? came.join(' and ') : 'nothing'}.</p>
              {refused.map((line) => (
                <p key={line}>Refused: {line}.</p>
              ))}
            </li>
          ))}
        </ul>
      )}
    </Part>
  );
}

function Versions({ versions, isHeld }: View) {
  return (
    <Part title="Versions">
      <Note>
        Each time it learns it makes a new version, and that has to pass an exam before it goes
        live.
      </Note>
      {isHeld ? (
        <Press
          action={goBackAction}
          sends={{ version: '' }}
          label="Go on learning"
          waits="Going on…"
        />
      ) : null}
      {versions.length === 0 ? (
        <p className="mt-4">None yet.</p>
      ) : (
        <ul className={ROWS} data-testid="brain-versions">
          {versions.map((version) => (
            <li key={version.number} className="min-w-0 py-4">
              <p className="font-medium">
                Version {version.number} <span className="text-muted">{version.made}</span>
              </p>
              <p className="max-w-3xl break-words">{version.says}</p>
              {version.read ? <Facts>{version.read}</Facts> : null}
              {version.isOpen ? (
                <Press
                  action={goBackAction}
                  sends={{ version: String(version.number) }}
                  label="Yes, go back"
                  waits="Going back…"
                  about={`version ${version.number}`}
                  asks={{
                    first: 'Go back to this one',
                    question: `Go back to version ${version.number}? It is live at once, and newer ones wait until you press “Go on learning”.`,
                  }}
                />
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Part>
  );
}

function Buttons({ isOn }: View) {
  return (
    <Part title="Learn now, or switch it off">
      <div className="mt-4 grid gap-8">
        <div>
          <p className="max-w-3xl">
            Learn now reads everything that has been online for a day and makes a new version. By
            itself it does that once a day.
          </p>
          <Press action={learnAction} label="Learn now" waits="Learning…" />
        </div>
        {isOn ? (
          <div>
            <p className="max-w-3xl">
              Switched off, nothing comes in and nothing is learnt. People still get the ideas we
              wrote ourselves.
            </p>
            <Press
              key="off"
              action={switchAction}
              sends={{ on: 'no' }}
              label="Yes, switch it off"
              waits="Switching off…"
              asks={{
                first: 'Switch learning off',
                question:
                  'Switch learning off? What it has learnt is kept, but nobody gets it as an idea until you switch it on again. Pages published meanwhile are not learnt from.',
              }}
            />
          </div>
        ) : (
          <div>
            <p className="max-w-3xl">
              Switched on, published pages come in again, and what it had learnt is live again.
            </p>
            <Press
              key="on"
              action={switchAction}
              sends={{ on: 'yes' }}
              label="Switch learning on"
              waits="Switching on…"
            />
          </div>
        )}
      </div>
    </Part>
  );
}

/**
 * The brain (docs/brain/design.md; its charter is the last part of this page): where it stands, what it found, what came in, its
 * versions and the few things an admin can do. A plain internal tool like the rest of the console; anyone but an admin gets "not
 * found". Every line is made in `lib/brain/view.ts`, which leaves out whatever rests on fewer than five people.
 */
export default async function BrainPage() {
  const { told, live } = await readConsole();
  const view = viewOf(told, live, Date.now());
  const examples = examplesOf(
    learntOf(live),
    view.ways.map(({ id }) => id),
  );
  return (
    <Frame
      title="The brain"
      intro="It learns from published pages how people put things together, and turns that into ideas for others."
    >
      <p className="mt-6 max-w-3xl break-words" data-testid="brain-standing">
        {view.standing}
      </p>
      <Ways {...view} examples={examples} />
      <Alike {...view} />
      <Days {...view} />
      <Versions {...view} />
      <Buttons {...view} />
      <Charter text={CHARTER} />
    </Frame>
  );
}
