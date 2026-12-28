'use client';

import { useEffect, useState } from 'react';
import { openLine } from './hours.ts';

/** The owner's own weekday (0 is Monday) and minute, wherever the visitor is. */
function thereAndThen(zone: string): { day: number; minute: number } | null {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday'));
    return day < 0 ? null : { day, minute: Number(get('hour')) * 60 + Number(get('minute')) };
  } catch {
    return null;
  }
}

/** "Open now, until 11:30". It depends on the hour, so the kept page doesn't say it: the visitor's own browser does. */
export function OpenNow({ zone, week }: { zone: string; week: [string, string][][] }) {
  const [line, setLine] = useState('');
  useEffect(() => {
    const tell = () => {
      const now = thereAndThen(zone);
      setLine(now ? openLine(week, now.day, now.minute) : '');
    };
    tell();
    const every = setInterval(tell, 30_000);
    return () => clearInterval(every);
  }, [zone, week]);
  return <p className="hz-open">{line || '\u00a0'}</p>;
}
