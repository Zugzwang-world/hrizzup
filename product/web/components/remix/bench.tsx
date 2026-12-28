import { dress, GROUNDS, HANDS, type Look, paint, TEXT_FACES } from '@hrizzup/remix';
import { preload } from 'react-dom';
import { GROUND_ART } from './art.ts';
import styles from './bench.module.css';
import { More, OpenTry } from './bench-open.tsx';
import { groundStyle, lookStyle } from './ground.ts';
import { Letters, lettersOf } from './letters.tsx';

const MIDDLE = { night: 50, messy: 50, loud: 50, worn: 50 };

/** Six looks that have nothing to do with each other. All of them are made up: these are examples, not people. */
const SHOWN: readonly (Omit<Look, 'colours'> & { from: string[]; title: string; words: string })[] =
  [
    {
      title: 'Small Hours',
      words: 'Example: a bakery that sells until the tray is empty.',
      from: ['#f2c230', '#e9e4d8', '#1f2b3a', '#c23a22', '#6f8f9f'],
      ground: { sort: 'wall', is: 'plaster' },
      light: 'day',
      letters: { way: 'paint', set: 'street' },
      hand: 'annie',
      text: 'grotesk',
      tie: 'tape',
      dials: MIDDLE,
    },
    {
      title: 'Zoë & the Long Way Home',
      words: 'Example: a band with four songs and one van.',
      from: ['#11151f', '#26344d', '#f2a33a', '#d8443c', '#7f93a8'],
      ground: { sort: 'wood', is: 'boards' },
      light: 'night',
      letters: { way: 'bulbs', set: 'poster' },
      hand: 'again',
      text: 'typewriter',
      tie: 'pin',
      dials: MIDDLE,
    },
    {
      title: 'Allotment 14',
      words: 'Example: beans, and a list of who waters when.',
      from: ['#1f4d36', '#e6dcc0', '#c8a13a', '#0e2219', '#b3472c'],
      ground: { sort: 'cloth', is: 'sack' },
      light: 'day',
      letters: { way: 'cut', set: 'fat' },
      hand: 'annie',
      text: 'slab',
      tie: 'stitch',
      dials: MIDDLE,
    },
    {
      title: 'Ola draws',
      words: 'Example: two hundred horses in felt pen.',
      from: ['#f3b6c4', '#fff4f1', '#b3123c', '#5b8c5a', '#2a0d14'],
      ground: { sort: 'paper', is: 'crumpled' },
      light: 'day',
      letters: { way: 'sticker', set: 'toy' },
      hand: 'annie',
      text: 'grotesk',
      tie: 'clip',
      dials: MIDDLE,
    },
    {
      title: 'Level Seven',
      words: 'Example: games made at the kitchen table.',
      from: ['#0b0b12', '#ff2f92', '#22e0d0', '#f5e642', '#3b1a6b'],
      ground: { sort: 'plain' },
      light: 'night',
      letters: { way: 'pixels', set: 'pixel' },
      hand: 'annie',
      text: 'typewriter',
      tie: 'frame',
      dials: MIDDLE,
    },
    {
      title: 'กาแฟ ก่อนเจ็ดโมง',
      words: 'Example: words in another script stand in the page’s ordinary type.',
      from: ['#d9b98b', '#f6efe2', '#6d3d1b', '#a8622a', '#2e1c10'],
      ground: { sort: 'cloth', is: 'linen' },
      light: 'day',
      letters: { way: 'glitter', set: 'bubble' },
      hand: 'annie',
      text: 'grotesk',
      tie: 'tape',
      dials: MIDDLE,
    },
  ];

function Example({ from, title, words, ...rest }: (typeof SHOWN)[number]) {
  const blank: Look = {
    ...rest,
    colours: ['#ffffff', '#ffffff', '#000000', '#000000', '#000000'],
  };
  const op = paint({ look: blank }, from).ops[0];
  const look = { ...blank, colours: (op?.do === 'set' ? op.to : from) as Look['colours'] };
  const now = dress(look);
  return (
    <section
      className={styles.one}
      style={{ ...lookStyle(look), ...groundStyle(look.ground, now) }}
    >
      <Letters {...lettersOf(look, now)} text={title} size="big" />
      <p className={styles.words}>{words}</p>
      <div className={styles.paper} style={groundStyle({ sort: 'plain', is: 'paper' }, now)}>
        <p className={styles.hand}>Back at four, or ring.</p>
        <p className={styles.soft}>
          Open from half past seven. <b>Find the door</b>
        </p>
        <span className={styles.button}>Write to us</span>
      </div>
    </section>
  );
}

export function Bench() {
  // the largest thing in the first view
  preload(GROUND_ART.plaster.src, { as: 'image', fetchPriority: 'high' });
  return (
    <>
      <h1 className="text-3xl font-semibold">Looks</h1>
      <p className="mt-2 max-w-2xl text-muted">
        What a page can be made to look like: {Object.keys(GROUNDS).length} grounds,{' '}
        {Object.keys(TEXT_FACES).length} typefaces, {Object.keys(HANDS).length} hands, and titles in
        eight ways. Every page here is an example.
      </p>
      <OpenTry />
      <div className={styles.shown}>
        {/* One is what the first view holds; every other brings two or three typefaces and a ground of its own. */}
        {SHOWN.slice(0, 1).map((one) => (
          <Example key={one.title} {...one} />
        ))}
      </div>
      <More>
        <div className={styles.shown}>
          {SHOWN.slice(1).map((one) => (
            <Example key={one.title} {...one} />
          ))}
        </div>
      </More>
    </>
  );
}
