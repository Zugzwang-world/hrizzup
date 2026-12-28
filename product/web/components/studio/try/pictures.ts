import type { FileFacts } from '@hrizzup/page';

/**
 * Drawn stand-ins for a person's photographs, for the invented pages that the studio is tried and checked with. Drawn here, so that
 * trying it needs no storage and this public repository holds nobody's pictures.
 */

type Drawing = {
  id: string;
  wide: number;
  tall: number;
  ground: string;
  inside: string;
  sort?: FileFacts['sort'];
};

const radio = (x: number, y: number, body: string, dark: string) => `
<g transform="translate(${x} ${y})"><path d="M420 40 520-150" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
<rect width="560" height="340" rx="34" fill="${body}"/><rect x="34" y="34" width="270" height="272" rx="20" fill="${dark}"/>
${[0, 1, 2, 3, 4, 5].map((at) => `<path d="M62 ${78 + at * 38}h214" stroke="${body}" stroke-width="8" opacity=".5"/>`).join('')}
<rect x="338" y="44" width="190" height="66" rx="8" fill="#f6e7c3"/><path d="M430 44v66" stroke="#c22f1d" stroke-width="7"/>
<circle cx="386" cy="222" r="52" fill="${dark}"/><circle cx="490" cy="222" r="30" fill="${dark}"/><path d="M386 222v-44" stroke="${body}" stroke-width="9"/></g>`;

const lamp = (x: number, y: number, shade: string) => `
<g transform="translate(${x} ${y})"><path d="M0 0h190l74 190H-74z" fill="${shade}"/><path d="M95 190v250" stroke="#2a2622" stroke-width="16"/>
<ellipse cx="95" cy="452" rx="104" ry="24" fill="#2a2622"/><path d="M-74 190h338l90 262h-518z" fill="#ffe9a8" opacity=".32"/></g>`;

const bench = (y: number, wide: number, colour: string) =>
  `<rect y="${y}" width="${wide}" height="900" fill="${colour}"/><rect y="${y}" width="${wide}" height="10" fill="#00000030"/>`;

const DRAWINGS: readonly Drawing[] = [
  {
    id: 'f_trybench00000000',
    wide: 1200,
    tall: 900,
    ground: '#cbbf9f',
    inside: `${bench(640, 1200, '#8a5a35')}${radio(300, 310, '#b8452d', '#2b211c')}${lamp(930, 196, '#2f5a4b')}`,
  },
  {
    id: 'f_trygreen00000000',
    wide: 900,
    tall: 1200,
    ground: '#d8d2c0',
    inside: `${bench(880, 900, '#6f7d6a')}${radio(170, 545, '#4b7a63', '#1d2b25')}`,
  },
  {
    id: 'f_trycream00000000',
    wide: 1000,
    tall: 1000,
    ground: '#38505c',
    inside: `${bench(720, 1000, '#22323a')}${radio(210, 385, '#eadfc4', '#4a3a2c')}`,
  },
  {
    id: 'f_trynight00000000',
    wide: 1600,
    tall: 1000,
    ground: '#17191f',
    inside: `${bench(740, 1600, '#0f1014')}${lamp(1120, 292, '#d8812f')}${radio(420, 405, '#6d2f2a', '#120d0c')}`,
  },
  {
    id: 'f_tryvalve00000000',
    wide: 800,
    tall: 1000,
    ground: '#e6c56f',
    inside: `<rect x="300" y="640" width="200" height="150" rx="14" fill="#2b2622"/><path d="M290 640V380q0-190 110-190t110 190v260z" fill="#fff8e6" opacity=".85"/>
<path d="M350 640V430h100v210M370 430v-60h60v60" fill="none" stroke="#7d5a24" stroke-width="12"/>${[330, 380, 430, 480].map((x) => `<path d="M${x} 790v66" stroke="#8c8577" stroke-width="12"/>`).join('')}`,
  },
  {
    id: 'f_trycut0000000000',
    wide: 660,
    tall: 560,
    ground: 'none',
    sort: 'cut',
    inside: radio(40, 180, '#d9a441', '#2b211c'),
  },
];

const address = ({ wide, tall, ground, inside }: Drawing): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wide} ${tall}" width="${wide}" height="${tall}"><rect width="100%" height="100%" fill="${ground}"/>${inside}</svg>`.replace(
      /\n/g,
      '',
    ),
  )}`;

/** A thousandth of a second of nothing: enough to stand there with its buttons. */
const HUM =
  'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';

export const tryFiles: Readonly<Record<string, FileFacts>> = Object.fromEntries([
  [
    'f_tryhum0000000000',
    { id: 'f_tryhum0000000000', sort: 'sound', bytes: 52, seconds: 9, url: HUM },
  ] as const,
  ...DRAWINGS.map((one): [string, FileFacts] => {
    const url = address(one);
    const { id, wide, tall, sort = 'picture' } = one;
    return [id, { id, sort, wide, tall, bytes: url.length, url }];
  }),
]);
