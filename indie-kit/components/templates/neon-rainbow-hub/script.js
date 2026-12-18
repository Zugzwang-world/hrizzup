(() => {
  'use strict';
  const KEY = 'ik:neon-rainbow-hub';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-neon-rainbow-hub').forEach((root) => {
    const read = (n) => { try { return localStorage.getItem(KEY + ':' + n); } catch (err) { return null; } };
    const write = (n, v) => { try { localStorage.setItem(KEY + ':' + n, v); } catch (err) { /* private mode */ } };

    // View counter: the demo adds your own visits to the starting number.
    const out = root.querySelector('[data-ik-views-out]');
    if (out) {
      const visits = (parseInt(read('visits'), 10) || 0) + 1;
      write('visits', String(visits));
      const total = (parseInt(root.dataset.ikViews, 10) || 0) + visits;
      out.textContent = String(total);
      out.setAttribute('aria-label', String(total));
    }

    // Enter button glides down to the index
    const enter = root.querySelector('[data-ik-enter]');
    const index = root.querySelector('.ik-neon-rainbow-hub__index');
    if (enter && index) {
      enter.addEventListener('click', (e) => {
        e.preventDefault();
        index.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
        index.focus({ preventScroll: true });
      });
    }

    // Mascot gossip
    const lines = (root.dataset.ikLines || '').split('|').filter(Boolean);
    const bubble = root.querySelector('[data-ik-bubble]');
    const mascot = root.querySelector('[data-ik-mascot]');
    let last = -1;
    if (mascot && bubble && lines.length) {
      mascot.addEventListener('click', () => {
        let n = Math.floor(Math.random() * lines.length);
        if (lines.length > 1 && n === last) n = (n + 1) % lines.length;
        last = n;
        bubble.textContent = lines[n];
      });
    }

    // Mood badge and trade status
    const select = root.querySelector('[data-ik-mood]');
    const badge = root.querySelector('[data-ik-mood-badge]');
    if (select && badge) {
      const saved = read('mood');
      if (saved && [...select.options].some((o) => o.value === saved)) select.value = saved;
      const paint = () => { badge.textContent = 'mood: ' + select.value + ' \u2726'; write('mood', select.value); };
      select.addEventListener('change', paint);
      paint();
    }
    const trades = root.querySelector('[data-ik-trades]');
    if (trades) {
      trades.addEventListener('click', () => {
        const open = trades.getAttribute('aria-pressed') !== 'true';
        trades.setAttribute('aria-pressed', String(open));
        trades.textContent = open ? 'status: open for trades' : 'status: trades closed';
      });
    }

    // Open and close every drawer
    root.querySelectorAll('[data-ik-expand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const open = btn.dataset.ikExpand === 'open';
        root.querySelectorAll('.ik-neon-rainbow-hub__menu details').forEach((d) => { d.open = open; });
      });
    });

    // Clique filter: all, alive, or the graveyard
    const filters = [...root.querySelectorAll('[data-ik-filter]')];
    const items = [...root.querySelectorAll('[data-ik-state]')];
    filters.forEach((f) => {
      f.addEventListener('click', () => {
        const mode = f.dataset.ikFilter;
        filters.forEach((o) => o.setAttribute('aria-pressed', String(o === f)));
        items.forEach((li) => { li.hidden = mode !== 'all' && li.dataset.ikState !== mode; });
      });
    });
  });
})();
