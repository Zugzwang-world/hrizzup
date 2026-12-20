/**
 * The two ways the text version writes what a person wrote (docs/design/identity-machine.md, section 5.1, and 11.3, rule 11).
 *
 * - `inlineText`: for the owner's one-line text (a display name, a view's title): a backslash before every character CommonMark
 *   could give a meaning inside a line. The database keeps those one line long (`common.one_line`), and the text version never starts
 *   a line with one, so a heading or list marker, a quote or a number can't be made from it.
 * - `fenced`: for everything else the owner wrote (an element's words): a fenced block whose fence is one backtick longer than the
 *   longest run of backticks inside it, so nothing inside can end the block and nothing inside is read as Markdown.
 */

/** A backslash before each of `\ ` * _ [ ] < > & | ~ # !` and nothing else changed. */
export function inlineText(text: string): string {
  return text.replace(/[\\`*_[\]<>&|~#!]/g, (character) => `\\${character}`);
}

/** The longest run of backticks in `text`, 0 when there is none. */
function longestBackticks(text: string): number {
  let longest = 0;
  for (const run of text.match(/`+/g) ?? []) longest = Math.max(longest, run.length);
  return longest;
}

/**
 * A fenced block of the lines, with the info string `text`: the fence is `max(3, longest run of backticks inside + 1)` backticks. A
 * line may hold line breaks of its own; they are kept.
 */
export function fenced(lines: readonly string[]): string {
  const content = lines.join('\n');
  const fence = '`'.repeat(Math.max(3, longestBackticks(content) + 1));
  return `${fence}text\n${content}\n${fence}`;
}
