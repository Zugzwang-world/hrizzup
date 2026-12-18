(() => {
  'use strict';
  const KEY = 'ik:guestbook-two-hosts-notice';
  const HOSTS = {
    inkwell: {
      name: 'the Inkwell book',
      text: 'Plain pages, a name box and a message box. Entries wait for my OK before they show.',
      last: 'Latest: "your tomatoes look smug" - Odile, Tuesday',
    },
    pressed: {
      name: 'the Pressed-Leaf book',
      text: 'Lets you pick a leaf stamp. Newest entries first, and replies from me appear right underneath.',
      last: 'Latest: a fern stamp and "came for the moss, stayed for the moss" - Benedek',
    },
  };

  document.querySelectorAll('.ik-guestbook-two-hosts-notice').forEach((root) => {
    const links = root.querySelectorAll('.ik-guestbook-two-hosts-notice__host');
    const detail = root.querySelector('.ik-guestbook-two-hosts-notice__detail');
    const blocker = root.querySelector('.ik-guestbook-two-hosts-notice__blocker');
    const tip = root.querySelector('.ik-guestbook-two-hosts-notice__tip');
    if (!detail) return;

    const choose = (key) => {
      links.forEach((a) => a.setAttribute('aria-pressed', String(a.dataset.ikHost === key)));
      const info = HOSTS[key];
      detail.textContent = '';
      const p = document.createElement('p');
      p.textContent = info.name + ': ' + info.text;
      const last = document.createElement('p');
      last.className = 'ik-guestbook-two-hosts-notice__last';
      last.textContent = info.last;
      const open = document.createElement('a');
      open.className = 'ik-guestbook-two-hosts-notice__open';
      open.href = '#';
      open.textContent = 'open ' + info.name + ' \u2192';
      open.addEventListener('click', (ev) => {
        ev.preventDefault();
        open.textContent = info.name + ' is opening in a new tab... (demo link)';
      });
      detail.append(p, last, open);
      try { localStorage.setItem(KEY + ':host', key); } catch (err) { /* private mode */ }
    };

    let start = root.dataset.ikDefault || '';
    try { start = localStorage.getItem(KEY + ':host') || start; } catch (err) { /* private mode */ }
    if (HOSTS[start]) choose(start);

    links.forEach((a) => {
      a.addEventListener('click', (ev) => { ev.preventDefault(); choose(a.dataset.ikHost); });
    });

    if (blocker && tip) {
      let remembered = false;
      try { remembered = localStorage.getItem(KEY + ':blocker') === '1'; } catch (err) { remembered = false; }
      blocker.checked = remembered;
      tip.hidden = !remembered;
      blocker.addEventListener('change', () => {
        tip.hidden = !blocker.checked;
        try { localStorage.setItem(KEY + ':blocker', blocker.checked ? '1' : '0'); } catch (err) { /* private mode */ }
      });
    }
  });
})();
