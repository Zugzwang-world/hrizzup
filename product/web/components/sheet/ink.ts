/** How thick each pen draws, on a sheet 1000 wide. */
export const PEN = { fine: 5, brush: 13, marker: 26 } as const;

/** A smooth line through the points somebody's finger left. */
export function curve(path: string): string {
  const n = path.split(' ').map(Number);
  if (n.length < 2 || n.some((value) => !Number.isFinite(value))) return '';
  if (n.length < 6) return `M${n[0]} ${n[1]}L${n[2] ?? (n[0] as number) + 0.1} ${n[3] ?? n[1]}`;
  let d = `M${n[0]} ${n[1]}`;
  for (let at = 2; at < n.length - 3; at += 2) {
    const [x, y, u, v] = [n[at], n[at + 1], n[at + 2], n[at + 3]] as [
      number,
      number,
      number,
      number,
    ];
    d += `Q${x} ${y} ${(x + u) / 2} ${(y + v) / 2}`;
  }
  return `${d}L${n.at(-2)} ${n.at(-1)}`;
}
