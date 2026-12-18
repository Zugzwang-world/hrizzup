(() => {
  'use strict';

  document.querySelectorAll('.ik-follow-rss-view-source').forEach((root) => {
    const copy = root.querySelector('[data-ik-copy]');
    const feed = root.querySelector('[data-ik-feed]');
    const toggle = root.querySelector('[data-ik-source]');
    const note = root.querySelector('[data-ik-note]');
    const code = root.querySelector('pre');

    if (copy && feed) {
      copy.addEventListener('click', () => {
        const ok = () => { copy.textContent = 'copied!'; window.setTimeout(() => { copy.textContent = 'copy'; }, 1600); };
        const no = () => { copy.textContent = 'select it by hand'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(feed.textContent).then(ok, no);
        else no();
      });
    }

    if (toggle && code) {
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        code.hidden = !open;
        toggle.textContent = open ? 'hide source' : 'view source?';
        if (note) note.textContent = open ? 'told you. no secrets, just div soup.' : 'yes please, it is all hand-written.';
      });
    }
  });
})();
