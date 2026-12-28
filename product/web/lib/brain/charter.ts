import text from '../../../packages/brain/CHARTER.md?raw';

/** The charter as it stood when the site was built. */
export const CHARTER: string = text;

/** Text with its marks read: plain, strong or slanted. */
export type Run = { text: string; as?: 'strong' | 'em' };
export type Block =
  | { is: 'title' | 'heading' | 'words'; runs: Run[] }
  | { is: 'table'; head: Run[][]; rows: Run[][][] };

const MARKS = /\*\*(.+?)\*\*|\b_(.+?)_\b/g;

function runsOf(line: string): Run[] {
  const runs: Run[] = [];
  let at = 0;
  for (const found of line.matchAll(MARKS)) {
    if (found.index > at) runs.push({ text: line.slice(at, found.index) });
    const [whole, strong, em] = found;
    runs.push(strong ? { text: strong, as: 'strong' } : { text: em as string, as: 'em' });
    at = found.index + whole.length;
  }
  if (at < line.length) runs.push({ text: line.slice(at) });
  return runs;
}

const cellsOf = (line: string) =>
  line
    .split('|')
    .slice(1, -1)
    .map((cell) => runsOf(cell.trim()));

/** Reads as much Markdown as the charter uses: headings, paragraphs, one table, strong and slanted words. */
export function blocksOf(markdown: string): Block[] {
  return markdown
    .trim()
    .split(/\n{2,}/)
    .map((block): Block => {
      const lines = block.split('\n');
      if (block.startsWith('|')) {
        const [head = '', , ...rows] = lines;
        return { is: 'table', head: cellsOf(head), rows: rows.map(cellsOf) };
      }
      const line = lines.join(' ');
      const [, hashes, said] = /^(#+) (.*)$/.exec(line) ?? [];
      if (!said) return { is: 'words', runs: runsOf(line) };
      return { is: hashes === '#' ? 'title' : 'heading', runs: runsOf(said) };
    });
}
