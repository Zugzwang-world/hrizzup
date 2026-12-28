'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Dialog } from '@/components/ui/dialog.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import { ask, type Link } from '../calls.ts';
import styles from './links.module.css';
import { stands } from './standing.ts';
import { linksOf } from './store.ts';

const DAY = 86_400_000;
const LASTS = { day: 1, week: 7, month: 30 } as const;

/** Everything about a link itself: whom it is for, how long it opens, a new address, and its end. */
export function About({
  id,
  link,
  off,
  gone,
  close,
}: {
  id: string;
  link: Link;
  /** The whole page is off already. */
  off: boolean;
  gone: () => void;
  close: () => void;
}) {
  const store = linksOf(id);
  const router = useRouter();
  const [asks, setAsks] = useState<'renew' | 'away' | 'hide' | null>(null);
  const [wait, setWait] = useState(false);
  const main = link.sort === 'main';
  const left = link.ends ? (Date.parse(link.ends) - Date.now()) / DAY : null;
  const lasts = left === null ? 'never' : left <= 1.01 ? 'day' : left <= 7.01 ? 'week' : 'month';

  return (
    <div className={styles.about}>
      <p className={styles.address}>
        {link.address ? link.address.replace(/^https?:\/\//, '') : linkWords.notLive}
      </p>
      <Switch
        label={linkWords.open}
        help={link.off && main ? linkWords.mainClosed : stands(link, id)}
        checked={!link.off}
        onChange={(event) => store.change(link.id, { off: !event.target.checked })}
      />
      {!main && (
        <>
          <Field
            label={linkWords.name}
            help={linkWords.whoHelp}
            defaultValue={link.name}
            maxLength={60}
            onBlur={(event) => {
              const name = event.target.value.trim();
              if (name && name !== link.name) store.change(link.id, { name });
              else event.target.value = link.name;
            }}
          />
          <Pick
            label={linkWords.end}
            name="link-end"
            value={[lasts]}
            items={(['never', 'day', 'week', 'month'] as const).map((one) => ({
              id: one,
              says: linkWords.endAt[one],
            }))}
            onChange={([to]) =>
              store.change(link.id, {
                ends:
                  to === 'never'
                    ? null
                    : new Date(Date.now() + LASTS[to as keyof typeof LASTS] * DAY).toISOString(),
              })
            }
          />
          <div className={styles.rows}>
            <button type="button" onClick={() => setAsks('renew')}>
              {linkWords.renew}
            </button>
            <button type="button" data-stop="" onClick={() => setAsks('away')}>
              {linkWords.away}
            </button>
          </div>
        </>
      )}
      {main && link.address && !off && (
        <div className={styles.rows}>
          <button type="button" data-stop="" onClick={() => setAsks('hide')}>
            {linkWords.hide}
          </button>
        </div>
      )}
      <Dialog
        open={asks === 'hide'}
        onClose={() => setAsks(null)}
        title={linkWords.hide}
        keep={linkWords.keepIt}
        act={{
          says: linkWords.hideAct,
          kind: 'stop',
          wait,
          do: async () => {
            setWait(true);
            const answer = await ask('page.hide', { id, off: true });
            setWait(false);
            setAsks(null);
            if (!answer.ok) {
              toast({ says: answer.says || says.lost, kind: 'wrong' });
              return;
            }
            close();
            // The screen says what the server knows: that no link opens anything now.
            router.refresh();
            toast({
              says: answer.note ?? linkWords.hidden,
              act: {
                says: says.undo,
                do: () =>
                  void ask('page.hide', { id, off: false }).then((back) => {
                    if (!back.ok) toast({ says: back.says || says.lost, kind: 'wrong' });
                    router.refresh();
                  }),
              },
            });
          },
        }}
      >
        {linkWords.hideSays}
      </Dialog>
      <Dialog
        open={asks === 'renew'}
        onClose={() => setAsks(null)}
        title={linkWords.renew}
        keep={linkWords.keepIt}
        act={{
          says: linkWords.renewAct,
          kind: 'main',
          wait,
          do: async () => {
            setWait(true);
            const answer = await store.renew(link.id);
            setWait(false);
            setAsks(null);
            toast(
              answer.ok
                ? { says: answer.note ?? linkWords.renewed }
                : { says: answer.says || says.lost, kind: 'wrong' },
            );
          },
        }}
      >
        {linkWords.renewSays}
      </Dialog>
      <Dialog
        open={asks === 'away'}
        onClose={() => setAsks(null)}
        title={linkWords.away}
        keep={linkWords.keepIt}
        act={{
          says: linkWords.awayAct,
          kind: 'stop',
          wait,
          do: async () => {
            setWait(true);
            const answer = await store.throwAway(link.id);
            setWait(false);
            setAsks(null);
            if (answer.ok) {
              close();
              gone();
              toast({ says: linkWords.awayed });
            } else toast({ says: answer.says || says.lost, kind: 'wrong' });
          },
        }}
      >
        {linkWords.awaySays}
      </Dialog>
    </div>
  );
}
