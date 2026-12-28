'use client';

import { bandsOf, type FileFacts, type Page, PRICES, REACH, thingsOf } from '@hrizzup/page';
import { useDeferredValue, useMemo, useState } from 'react';
import { Field } from '@/components/ui/field.tsx';
import { Icon } from '@/components/ui/icons.tsx';
import { Switch } from '@/components/ui/switch.tsx';
import { linkWords } from '@/content/words/studio-links.ts';
import type { Link } from '../calls.ts';
import styles from './links.module.css';
import { hasPicture, hasPrices, hasReach, named, partName } from './names.ts';
import {
  linesOf,
  seenBy,
  switchBand,
  switchThings,
  switchWord,
  type Turned,
  wordOn,
} from './shows.ts';

const plain = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();

/** Everything on the page by name, for somebody with a hundred things: a search, three groups, and each part with what stands in it. */
export function AsList({
  page,
  files,
  link,
  change,
  openLines,
}: {
  page: Page;
  files: Readonly<Record<string, FileFacts>>;
  link: Link;
  change: (turned: Turned) => void;
  openLines: (thing: string) => void;
}) {
  const [typed, setTyped] = useState('');
  const find = plain(useDeferredValue(typed)).trim();
  const all = useMemo(() => {
    const rooms = [{ id: '', name: '' }, ...page.rooms];
    return rooms.flatMap((room) => {
      const bands = bandsOf(page, room.id).filter((band) => !band.hidden);
      return bands
        .map((band, at) => ({
          band,
          name: [room.name, partName(page, band, at)].filter(Boolean).join(': '),
          things: thingsOf(page, band.id)
            .filter((thing) => !thing.hidden)
            .map((thing) => {
              const lines = linesOf(page, thing);
              const is = named(page, thing);
              const words = [is.name, is.sort, ...lines.map((line) => line.name)].join(' ');
              return { thing, lines, words: plain(words), ...is };
            }),
        }))
        .filter((part) => part.things.length > 0);
    });
  }, [page]);
  const parts = all
    .map((part) => ({
      ...part,
      things: find ? part.things.filter((one) => one.words.includes(find)) : part.things,
    }))
    .filter((part) => part.things.length > 0);

  const pictures = useMemo(
    () => page.things.filter((thing) => !thing.hidden && hasPicture(page, thing)),
    [page],
  );
  const { thing: on, isOn } = seenBy(page, link);

  return (
    <div className={styles.asList}>
      <Field
        label={linkWords.find}
        type="search"
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        enterKeyHint="search"
      />
      {!find && (
        <div className={styles.groups}>
          {pictures.length > 1 && (
            <Switch
              label={linkWords.groups.pictures}
              checked={pictures.some(on)}
              onChange={(event) =>
                change(
                  switchThings(
                    page,
                    link,
                    pictures.map((one) => one.id),
                    event.target.checked,
                  ),
                )
              }
            />
          )}
          {hasPrices(page) && (
            <Switch
              label={linkWords.groups.prices}
              checked={wordOn(page, link, PRICES)}
              onChange={(event) => change(switchWord(page, link, PRICES, event.target.checked))}
            />
          )}
          {hasReach(page) && (
            <Switch
              label={linkWords.groups.reach}
              checked={wordOn(page, link, REACH)}
              onChange={(event) => change(switchWord(page, link, REACH, event.target.checked))}
            />
          )}
        </div>
      )}
      {parts.length === 0 && <p className={styles.quiet}>{linkWords.nothing}</p>}
      {parts.map(({ band, name, things }) => (
        <section key={band.id}>
          {!find && things.length > 1 ? (
            <div className={styles.partHead}>
              <Switch
                label={<b>{name}</b>}
                checked={things.some((one) => on(one.thing))}
                onChange={(event) => change(switchBand(page, link, band.id, event.target.checked))}
              />
            </div>
          ) : (
            <h3>{name}</h3>
          )}
          <ul>
            {things.map(({ thing, lines, name: says_, sort, picture }) => {
              const facts = picture ? files[picture] : undefined;
              const shown = on(thing);
              return (
                <li key={thing.id}>
                  <span className={styles.thumb} aria-hidden="true">
                    {facts?.url ? (
                      // biome-ignore lint/performance/noImgElement: it may come from the phone's own memory
                      <img src={facts.sizes?.[0]?.[1] ?? facts.url} alt="" loading="lazy" />
                    ) : (
                      <Icon name={thing.is === 'own/link' ? 'link' : 'words'} size={18} />
                    )}
                  </span>
                  <Switch
                    label={says_}
                    help={says_ === sort ? undefined : sort}
                    checked={shown}
                    onChange={(event) =>
                      change(switchThings(page, link, [thing.id], event.target.checked))
                    }
                  />
                  {lines.length > 1 && shown && (
                    <button type="button" onClick={() => openLines(thing.id)}>
                      {linkWords.lines(lines.filter((line) => isOn(line.key)).length, lines.length)}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
