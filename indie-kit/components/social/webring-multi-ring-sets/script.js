(() => {
  'use strict';
  const KEY = 'ik:webring-multi-ring-sets';

  document.querySelectorAll('.ik-webring-multi-ring-sets').forEach((root) => {
    const dest = root.querySelector('.ik-webring-multi-ring-sets__dest');
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { saved = {}; }

    root.querySelectorAll('.ik-webring-multi-ring-sets__ring').forEach((ring) => {
      const name = ring.dataset.ikRing;
      const members = (ring.dataset.ikMembers || '').split('|').filter(Boolean);
      const num = ring.querySelector('.ik-webring-multi-ring-sets__num');
      const total = members.length;
      let pos = parseInt(saved[name], 10) || parseInt(ring.dataset.ikPos, 10) || 1;
      pos = Math.min(Math.max(pos, 1), total);

      function show() {
        num.textContent = String(pos);
        try {
          saved[name] = pos;
          localStorage.setItem(KEY, JSON.stringify(saved));
        } catch (err) { /* private mode */ }
      }

      ring.querySelectorAll('[data-ik-go]').forEach((a) => {
        a.addEventListener('click', (ev) => {
          ev.preventDefault();
          const how = a.dataset.ikGo;
          if (how === 'next') pos = (pos % total) + 1;
          else if (how === 'prev') pos = ((pos - 2 + total) % total) + 1;
          else {
            let n = pos;
            while (total > 1 && n === pos) n = 1 + Math.floor(Math.random() * total);
            pos = n;
          }
          show();
          dest.textContent = `${members[pos - 1]}.example (${name}, site ${pos} of ${total})`;
          dest.classList.remove('ik-webring-multi-ring-sets__dest--hop');
          void dest.offsetWidth;
          dest.classList.add('ik-webring-multi-ring-sets__dest--hop');
        });
      });
      show();
    });
  });
})();
