'use client';

import { useState } from 'react';
import { Dialog } from '@/components/ui/dialog.tsx';
import { Field } from '@/components/ui/field.tsx';
import { Pick } from '@/components/ui/pick.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { toast } from '@/components/ui/toast.ts';
import { says } from '@/content/words/studio.ts';
import type { Link } from '../calls.ts';
import styles from './links.module.css';
import { stands } from './links.tsx';
import { linksOf } from './store.ts';

const DAY = 86_400_000;
const LASTS = { day: 1, week: 7, month: 30 } as const;

/** Everything about a link itself: whom it is for, how long it opens, a new address, and its end. */
export function About({
  id,
  link,
  gone,
  close,
}: {
  id: string;
  link: Link;
  gone: () => void;
  close: () => void;
}) {
  const store = linksOf(id);
  const [asks, setAsks] = useState<'renew' | 'away' | null>(null);
  const [wait, setWait] = useState(false);
  const main = link.sort === 'main';
  const left = link.ends ? (Date.parse(link.ends) - Date.now()) / DAY : null;
  const lasts = left === null ? 'never' : left <= 1.01 ? 'day' : left <= 7.01 ? 'week' : 'month';

  return (
    <div className={styles.about}>
      <p className={styles.address}>
        {link.address ? link.address.replace(/^https?:\/\//, '') : says.links.notLive}
      </p>
      <Switch
        label={says.links.open}
        help={link.off && main ? says.links.mainClosed : stands(link, id)}
        checked={!link.off}
        onChange={(event) => store.change(link.id, { off: !event.target.checked })}
      />
      {!main && (
        <>
          <Field
            label={says.links.name}
            help={says.links.whoHelp}
            defaultValue={link.name}
            maxLength={60}
            onBlur={(event) => {
              const name = event.target.value.trim();
              if (name && name !== link.name) store.change(link.id, { name });
              else event.target.value = link.name;
            }}
          />
          <Pick
            label={says.links.end}
            name="link-end"
            value={[lasts]}
            items={(['never', 'day', 'week', 'month'] as const).map((one) => ({
              id: one,
              says: says.links.endAt[one],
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
              {says.links.renew}
            </button>
            <button type="button" data-stop="" onClick={() => setAsks('away')}>
              {says.links.away}
            </button>
          </div>
        </>
      )}
      <Dialog
        open={asks === 'renew'}
        onClose={() => setAsks(null)}
        title={says.links.renew}
        keep={says.links.keepIt}
        act={{
          says: says.links.renewAct,
          kind: 'main',
          wait,
          do: async () => {
            setWait(true);
            const answer = await store.renew(link.id);
            setWait(false);
            setAsks(null);
            toast(
              answer.ok
                ? { says: says.links.renewed }
                : { says: answer.says || says.lost, kind: 'wrong' },
            );
          },
        }}
      >
        {says.links.renewSays}
      </Dialog>
      <Dialog
        open={asks === 'away'}
        onClose={() => setAsks(null)}
        title={says.links.away}
        keep={says.links.keepIt}
        act={{
          says: says.links.awayAct,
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
              toast({ says: says.links.awayed });
            } else toast({ says: answer.says || says.lost, kind: 'wrong' });
          },
        }}
      >
        {says.links.awaySays}
      </Dialog>
    </div>
  );
}
