(() => {
  'use strict';
  document.querySelectorAll('.ik-commission-status-line').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const key = 'ik:commission-status-line';
    const total = Number(root.dataset.ikTotal) || 5;
    const free = Number(root.dataset.ikSlots) || 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { const s = localStorage.getItem(key); if (s === 'open' || s === 'closed') root.dataset.ikStatus = s; } catch (e) { /* ignore */ }
    const draw = () => {
      const open = root.dataset.ikStatus !== 'closed';
      q('.ik-commission-status-line__state').textContent = open ? 'OPEN' : 'CLOSED';
      q('.ik-commission-status-line__word').textContent = open ? 'open' : 'closed';
      q('.ik-commission-status-line__count').textContent = open ? free + ' of ' + total + ' slots free' : 'queue full, check back soon';
      const pips = q('.ik-commission-status-line__pips');
      pips.textContent = '';
      for (let i = 0; i < total; i++) {
        const p = document.createElement('i');
        p.className = 'ik-commission-status-line__pip' + (!open || i >= free ? ' ik-commission-status-line__pip--taken' : '');
        pips.appendChild(p);
      }
    };
    q('.ik-commission-status-line__flip').addEventListener('click', () => {
      root.dataset.ikStatus = root.dataset.ikStatus === 'closed' ? 'open' : 'closed';
      try { localStorage.setItem(key, root.dataset.ikStatus); } catch (e) { /* ignore */ }
      const sign = q('.ik-commission-status-line__sign');
      if (!reduce) { sign.style.animation = 'none'; void sign.offsetWidth; sign.style.animation = ''; }
      draw();
    });
    draw();
  });
})();
