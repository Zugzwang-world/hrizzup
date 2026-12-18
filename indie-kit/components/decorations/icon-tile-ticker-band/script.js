(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const CLS = 'ik-icon-tile-ticker-band';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 8x8 pixel art: a = main colour, b = accent colour, . = empty
  const ART = {
    frog: ['.aa..aa.', 'aabaabaa', 'aaaaaaaa', 'a.aaaa.a', 'aaaaaaaa', 'abbaabba', '.aaaaaa.', 'aa....aa'],
    star: ['...aa...', '...aa...', 'aaaaaaaa', '.abbbba.', '..abba..', '.abbbba.', '.aa..aa.', 'a......a'],
    cherry: ['.....aa.', '...aa.a.', '..a..a..', '..a...a.', '.bbb.bbb', 'bbabbbab', 'bbbbbbbb', '.bb..bb.']
  };

  function sprite(name) {
    const rows = ART[name] || ART.star;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('class', `${CLS}__icon`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x);
        r.setAttribute('y', y);
        r.setAttribute('width', 1);
        r.setAttribute('height', 1);
        r.setAttribute('class', ch === 'a' ? `${CLS}__a` : `${CLS}__b`);
        svg.appendChild(r);
      });
    });
    return svg;
  }

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    const name = root.dataset.ikIcon || 'star';
    const tracks = root.querySelectorAll(`.${CLS}__track`);
    const pause = root.querySelector(`.${CLS}__pause`);
    const label = root.querySelector(`.${CLS}__label`);
    if (label && root.dataset.ikLabel) label.textContent = root.dataset.ikLabel;

    const fill = () => {
      tracks.forEach((track) => {
        const side = track.parentElement;
        const iconW = parseFloat(getComputedStyle(root).getPropertyValue('--ik-icon-size')) || 24;
        const per = Math.ceil((side.clientWidth || 300) / (iconW + 6)) + 2;
        track.textContent = '';
        for (let n = 0; n < per * 2; n += 1) track.appendChild(sprite(name));
        track.style.setProperty('--ik-shift', `${-50}%`);
      });
    };
    fill();
    let timer = 0;
    window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(fill, 150); });

    const setPaused = (p) => {
      root.classList.toggle(`${CLS}--paused`, p);
      if (pause) {
        pause.setAttribute('aria-pressed', String(p));
        pause.textContent = p ? 'play band' : 'pause band';
      }
    };
    setPaused(reduce.matches);
    if (pause) pause.addEventListener('click', () => setPaused(!root.classList.contains(`${CLS}--paused`)));
  });
})();
