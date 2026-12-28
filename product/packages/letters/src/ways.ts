import { type Part, part } from './drawing.ts';
import { flat, inside, type Stroke, strokes } from './path.ts';
import type { Stage, Way } from './stage.ts';
import { STICKS, sticksOf, stickWide } from './sticks.ts';
import { apart, lightness, tint } from './tint.ts';

/** The white paper a cut letter keeps round it. */
const RIM = '#f6f2e9';

const at = (id: string) => `url(#${id})`;

/** Takes away what years take away: the grey picture decides where the paint has gone. */
function worn(stage: Stage, name: string): Part[] {
  const { art, laid, pad, worn: by } = stage;
  if (!art.worn || by < 0.04) return [];
  const size = Math.max(420, laid.cap * 1.5);
  // the darker the picture, the sooner it goes: a straight line steep enough to have an edge
  const steep = 7;
  const from = -(by * 0.14) * steep;
  const room = { x: -pad, y: -pad, width: laid.wide + pad * 2, height: laid.high + pad * 2 };
  return [
    part(
      'filter',
      { id: `${name}f`, 'color-interpolation-filters': 'sRGB', x: 0, y: 0, width: 1, height: 1 },
      part('feColorMatrix', {
        type: 'matrix',
        values: `${steep} 0 0 0 ${from} ${steep} 0 0 0 ${from} ${steep} 0 0 0 ${from} 0 0 0 1 0`,
      }),
    ),
    part(
      'pattern',
      { id: `${name}p`, patternUnits: 'userSpaceOnUse', width: size, height: size },
      part('image', { href: art.worn, width: size, height: size, preserveAspectRatio: 'none' }),
    ),
    part(
      'mask',
      {
        id: name,
        maskUnits: 'userSpaceOnUse',
        ...room,
      },
      // until the picture has come, and if it never comes, the paint is simply new
      part('rect', { ...room, fill: '#ffffff' }),
      part('rect', {
        ...room,
        fill: at(`${name}p`),
        filter: at(`${name}f`),
      }),
    ),
  ];
}
const isWorn = (stage: Stage, name: string) =>
  stage.art.worn && stage.worn >= 0.04 ? at(name) : undefined;

/** One flat colour, as printed. */
const print: Way = {
  pad: 24,
  most: 200,
  draw(stage) {
    const w = `${stage.id}w`;
    return {
      defs: worn(stage, w),
      body: [part('g', { mask: isWorn(stage, w) }, stage.use({ fill: stage.inks.ink }))],
    };
  },
};

/** One coat by somebody with a steady hand: the shadow first, a gap where the wall shows, the face, one stroke of light. */
const paint: Way = {
  pad: 130,
  most: 120,
  draw(stage) {
    const { id, inks, laid, pad, luck, use } = stage;
    const deep = 82;
    const steps = 11;
    const shadow = Array.from({ length: steps }, (_, i) => {
      const by = (deep * (i + 1)) / steps;
      return use({ x: -by, y: by });
    });
    const room = {
      x: -pad,
      y: -pad,
      width: laid.wide + pad * 2,
      height: laid.high + pad * 2,
    };
    const hairs = Array.from({ length: Math.min(60, 10 + Math.round(laid.high / 45)) }, (_, i) => {
      const y = luck(i, 4) * laid.high;
      const x = luck(i, 5) * laid.wide - 200;
      const long = 300 + luck(i, 7) * 900;
      return part('path', {
        d: `M${Math.round(x)} ${Math.round(y)}q${Math.round(long / 2)} ${Math.round((luck(i, 6) - 0.5) * 26)} ${Math.round(long)} 0`,
        stroke: luck(i, 2) < 0.5 ? '#fff' : '#000',
        'stroke-width': 3 + luck(i, 3) * 9,
        opacity: 0.05 + luck(i, 1) * 0.07,
      });
    });
    const w = `${id}w`;
    return {
      defs: [
        ...worn(stage, w),
        part('clipPath', { id: `${id}c` }, use()),
        part(
          'linearGradient',
          { id: `${id}g`, x1: 0, x2: 0, y1: 0, y2: laid.high, gradientUnits: 'userSpaceOnUse' },
          part('stop', { offset: 0, 'stop-color': tint(inks.ink, 0.1) }),
          part('stop', { offset: 1, 'stop-color': tint(inks.ink, -0.1) }),
        ),
        // the gap: where the letters stand, a finger wider, there is no shadow
        part(
          'mask',
          { id: `${id}m`, maskUnits: 'userSpaceOnUse', ...room },
          part('rect', { ...room, fill: '#fff' }),
          use({ fill: '#000', stroke: '#000', 'stroke-width': 30, 'stroke-linejoin': 'round' }),
        ),
        // the light: only the upper left of each letter is far enough from its own lower right
        part(
          'mask',
          { id: `${id}l`, maskUnits: 'userSpaceOnUse', ...room },
          part('rect', { ...room, fill: '#fff' }),
          use({ x: 22, y: 24, fill: '#000', stroke: '#000', 'stroke-width': 8 }),
        ),
      ],
      body: [
        part(
          'g',
          { mask: isWorn(stage, w) },
          part('g', { fill: inks.shade, mask: at(`${id}m`) }, ...shadow),
          part(
            'g',
            { 'clip-path': at(`${id}c`) },
            use({ fill: at(`${id}g`) }),
            part('g', { fill: 'none', 'stroke-linecap': 'round' }, ...hairs),
            part(
              'g',
              { transform: 'translate(24 27)', opacity: 0.75 },
              use({ fill: tint(inks.ink, 0.62), mask: at(`${id}l`) }),
            ),
          ),
        ),
      ],
    };
  },
};

/** Chrome looks like chrome because of the place it stands in: the soft picture lies in it, right way up inside, upside down on its edge. */
const chrome: Way = {
  pad: 70,
  most: 90,
  draw(stage) {
    const { id, art, inks, laid, use } = stage;
    const sky = tint(inks.five[3] ?? inks.ink, 0.55);
    const land = tint(inks.five[2] ?? inks.ink, -0.45);
    const rows = laid.rowBoxes.map((row, i) => ({
      y: row.top - 0.04 * (row.low - row.top),
      high: (row.low - row.top) * 1.3,
      key: i,
    }));
    const place = (name: string, turned: boolean) =>
      part(
        'g',
        { id: name },
        ...rows.map(({ y, high }) =>
          art.place
            ? part('image', {
                href: art.place,
                x: -80,
                y: turned ? -y - high : y,
                width: laid.wide + 160,
                height: high,
                preserveAspectRatio: 'none',
                transform: turned ? 'scale(1 -1)' : undefined,
              })
            : part('rect', {
                x: -80,
                y,
                width: laid.wide + 160,
                height: high,
                fill: at(turned ? `${id}t` : `${id}s`),
              }),
        ),
      );
    const stops = (list: [number, string, number?][]) =>
      list.map(([offset, colour, opacity]) =>
        part('stop', { offset, 'stop-color': colour, 'stop-opacity': opacity }),
      );
    const box = { gradientUnits: 'objectBoundingBox', x1: 0, x2: 0, y1: 0, y2: 1 };
    return {
      defs: [
        part('clipPath', { id: `${id}c` }, use()),
        part(
          'linearGradient',
          { id: `${id}s`, ...box },
          ...stops([
            [0, sky],
            [0.45, '#ffffff'],
            [0.5, land],
            [1, tint(land, 0.4)],
          ]),
        ),
        part(
          'linearGradient',
          { id: `${id}t`, ...box },
          ...stops([
            [0, tint(land, 0.4)],
            [0.5, land],
            [0.55, '#ffffff'],
            [1, sky],
          ]),
        ),
        // the sky is brightest where it meets the ground, and the ground darkest there
        part(
          'linearGradient',
          { id: `${id}h`, ...box },
          ...stops([
            [0, '#ffffff', 0.1],
            [0.3, '#ffffff', 0.55],
            [0.49, '#ffffff', 0.98],
            [0.5, '#05070d', 0.82],
            [0.66, '#05070d', 0.35],
            [0.85, '#ffffff', 0.15],
            [1, '#ffffff', 0.6],
          ]),
        ),
        part(
          'linearGradient',
          { id: `${id}e`, ...box },
          ...stops([
            [0, '#ffffff', 0.9],
            [0.4, '#05070d', 0.5],
            [0.52, '#ffffff', 0.85],
            [1, '#05070d', 0.75],
          ]),
        ),
      ],
      body: [
        use({ x: 26, y: 38, fill: '#05070d', opacity: 0.4 }),
        use({ stroke: '#12141a', 'stroke-width': 26, 'stroke-linejoin': 'round', fill: '#12141a' }),
        part(
          'g',
          { 'clip-path': at(`${id}c`) },
          place(`${id}i`, false),
          ...rows.map(({ y, high }) =>
            part('rect', { x: -80, y, width: laid.wide + 160, height: high, fill: at(`${id}h`) }),
          ),
          // the edge that turns away from you mirrors the other half of the street
          use({
            fill: 'none',
            stroke: at(`${id}e`),
            'stroke-width': 58,
            'stroke-linejoin': 'round',
          }),
          use({ fill: 'none', stroke: '#ffffff', 'stroke-width': 9, opacity: 0.85 }),
          use({ x: -5, y: -7, fill: 'none', stroke: '#05070d', 'stroke-width': 7, opacity: 0.35 }),
        ),
      ],
    };
  },
};

/** Thousands of tiny mirrors, poured on glue. Their brightest jump about, and stand still for whoever asked for less motion. */
const glitter: Way = {
  pad: 120,
  most: 90,
  draw(stage) {
    const { id, art, inks, laid, luck, use } = stage;
    const grain = 760;
    const tile = (name: string, href: string) =>
      part(
        'pattern',
        { id: name, patternUnits: 'userSpaceOnUse', width: grain, height: grain },
        part('image', { href, width: grain, height: grain, preserveAspectRatio: 'none' }),
      );
    const stars = Array.from({ length: Math.min(9, 3 + stage.laid.letters.length) }, (_, i) => {
      const letter = laid.letters[Math.floor(luck(i, 21) * laid.letters.length)];
      if (!letter) return null;
      const lines = flat(letter.path, 3);
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 12; tries++) {
        x = letter.box.left + luck(i, 30 + tries) * (letter.box.right - letter.box.left);
        y = letter.box.top + luck(i, 50 + tries) * (letter.box.low - letter.box.top);
        if (inside(lines, x, y)) break;
      }
      const r = 46 + luck(i, 23) * 60;
      const points = Array.from({ length: 8 }, (_, j) => {
        const l = j % 2 ? r * 0.12 : r;
        const a = (j * Math.PI) / 4;
        return `${Math.round(x + Math.cos(a) * l)} ${Math.round(y + Math.sin(a) * l)}`;
      });
      return part('path', { d: `M${points.join('L')}z`, class: `hz-star hz-star${i % 3}` });
    });
    const room = { x: -200, y: -200, width: laid.wide + 400, height: laid.high + 400 };
    return {
      moves: true,
      defs: [
        part('clipPath', { id: `${id}c` }, use()),
        ...(art.glitter ? [tile(`${id}g`, art.glitter)] : []),
        ...(art.spark ? [tile(`${id}k`, art.spark)] : []),
      ],
      body: [
        part(
          'g',
          { 'stroke-linejoin': 'round' },
          use({
            x: 26,
            y: 36,
            fill: tint(inks.ink, -0.72),
            stroke: tint(inks.ink, -0.72),
            'stroke-width': 150,
          }),
          use({ fill: '#fff', stroke: '#fff', 'stroke-width': 130 }),
          use({ fill: inks.ink, stroke: tint(inks.ink, -0.45), 'stroke-width': 36 }),
        ),
        part(
          'g',
          { 'clip-path': at(`${id}c`) },
          art.glitter && part('rect', { ...room, fill: at(`${id}g`) }),
          art.spark && part('rect', { ...room, fill: at(`${id}k`), class: 'hz-spark' }),
        ),
        part('g', { fill: '#fff' }, ...stars),
      ],
    };
  },
};

/** Tin letters with a rim, and a bulb every hand's breadth. They run, and one of them has had enough. */
const bulbs: Way = {
  pad: 200,
  most: 48,
  set: STICKS,
  draw(stage) {
    const { inks, laid, lit, luck } = stage;
    const size = laid.cap;
    const lines = laid.letters.flatMap((letter) => {
      const k = (letter.box.right - letter.box.left) / stickWide(letter.ch);
      const top = letter.box.low - 600 * k;
      return sticksOf(letter.ch).map((line) =>
        line.map(([x, y]) => [letter.box.left + x * k, top + y * k] as [number, number]),
      );
    });
    const broad = size * 0.225;
    const gap = size * 0.158;
    const d = lines
      .map((line) => `M${line.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L')}`)
      .join('');
    const spots: [number, number][] = [];
    for (const line of lines) {
      const far: number[] = [0];
      for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]] as [[number, number], [number, number]];
        far.push((far[i - 1] as number) + Math.hypot(b[0] - a[0], b[1] - a[1]));
      }
      const all = far[far.length - 1] as number;
      if (all < gap / 2) {
        spots.push(line[0] as [number, number]);
        continue;
      }
      const n = Math.max(1, Math.round(all / gap));
      for (let j = 0; j <= n; j++) {
        const want = (all * j) / n;
        let i = 1;
        while (i < far.length - 1 && (far[i] as number) < want) i++;
        const [a, b] = [line[i - 1], line[i]] as [[number, number], [number, number]];
        const t =
          (want - (far[i - 1] as number)) /
          Math.max(1, (far[i] as number) - (far[i - 1] as number));
        const x = a[0] + (b[0] - a[0]) * t;
        const y = a[1] + (b[1] - a[1]) * t;
        if (spots.every(([px, py]) => Math.hypot(px - x, py - y) > gap * 0.62)) spots.push([x, y]);
      }
    }
    const dead = Math.floor(luck(spots.length, 7) * spots.length);
    const r = size * 0.043;
    // a line of no length with round ends is a dot: one path for all the bulbs of a kind
    const dots = (which: (i: number) => boolean, set: Record<string, string | number>, grow = 1) =>
      part('path', {
        d: spots
          .map(([x, y], i) => (which(i) ? `M${Math.round(x)} ${Math.round(y)}h.1` : ''))
          .join(''),
        'stroke-width': r * 2 * grow,
        'stroke-linecap': 'round',
        fill: 'none',
        ...set,
      });
    const tin = (wide: number, colour: string, dx = 0, dy = 0) =>
      part('path', {
        d,
        fill: 'none',
        stroke: colour,
        'stroke-width': wide,
        'stroke-linecap': 'square',
        'stroke-linejoin': 'miter',
        'stroke-miterlimit': 3,
        transform: dx || dy ? `translate(${Math.round(dx)} ${Math.round(dy)})` : undefined,
      });
    const deep = size * 0.07;
    const on = lit > 0.02;
    const glow = [
      [6.4, 0.035],
      [4.8, 0.05],
      [3.5, 0.08],
      [2.4, 0.14],
      [1.6, 0.24],
    ] as const;
    const runs = [0, 1, 2].map((phase) => {
      const mine = (i: number) => i !== dead && i % 3 === phase;
      return part(
        'g',
        { class: on ? `hz-bulb hz-bulb${phase}` : undefined },
        ...(on
          ? glow.map(([grow, o]) => dots(mine, { stroke: inks.lamp, opacity: o * lit }, grow))
          : []),
        dots(mine, { stroke: on ? inks.lamp : tint(inks.lamp, 0.55) }),
        dots(mine, { stroke: on ? '#fffdf2' : '#ffffff' }, on ? 0.62 : 0.3),
      );
    });
    return {
      moves: on,
      body: [
        ...[1, 0.75, 0.5, 0.25].map((t) =>
          tin(broad, tint(inks.ink, -0.66), deep * t * 0.8, deep * t),
        ),
        tin(broad, tint(inks.ink, 0.5)),
        tin(broad - size * 0.034, tint(inks.ink, -0.34)),
        tin(broad - size * 0.058, inks.ink),
        dots(
          () => true,
          {
            stroke: '#000',
            opacity: 0.42,
            transform: `translate(${Math.round(r * 0.35)} ${Math.round(r * 0.45)})`,
          },
          1.14,
        ),
        // unlit glass under the light, so a bulb that goes out is still a bulb
        dots(() => true, { stroke: tint(inks.lamp, -0.5) }),
        dots((i) => i === dead, { stroke: '#55524b' }),
        dots((i) => i === dead, { stroke: '#8d897f' }, 0.4),
        ...runs,
      ],
    };
  },
};

/** How large one closed piece of an outline is, from the stroke it begins with. */
function across(all: readonly Stroke[], from: number): number {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = from; i < all.length; i++) {
    const { how, to } = all[i] as Stroke;
    if (how === 'z') break;
    for (const [x, y] of to) {
      xs.push(x);
      ys.push(y);
    }
  }
  return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
}

/** Out of pictures, with scissors: straight snips where the letter is round, white paper along the cut, each glued on by itself. */
const cut: Way = {
  pad: 170,
  most: 44,
  draw(stage) {
    const { id, art, inks, laid, luck } = stage;
    const photos = art.photos ?? [];
    const papers = art.papers ?? [];
    // colours that stand out from the wall come first; the wall's own colour never
    const stands = inks.five.filter((c) => apart(c, RIM) >= 1.9 && c !== inks.ground);
    const colours = stands.length > 1 ? stands : [inks.ink, inks.shade];
    const defs: Part[] = [];
    const body: Part[] = [];
    laid.letters.forEach((letter, i) => {
      const { box } = letter;
      const wide = box.right - box.left;
      const high = box.low - box.top;
      const mx = (box.left + box.right) / 2;
      const my = (box.top + box.low) / 2;
      let n = 0;
      let last: readonly [number, number] = [0, 0];
      const slip = ([x, y]: readonly [number, number]) => {
        n++;
        return `${Math.round(x + (luck(i * 97 + n, 1) - 0.5) * 20)} ${Math.round(y + (luck(i * 97 + n, 2) - 0.5) * 20)}`;
      };
      let d = '';
      const all = strokes(letter.path);
      let small = false;
      for (const [j, { how, to }] of all.entries()) {
        if (how === 'z') {
          d += 'z';
          continue;
        }
        const end = to[to.length - 1] as readonly [number, number];
        if (how === 'm') {
          d += `M${slip(end)}`;
          // the dot of an i, two dots on an e: cut with care, or nothing is left of them
          small = across(all, j) < 190;
        } else {
          const far = Math.hypot(end[0] - last[0], end[1] - last[1]);
          // scissors go straight: a small curve is one snip, a large one two
          if (how !== 'l' && far > (small ? 50 : 110)) {
            const a = to[0] as readonly [number, number];
            const b = to[to.length - 2] as readonly [number, number];
            d += `L${slip([last[0] * 0.125 + a[0] * 0.375 + b[0] * 0.375 + end[0] * 0.125, last[1] * 0.125 + a[1] * 0.375 + b[1] * 0.375 + end[1] * 0.125])}`;
          }
          if (far < (small ? 8 : 28)) continue;
          d += `L${slip(end)}`;
        }
        last = end;
      }
      const own = `${id}${i}`;
      const size = Math.max(wide, high) * (photos.length ? 2.1 : 1);
      const photo = photos.length ? photos[Math.floor(luck(i, 8) * photos.length)] : undefined;
      const paper = papers.length ? papers[Math.floor(luck(i, 9) * papers.length)] : undefined;
      const colour = colours[(i * 2 + (i >> 2)) % Math.max(1, colours.length)] ?? inks.ink;
      defs.push(part('path', { id: own, d }));
      if (photo || paper) {
        defs.push(part('clipPath', { id: `${own}c` }, part('use', { href: `#${own}` })));
      }
      const lean = (luck(i, 6) - 0.5) * 11;
      const up = (luck(i, 5) - 0.5) * 70;
      const rim = { 'stroke-linejoin': 'bevel' as const };
      body.push(
        part(
          'g',
          {
            transform: `translate(0 ${Math.round(up)}) rotate(${lean.toFixed(1)} ${Math.round(mx)} ${Math.round(my)})`,
          },
          part('use', {
            href: `#${own}`,
            x: 20,
            y: 26,
            fill: '#05070d',
            stroke: '#05070d',
            'stroke-width': 88,
            opacity: 0.3,
            ...rim,
          }),
          part('use', {
            href: `#${own}`,
            fill: RIM,
            stroke: RIM,
            'stroke-width': 88,
            ...rim,
          }),
          part('use', { href: `#${own}`, fill: colour }),
          (photo || paper) &&
            part(
              'g',
              { 'clip-path': at(`${own}c`) },
              !photo &&
                part('rect', {
                  x: box.left - 20,
                  y: box.top - 20,
                  width: wide + 40,
                  height: high + 40,
                  fill: colour,
                }),
              part('image', {
                href: (photo ?? paper) as string,
                x: box.left - luck(i, 3) * (size - wide),
                y: box.top - luck(i, 4) * (size - high),
                width: size,
                height: size,
                preserveAspectRatio: 'xMidYMid slice',
                class: photo ? undefined : 'hz-relief',
              }),
            ),
        ),
      );
    });
    return { defs, body };
  },
};

/** Printed, cut round in one piece, stuck on in a hurry. */
const sticker: Way = {
  pad: 170,
  most: 90,
  draw(stage) {
    const { id, inks, laid, use } = stage;
    const s = 46;
    const w = `${id}w`;
    const dots = laid.rowBoxes.flatMap((row) => {
      const mid = row.top + (row.low - row.top) * 0.56;
      const out: Part[] = [];
      for (let y = 0; mid + (y - 5) * s < row.low + 260; y++) {
        const r = Math.min(1, (y + 1) / 6) * s * 0.74;
        const line = Math.round(mid + (y - 5) * s);
        const from = (y % 2) * (s / 2) - s;
        out.push(
          part('path', {
            d: `M${from} ${line}H${Math.round(laid.wide + s)}`,
            'stroke-width': r * 2,
            'stroke-dasharray': `0 ${s}`,
          }),
        );
        if (r >= s * 0.73 && y > 7) {
          // from here on the dots have grown together
          out.push(
            part('path', {
              d: `M-60 ${line}H${Math.round(laid.wide + 60)}V${Math.round(row.low + 230)}H-60z`,
              fill: inks.second,
              stroke: 'none',
            }),
          );
          break;
        }
      }
      return out;
    });
    return {
      defs: [
        ...worn(stage, w),
        part('clipPath', { id: `${id}c` }, use()),
        part(
          'linearGradient',
          {
            id: `${id}g`,
            x1: 0,
            y1: 0,
            x2: laid.wide * 0.5,
            y2: laid.high * 1.6,
            gradientUnits: 'userSpaceOnUse',
          },
          ...(
            [
              [0.18, 0],
              [0.3, 0.3],
              [0.42, 0.05],
              [0.6, 0.16],
              [0.7, 0],
            ] as const
          ).map(([offset, o]) => part('stop', { offset, 'stop-color': '#fff', 'stop-opacity': o })),
        ),
      ],
      body: [
        part(
          'g',
          { 'stroke-linejoin': 'round', mask: isWorn(stage, w) },
          use({
            x: 20,
            y: 30,
            fill: '#05070d',
            stroke: '#05070d',
            'stroke-width': 240,
            opacity: 0.34,
          }),
          use({ fill: '#f7f6f1', stroke: '#f7f6f1', 'stroke-width': 240 }),
          use({ fill: inks.ink }),
          part(
            'g',
            {
              'clip-path': at(`${id}c`),
              stroke: inks.second,
              'stroke-linecap': 'round',
              fill: 'none',
            },
            ...dots,
          ),
          use({ fill: 'none', stroke: '#17161c', 'stroke-width': 28 }),
          use({ fill: at(`${id}g`), stroke: at(`${id}g`), 'stroke-width': 240 }),
        ),
      ],
    };
  },
};

/** The title of a game: a grid of whole squares, three inks, a dark edge and a shadow. */
const pixels: Way = {
  pad: 260,
  most: 48,
  draw(stage) {
    const { inks, laid } = stage;
    // the arcade's own letters stand on eight squares; any other lettering is laid on a grid just as coarse
    const usual =
      laid.letters.reduce((sum, l) => sum + l.box.right - l.box.left, 0) / laid.letters.length;
    const cell = laid.cap >= 990 ? laid.cap / 8 : Math.min(laid.cap / 13, usual / 8);
    const cols = Math.ceil(laid.wide / cell);
    const rows = Math.ceil(laid.high / cell);
    const on = new Uint8Array((cols + 6) * (rows + 6));
    const wide = cols + 6;
    const key = (x: number, y: number) => (y + 3) * wide + x + 3;
    for (const letter of laid.letters) {
      const lines = flat(letter.path, 3);
      for (let y = Math.floor(letter.box.top / cell); y * cell < letter.box.low; y++) {
        for (let x = Math.floor(letter.box.left / cell); x * cell < letter.box.right; x++) {
          if (inside(lines, (x + 0.5) * cell, (y + 0.5) * cell)) on[key(x, y)] = 1;
        }
      }
    }
    const is = (x: number, y: number) =>
      x >= -3 && y >= -3 && x < cols + 3 && y < rows + 3 && on[key(x, y)] === 1;
    const light = lightness(inks.ink) > 0.55;
    const three = light
      ? [tint(inks.ink, 0.5), inks.ink, tint(inks.ink, -0.28)]
      : [tint(inks.ink, 0.55), tint(inks.ink, 0.18), inks.ink];
    const edge = tint(inks.shade, -0.55);
    const paths = new Map<string, string>();
    const c = (v: number) => Math.round(v * cell);
    // squares of one colour that lie beside each other are one long piece, or hairlines show between them
    for (let y = -2; y < rows + 3; y++) {
      let from = -3;
      let now = '';
      for (let x = -2; x <= cols + 3; x++) {
        let ink = '';
        if (x < cols + 3) {
          if (is(x, y)) {
            const row =
              laid.rowBoxes.find((r) => (y + 0.5) * cell < r.low + 200) ?? laid.rowBoxes[0];
            const q = row ? ((y + 0.5) * cell - row.top) / (row.low - row.top) : 0;
            const step = q < 0.34 ? 0 : q < 0.67 ? 1 : 2;
            const mixed = ((q > 0.24 && q < 0.34) || (q > 0.57 && q < 0.67)) && (x + y) % 2 ? 1 : 0;
            ink = three[Math.min(2, step + mixed)] as string;
          } else {
            let near = false;
            for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) near ||= is(x + a, y + b);
            if (near) ink = edge;
            else if (is(x - 2, y - 2) || is(x - 1, y - 2) || is(x - 2, y - 1)) ink = inks.shade;
          }
        }
        if (ink === now) continue;
        if (now) {
          paths.set(
            now,
            `${paths.get(now) ?? ''}M${c(from)} ${c(y)}H${c(x)}V${c(y + 1)}H${c(from)}z`,
          );
        }
        now = ink;
        from = x;
      }
    }
    return {
      body: [
        part(
          'g',
          { 'shape-rendering': 'crispEdges' },
          ...[...paths].map(([fill, d]) => part('path', { d, fill })),
        ),
      ],
    };
  },
};

export const WAYS = { print, paint, chrome, glitter, bulbs, cut, sticker, pixels } as const;
