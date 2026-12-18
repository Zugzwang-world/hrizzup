(() => {
  'use strict';
  const KEY = 'ik:webring-explore-label-widget';

  document.querySelectorAll('.ik-webring-explore-label-widget').forEach((root) => {
    const nodes = [...root.querySelectorAll('[data-ik-site]')];
    const title = root.querySelector('[data-ik-title]');
    const blurb = root.querySelector('[data-ik-text]');
    const count = root.querySelector('[data-ik-count]');
    if (!nodes.length) return;

    let current = parseInt(root.dataset.ikActive, 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) current = saved;
    } catch (err) { /* storage off */ }

    const show = (n) => {
      current = ((n % nodes.length) + nodes.length) % nodes.length;
      nodes.forEach((node, i) => {
        if (i === current) node.setAttribute('aria-current', 'true');
        else node.removeAttribute('aria-current');
      });
      const node = nodes[current];
      if (title) title.textContent = node.dataset.ikName;
      if (blurb) blurb.textContent = node.dataset.ikBlurb;
      if (count) count.textContent = `${current + 1} of ${nodes.length}`;
      try { localStorage.setItem(KEY, String(current)); } catch (err) { /* ignore */ }
    };

    nodes.forEach((node, i) => node.addEventListener('click', () => show(i)));
    root.querySelector('[data-ik-prev]').addEventListener('click', () => show(current - 1));
    root.querySelector('[data-ik-next]').addEventListener('click', () => show(current + 1));
    root.querySelector('[data-ik-random]').addEventListener('click', () => {
      let pick = current;
      while (nodes.length > 1 && pick === current) pick = Math.floor(Math.random() * nodes.length);
      show(pick);
    });
    show(current);
  });
})();
