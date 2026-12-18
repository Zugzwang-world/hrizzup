(() => {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const SPOTS = [[26, 62], [70, 72], [60, 42], [32, 84], [78, 34], [44, 54], [20, 40], [84, 58]];

  document.querySelectorAll('.ik-rubber-stamp-marks').forEach((root) => {
    const paper = root.querySelector('[data-ik-paper]');
    const layer = root.querySelector('[data-ik-marks]');
    const status = root.querySelector('[data-ik-status]');
    const form = root.querySelector('form');
    if (!paper || !layer || !form) return;
    const max = parseInt(root.dataset.ikMax, 10) || 14;
    let turn = 0;
    root.dataset.ikInk = form.elements.ink.value;

    form.addEventListener('change', () => { root.dataset.ikInk = form.elements.ink.value; });

    const count = () => {
      const n = layer.children.length;
      if (status) status.textContent = `${n} ${n === 1 ? 'stamp' : 'stamps'} on this page`;
    };

    const stamp = (x, y) => {
      const kind = form.elements.stamp.value;
      const ink = form.elements.ink.value;
      const mark = document.createElementNS(SVG, 'svg');
      mark.setAttribute('class', `ik-rubber-stamp-marks__mark ik-rubber-stamp-marks__mark--${kind} ik-rubber-stamp-marks__mark--${ink}`);
      mark.setAttribute('aria-hidden', 'true');
      mark.setAttribute('viewBox', kind === 'round' ? '0 0 160 160' : (kind === 'cat' ? '0 0 220 96' : '0 0 220 80'));
      const use = document.createElementNS(SVG, 'use');
      use.setAttribute('href', `#ik-rubber-stamp-marks-${kind}`);
      mark.appendChild(use);
      mark.style.setProperty('--x', x.toFixed(1));
      mark.style.setProperty('--y', y.toFixed(1));
      mark.style.setProperty('--r', (Math.random() * 24 - 12).toFixed(1));
      layer.appendChild(mark);
      while (layer.children.length > max) layer.firstElementChild.remove();
      count();
    };

    paper.addEventListener('click', (event) => {
      const box = paper.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = Math.min(92, Math.max(8, ((event.clientX - box.left) / box.width) * 100));
      const y = Math.min(92, Math.max(8, ((event.clientY - box.top) / box.height) * 100));
      stamp(x, y);
    });

    root.querySelector('[data-ik-action="stamp"]').addEventListener('click', () => {
      const spot = SPOTS[turn % SPOTS.length];
      turn += 1;
      stamp(spot[0], spot[1]);
    });
    root.querySelector('[data-ik-action="clear"]').addEventListener('click', () => {
      layer.replaceChildren();
      count();
    });
    count();
  });
})();
