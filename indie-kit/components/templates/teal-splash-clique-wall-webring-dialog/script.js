(() => {
  'use strict';
  const ring = ['Quiet Lantern', 'Fern Terminal', 'Moth Garden', 'Paper Comet', 'Biscuit Radio', 'Old Pond Notes'];
  document.querySelectorAll('.ik-teal-splash-clique-wall-webring-dialog').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const home = q('#home');
    const cap = q('[data-ik-entercap]');
    const open = (msg, compact) => {
      home.hidden = false;
      root.classList.toggle('ik-teal-splash-clique-wall-webring-dialog--compact', compact);
      cap.textContent = msg;
      home.setAttribute('tabindex', '-1');
      home.focus({ preventScroll: false });
    };
    q('[data-ik-enter]').addEventListener('click', (e) => { e.preventDefault(); open('Door opened: desktop garden.', false); });
    q('[data-ik-mobile]').addEventListener('click', (e) => { e.preventDefault(); open('Door opened: the small phone path.', true); });

    const caption = q('[data-ik-caption]');
    const def = caption.textContent;
    root.querySelectorAll('.ik-teal-splash-clique-wall-webring-dialog__badge a').forEach((a) => {
      const say = () => { caption.textContent = '"' + a.dataset.cap + '"'; };
      a.addEventListener('mouseenter', say); a.addEventListener('focus', say);
      a.addEventListener('mouseleave', () => { caption.textContent = def; });
      a.addEventListener('blur', () => { caption.textContent = def; });
      a.addEventListener('click', (e) => e.preventDefault());
    });

    let here = 2;
    const wrap = (n) => (n + ring.length) % ring.length;
    const draw = () => {
      q('[data-ik-here]').textContent = ring[here];
      q('[data-ik-pos]').textContent = here + 1;
      q('[data-ik-total]').textContent = ring.length;
      q('[data-ik-target]').textContent = ring[wrap(here + 1)];
      q('[data-ik-barname]').textContent = ring[wrap(here + 1)];
    };
    const go = (n) => { here = wrap(n); draw(); };
    q('[data-ik-prev]').addEventListener('click', () => go(here - 1));
    q('[data-ik-next]').addEventListener('click', () => go(here + 1));
    q('[data-ik-random]').addEventListener('click', () => { let n; do { n = Math.floor(Math.random() * ring.length); } while (n === here); go(n); });
    q('[data-ik-barprev]').addEventListener('click', (e) => { e.preventDefault(); go(here - 1); });
    q('[data-ik-barnext]').addEventListener('click', (e) => { e.preventDefault(); go(here + 1); });
    q('[data-ik-target]').addEventListener('click', (e) => e.preventDefault());
    draw();
  });
})();
