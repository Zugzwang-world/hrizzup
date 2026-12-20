/**
 * The font stacks a `font` token may hold: the seven system stacks the indie kit's SPEC.md names, plus
 * `"Trebuchet MS", Tahoma, sans-serif`, which three of the first set use. Never a web font: no file, no network.
 * The list only grows, in the pull request that takes an element using a new system stack.
 */
export const FONT_STACKS: readonly string[] = [
  '"MS Sans Serif", Tahoma, Geneva, Verdana, sans-serif',
  '"Courier New", Courier, monospace',
  '"Comic Sans MS", "Comic Neue", "Chalkboard SE", cursive',
  '"Times New Roman", Times, serif',
  'Georgia, serif',
  'Impact, "Arial Narrow Bold", sans-serif',
  '"Trebuchet MS", sans-serif',
  '"Trebuchet MS", Tahoma, sans-serif',
];
