import type { Files, Page } from '@hrizzup/page';
import styles from './try.module.css';

/** Words in lines of about so many letters. */
function lines(text: string, most: number): string[] {
  const all: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = all.at(-1);
    if (last && last.length + word.length < most) all[all.length - 1] = `${last} ${word}`;
    else all.push(word);
  }
  return all;
}

/** A page said in one small drawing: its colours, its first picture, its first words. */
export function Poster({ page, files }: { page: Page; files: Files }) {
  const [ground, , ink, accent] = page.look.colours;
  const says = page.things
    .map((one) => (one.is === 'own/title' ? (one.fill as { text?: string }).text : undefined))
    .find((text) => text);
  const picture = Object.values(files).find((one) => one.sort === 'picture');
  const face = page.look.text === 'grotesk' ? 'sans-serif' : 'serif';
  return (
    <svg className={styles.look} viewBox="0 0 400 300" aria-hidden="true">
      <rect width="400" height="300" fill={ground} />
      {picture && (
        <image
          href={picture.url}
          x="200"
          y="140"
          width="200"
          height="160"
          preserveAspectRatio="xMidYMid slice"
        />
      )}
      <text fill={picture ? accent : ink} fontFamily={face} fontSize="38" fontWeight="700">
        {lines(says ?? '', 17).map((line, at) => (
          <tspan key={line} x="24" y={62 + at * 42}>
            {line}
          </tspan>
        ))}
      </text>
    </svg>
  );
}
