import type { FileFacts, Page } from '@hrizzup/page';
import { dressOf, pageStyle } from '@/components/sheet/ground.ts';
import { people } from '@/content/words/people.ts';
import { dayOf } from '../days.ts';
import './closed.css';

const words = people.gift;

/**
 * A page that nobody has opened yet, in its own colours: whose it is, who it is from, and a flap to open. It is drawn twice, once for
 * each half, so that it can open in the middle.
 */
export function Closed({
  page,
  files,
  small = false,
  onOpen,
}: {
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
  /** Drawn small beside other things: its colour is enough, and its paper isn't fetched. */
  small?: boolean;
  onOpen?: () => void;
}) {
  const { gift } = page;
  return (
    <div className="hz-closed-room">
      <div
        className="hz-closed"
        data-text={page.look.text}
        style={{ ...own(page, files), ...(small ? { backgroundImage: 'none' } : {}) }}
      >
        <p className="hz-closed-for" dir="auto">
          {words.for(gift?.to ?? '')}
        </p>
        <p dir="auto">
          {words.by(gift?.from ?? '')}
          {gift?.day ? <time dateTime={gift.day}>{dayOf(gift.day)}</time> : null}
        </p>
        {onOpen ? (
          <button type="button" onClick={onOpen}>
            {words.open}
          </button>
        ) : (
          <span className="hz-closed-act">{words.open}</span>
        )}
      </div>
    </div>
  );
}

/** What the giver wrote to go with it, on top of the page once it is open. */
export function GiftWords({
  page,
  files,
}: {
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
}) {
  const { gift } = page;
  if (!gift?.words) return null;
  return (
    <div className="hz-gift-words" data-text={page.look.text} style={own(page, files)}>
      <p dir="auto">{gift.words}</p>
      <p dir="auto">{gift.from}</p>
    </div>
  );
}

const own = ({ look }: Page, files: Readonly<Record<string, FileFacts>>) =>
  pageStyle(look, dressOf(look), files);
