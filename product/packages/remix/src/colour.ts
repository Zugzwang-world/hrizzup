/**
 * Colours as the eye sorts them (OKLCH): `l` how light, 0 to 1; `c` how strong, 0 to about 0.37; `h` which colour, in
 * degrees. Making something lighter or darker here never turns it into another colour.
 */
export type Lch = { readonly l: number; readonly c: number; readonly h: number };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

/**
 * A colour as this page writes it, '#rrggbb', out of what people and their AI write: '#fff', '#FFCC00', '#ffcc00cc' (how
 * see-through it is is left out). Anything else is none, and never gets any further.
 */
export function colourIn(text: unknown): string | undefined {
  if (typeof text !== 'string') return undefined;
  const [, digits] = /^\s*#([0-9a-f]{3,8})\s*$/i.exec(text) ?? [];
  if (!digits || digits.length === 5 || digits.length === 7) return undefined;
  const six =
    digits.length < 6 ? [...digits.slice(0, 3)].map((d) => d + d).join('') : digits.slice(0, 6);
  return `#${six.toLowerCase()}`;
}

export function lch(colour: string): Lch {
  const n = Number.parseInt(colour.slice(1), 16);
  const r = toLinear(((n >> 16) & 255) / 255);
  const g = toLinear(((n >> 8) & 255) / 255);
  const b = toLinear((n & 255) / 255);
  const x = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const y = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const z = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z;
  const p = 1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z;
  const q = 0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z;
  const c = Math.hypot(p, q);
  return { l, c, h: c < 0.002 ? 0 : ((Math.atan2(q, p) * 180) / Math.PI + 360) % 360 };
}

function parts({ l, c, h }: Lch): [number, number, number] {
  const p = c * Math.cos((h * Math.PI) / 180);
  const q = c * Math.sin((h * Math.PI) / 180);
  const x = (l + 0.3963377774 * p + 0.2158037573 * q) ** 3;
  const y = (l - 0.1055613458 * p - 0.0638541728 * q) ** 3;
  const z = (l - 0.0894841775 * p - 1.291485548 * q) ** 3;
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ];
}

const shows = (one: Lch) => parts(one).every((v) => v >= -0.0005 && v <= 1.0005);

/** Back to '#rrggbb'. What no screen can show keeps its lightness and its colour and gives up strength. */
export function hex(from: Lch): string {
  const l = clamp(from.l, 0, 1);
  let one = { l, c: Math.max(0, from.c), h: from.h };
  if (!shows(one)) {
    let low = 0;
    let high = one.c;
    for (let i = 0; i < 14; i++) {
      const mid = (low + high) / 2;
      if (shows({ ...one, c: mid })) low = mid;
      else high = mid;
    }
    one = { ...one, c: low };
  }
  return `#${parts(one)
    .map((v) =>
      Math.round(clamp(toGamma(clamp(v, 0, 1)), 0, 1) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

/** The contrast of two colours, 1 to 21, as the site's readable-text check measures it (a test holds the two together). */
export function contrast(a: string, b: string): number {
  const light = (colour: string) => {
    const n = Number.parseInt(colour.slice(1), 16);
    const [r, g, u] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => toLinear(v / 255));
    return 0.2126 * (r as number) + 0.7152 * (g as number) + 0.0722 * (u as number);
  };
  const [x, y] = [light(a), light(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export const shift = (colour: string, by: (one: Lch) => Partial<Lch>): string => {
  const one = lch(colour);
  return hex({ ...one, ...by(one) });
};

/** How different two colours are to the eye: 0 the same, about 0.02 hardly to be told, 1 black against white. */
export function differ(a: string, b: string): number {
  const [x, y] = [lch(a), lch(b)];
  const turn = ((x.h - y.h) * Math.PI) / 180;
  return Math.hypot(
    x.l - y.l,
    Math.sqrt(Math.max(0, x.c ** 2 + y.c ** 2 - 2 * x.c * y.c * Math.cos(turn))),
  );
}

/** Between two colours, straight through what lies between them for the eye. */
export function between(a: string, b: string, at: number): string {
  const [x, y] = [lch(a), lch(b)];
  const flat = (one: Lch) => {
    const turn = (one.h * Math.PI) / 180;
    return [one.c * Math.cos(turn), one.c * Math.sin(turn)] as const;
  };
  const [p, q] = [flat(x), flat(y)];
  const u = p[0] + (q[0] - p[0]) * at;
  const v = p[1] + (q[1] - p[1]) * at;
  return hex({
    l: x.l + (y.l - x.l) * at,
    c: Math.hypot(u, v),
    h: ((Math.atan2(v, u) * 180) / Math.PI + 360) % 360,
  });
}

/** The least of a colour's contrasts with what it may lie on. */
export const least = (colour: string, on: readonly string[]): number =>
  Math.min(...on.map((one) => contrast(colour, one)));

/**
 * The nearest colour that can be read on all of these: only its lightness moves, never which colour it is, and it goes the
 * shorter way, darker or lighter. Where the grounds lie so far apart that nothing reads on all, it is the best there is.
 */
export function readable(colour: string, on: readonly string[], need = 4.5): string {
  if (least(colour, on) >= need) return colour;
  const from = lch(colour);
  let best = colour;
  let good = least(colour, on);
  for (let step = 0.01; step <= 1; step += 0.01) {
    for (const way of [-1, 1]) {
      const one = hex({ ...from, l: from.l + way * step });
      const now = least(one, on);
      if (now >= need) return one;
      if (now > good) [best, good] = [one, now];
    }
  }
  return best;
}

/** Black or white with a breath of the colour it lies on: words on a button, on a photograph's colour. */
export function wordsOn(ground: string): string {
  const { c, h, l } = lch(ground);
  const dark = hex({ l: 0.2, c: Math.min(c, 0.04), h });
  const light = hex({ l: 0.98, c: Math.min(c, 0.015), h });
  const [first, second] = l > 0.6 ? [dark, light] : [light, dark];
  if (contrast(first, ground) >= 4.5) return first;
  if (contrast(second, ground) >= 4.5) return second;
  return contrast('#000000', ground) > contrast('#ffffff', ground) ? '#000000' : '#ffffff';
}
