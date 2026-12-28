import { ANSWER, CHAPTERS, EXAMPLES, MOVES, RULES, SMALL, START } from '@hrizzup/remix/told';

/**
 * What somebody copied back, without the text we gave them. People often take the whole chat, and ours stands in it, examples and
 * all: those would be put on their page as if their AI had said them. What a page says is cut out by the two lines round it; our own
 * lines are known, and are found however the app has changed the spaces, the line breaks and the quotes.
 */
export function withoutSent(text: string): string {
  return withoutLines(withoutPage(text));
}

/** From the first line with a name to the last with the same one stands the page. */
function withoutPage(text: string): string {
  const first = new Map<string, number>();
  let out = '';
  let from = 0;
  for (const one of text.matchAll(/(?<![-–—])[-–—]{1,8} ?([2-9A-HJ-NP-Z]{4})(?![\w-])/g)) {
    const name = one[1] as string;
    const began = first.get(name);
    if (began === undefined || began < from) first.set(name, one.index);
    else {
      out += `${text.slice(from, began)}\n`;
      from = one.index + one[0].length;
    }
  }
  return out + text.slice(from);
}

const isSpace = /\s/;
const like = (sign: string) => (/[“”„«»]/.test(sign) ? '"' : /[‘’‚`]/.test(sign) ? "'" : sign);
const tight = (text: string) =>
  [...text]
    .filter((one) => !isSpace.test(one))
    .map(like)
    .join('');

/** Long enough to be nobody else's by chance. */
const SURE = 60;
/** Every line of ours with a move in it; a short one together with the line before it. */
const LINES: readonly string[] = [
  START,
  RULES,
  SMALL,
  ...Object.values(MOVES),
  ...Object.values(ANSWER),
  ...Object.values(CHAPTERS),
  ...EXAMPLES.map(({ answer }) => answer),
].flatMap((text) => {
  const lines = text.split('\n').map(tight).filter(Boolean);
  return lines.flatMap((line, i) => {
    if (!line.includes('{')) return [];
    if (line.length >= SURE) return [line];
    return i > 0 ? [`${lines[i - 1]}${line}`] : [];
  });
});

function withoutLines(text: string): string {
  if (!text.includes('{')) return text;
  let packed = '';
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const sign = text[i] as string;
    if (isSpace.test(sign)) continue;
    packed += like(sign);
    at.push(i);
  }
  const cuts: [from: number, to: number][] = [];
  for (const line of new Set(LINES)) {
    for (let i = packed.indexOf(line); i >= 0; i = packed.indexOf(line, i + line.length)) {
      cuts.push([at[i] as number, (at[i + line.length - 1] as number) + 1]);
    }
  }
  let out = '';
  let from = 0;
  for (const [start, end] of cuts.sort(([a], [b]) => a - b)) {
    if (start > from) out += `${text.slice(from, start)}\n`;
    from = Math.max(from, end);
  }
  return out + text.slice(from);
}
