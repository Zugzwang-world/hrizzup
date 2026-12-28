'use client';

import { useEffect, useState } from 'react';
import { forgetTip, knowsTip } from '@/components/ui/tips.ts';
import { says } from '@/content/words/studio.ts';
import { byFinger } from './by-finger.ts';
import { useDesk } from './desk.ts';
import styles from './studio.module.css';

/** What a first visit reads over the page: that everything on it can be tapped. It is gone for good with the first tap. */
export function FirstLine() {
  const { chosen, open, page } = useDesk();
  const [isNew, setNew] = useState(false);
  useEffect(() => setNew(!knowsTip('tap')), []);
  useEffect(() => {
    if (!chosen) return;
    forgetTip('tap');
    setNew(false);
  }, [chosen]);
  if (!isNew || chosen || open || page.things.length === 0) return null;
  return (
    <p className={styles.firstLine} data-own="">
      {byFinger() ? says.first.tap : says.first.click}
    </p>
  );
}
