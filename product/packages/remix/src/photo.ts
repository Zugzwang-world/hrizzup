import { hex, lch } from './colour.ts';
import type { Five } from './page.ts';

type Spot = { l: number; a: number; b: number; n: number };
const away = (one: Spot, two: Spot) =>
  Math.hypot((one.l - two.l) * 0.8, one.a - two.a, one.b - two.b);
const byte = (n: number) => n.toString(16).padStart(2, '0');

/**
 * The five colours somebody would name who looks at a picture: the one there is most of, then each that differs most from those
 * already named, a small strong one before a large dull one. `rgba` is the picture's own dots, a few hundred are enough.
 * The same picture gives the same five.
 */
export function coloursIn(rgba: ArrayLike<number>): Five {
  const all = new Map<string, Spot>();
  for (let at = 0; at + 3 < rgba.length; at += 4) {
    // what is cut away has no colour
    if ((rgba[at + 3] ?? 0) < 200) continue;
    const { l, c, h } = lch(
      `#${byte(rgba[at] ?? 0)}${byte(rgba[at + 1] ?? 0)}${byte(rgba[at + 2] ?? 0)}`,
    );
    const a = c * Math.cos((h * Math.PI) / 180);
    const b = c * Math.sin((h * Math.PI) / 180);
    const name = `${Math.round(l / 0.09)} ${Math.round(a / 0.045)} ${Math.round(b / 0.045)}`;
    const spot = all.get(name) ?? { l: 0, a: 0, b: 0, n: 0 };
    all.set(name, { l: spot.l + l, a: spot.a + a, b: spot.b + b, n: spot.n + 1 });
  }
  const spots = [...all.values()].map(({ l, a, b, n }) => ({ l: l / n, a: a / n, b: b / n, n }));
  const total = spots.reduce((sum, one) => sum + one.n, 0);
  // a single stray dot is no colour of the picture
  const real = spots.filter((one) => one.n / total > 0.004);
  const left = real.length ? real : spots;
  left.sort((one, two) => two.n - one.n || one.l - two.l);
  const named = left.splice(0, 1);
  while (named.length < 5 && left.length) {
    let best = 0;
    let most = -1;
    for (const [at, one] of left.entries()) {
      const far = Math.min(...named.map((two) => away(one, two)));
      const calls = far * (0.35 + Math.hypot(one.a, one.b) * 3) * (one.n / total) ** 0.25;
      if (calls > most) [best, most] = [at, calls];
    }
    named.push(...left.splice(best, 1));
  }
  const said = named.map(({ l, a, b }) =>
    hex({ l, c: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 }),
  );
  // a picture of one colour: `roles` makes the rest out of it
  while (said.length < 5) said.push(said[0] ?? '#efe9dc');
  return said as unknown as Five;
}
