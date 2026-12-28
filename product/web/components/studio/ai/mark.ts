/** The thin line that runs once round what was just changed, with the name of whose AI it was. */
const quiet = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function markOn(marks: HTMLElement | null, node: HTMLElement, name: string): void {
  if (!marks) return;
  const zero = marks.getBoundingClientRect();
  const rect = node.getBoundingClientRect();
  // The page cuts at its edge, so the line stays a little inside of it.
  const right = (marks.parentElement?.getBoundingClientRect().right ?? window.innerWidth) - 2;
  const x = Math.max(rect.left - 5, zero.left + 2);
  const w = Math.min(rect.right + 5, right) - x;
  const h = rect.height + 10;
  if (w < 8 || h < 8) return;

  const box = document.createElement('div');
  box.className = 'hz-mark';
  box.style.cssText = `left:${x - zero.left}px;top:${rect.top - 5 - zero.top}px;width:${w}px;height:${h}px`;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const line of ['under', 'over']) {
    const shape = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    shape.setAttribute('x', '1.5');
    shape.setAttribute('y', '1.5');
    shape.setAttribute('width', String(w - 3));
    shape.setAttribute('height', String(h - 3));
    shape.setAttribute('pathLength', '1');
    shape.setAttribute('class', line);
    svg.append(shape);
  }
  box.append(svg);
  if (name) {
    const label = document.createElement('span');
    label.textContent = name;
    box.append(label);
  }
  marks.append(box);
  const calm = quiet();
  if (!calm)
    for (const shape of svg.children)
      shape.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        id: 'hz-mark',
        duration: 700,
        easing: 'cubic-bezier(.4, 0, .2, 1)',
        fill: 'backwards',
      });
  setTimeout(() => {
    if (calm) return box.remove();
    const gone = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, id: 'hz-mark' });
    gone.onfinish = () => box.remove();
    gone.oncancel = () => box.remove();
  }, 1300);
}
