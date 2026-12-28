import { Picture } from '@/components/sheet/picture.tsx';
import { front } from '@/content/words/front.ts';
import { daysOf } from './days.ts';
import styles from './wall.module.css';
import type { WallPage } from './wall.ts';

/** The most days any screen shows here (the style sheet says how many each does). The rest are on the page itself. */
const SHOWN = 6;

/** Part one: days on a line, the newest first, read from a real page. */
export function Journey({ one }: { one: WallPage }) {
  const days = daysOf(one.page, one.files).slice(0, SHOWN);
  if (days.length === 0) return null;
  return (
    <section className={styles.part} aria-labelledby="journey">
      <header className={styles.head}>
        <h2 id="journey">{front.journey.title}</h2>
        <p>{front.journey.says}</p>
        <p className={styles.headEnd}>
          {one.example && <span className={styles.example}>{front.example}</span>}
          <a href={one.href}>{front.journey.all}</a>
        </p>
      </header>
      <ol className={styles.days}>
        {days.map((day) => (
          <li key={day.id} className={styles.day}>
            <p className={styles.date}>
              {day.day}
              <span>{day.year}</span>
            </p>
            {day.picture && (
              <Picture
                file={day.picture}
                alt={day.says}
                share={0.3}
                className={styles.dayPicture}
              />
            )}
            <h3 dir="auto">{day.title}</h3>
            {day.text && (
              <p className={styles.dayText} dir="auto">
                {day.text}
              </p>
            )}
            <p className={styles.dayWhere}>
              {day.place && <span dir="auto">{day.place}</span>}
              {day.people && (
                <span dir="auto">
                  {front.journey.met} {day.people}
                </span>
              )}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
