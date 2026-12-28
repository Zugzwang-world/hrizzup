type Lab = [number, number, number];

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** A colour in OKLab, where the same distance looks like the same difference. */
export function labOf(red: number, green: number, blue: number): Lab {
  const [r, g, b] = [toLinear(red / 255), toLinear(green / 255), toLinear(blue / 255)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7825717662 * m - 0.808675766 * s,
  ];
}

export function hexOf([L, a, b]: Lab): string {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return `#${[
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
    .map((c) => Math.round(Math.min(1, Math.max(0, toGamma(Math.max(0, c)))) * 255))
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('')}`;
}

const apart = (a: Lab, b: Lab) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

/**
 * The strongest colours of a picture, from its pixels (red, green, blue, see-through): groups of near colours in OKLab, the one that
 * covers most first, greys last. The same picture always gives the same colours.
 */
export function strongest(pixels: Uint8Array, count = 5): string[] {
  const labs: Lab[] = [];
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if ((pixels[i + 3] ?? 0) > 127) {
      labs.push(labOf(pixels[i] ?? 0, pixels[i + 1] ?? 0, pixels[i + 2] ?? 0));
    }
  }
  const [first] = labs;
  if (!first) return Array.from({ length: count }, () => '#808080');
  // Each group starts at the colour farthest from those before it.
  let middles: Lab[] = [first];
  while (middles.length < count) {
    let farthest = first;
    let most = -1;
    for (const lab of labs) {
      const least = Math.min(...middles.map((middle) => apart(lab, middle)));
      if (least > most) [most, farthest] = [least, lab];
    }
    middles.push(farthest);
  }
  let sizes: number[] = [];
  for (let round = 0; round < 12; round++) {
    const sums = middles.map((): [number, number, number, number] => [0, 0, 0, 0]);
    for (const lab of labs) {
      let best = 0;
      let least = Number.POSITIVE_INFINITY;
      for (const [i, middle] of middles.entries()) {
        const far = apart(lab, middle);
        if (far < least) [least, best] = [far, i];
      }
      const sum = sums[best];
      if (sum) {
        sum[0] += lab[0];
        sum[1] += lab[1];
        sum[2] += lab[2];
        sum[3]++;
      }
    }
    sizes = sums.map((sum) => sum[3]);
    middles = middles.map((old, i) => {
      const [L = 0, a = 0, b = 0, n = 0] = sums[i] ?? [];
      return n === 0 ? old : [L / n, a / n, b / n];
    });
  }
  const isGrey = ([, a, b]: Lab) => Math.hypot(a, b) < 0.03;
  return middles
    .map((middle, i) => ({ middle, size: sizes[i] ?? 0 }))
    .sort((a, b) => Number(isGrey(a.middle)) - Number(isGrey(b.middle)) || b.size - a.size)
    .map((one) => hexOf(one.middle));
}
