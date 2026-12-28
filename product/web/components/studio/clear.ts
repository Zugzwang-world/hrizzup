/** Where the page shows between the studio's bars, from the top of the window: under the lowest line at the top, above the tools. */
export function roomOf(): { bar: number; floor: number } {
  const edges = (name: string) =>
    [...document.querySelectorAll(`[data-aside="${name}"]`)].map((one) =>
      one.getBoundingClientRect(),
    );
  const [low] = edges('tools');
  return {
    bar: Math.max(0, ...edges('top').map((one) => one.bottom)),
    // On a laptop the tools stand at the side.
    floor: low && low.width > low.height ? low.top : window.innerHeight,
  };
}
