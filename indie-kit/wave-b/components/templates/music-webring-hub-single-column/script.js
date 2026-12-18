(() => {
  'use strict';

  const ROOT = '.ik-music-webring-hub-single-column';
  const P = 'ik-music-webring-hub-single-column__';
  const KEY = 'ik:music-webring-hub-single-column:pos';
  // No JS animation here; the discs and ticker are CSS and stop under prefers-reduced-motion.

  document.querySelectorAll(ROOT).forEach((root) => {
    /* Button code: show, hide and copy */
    const toggle = root.querySelector('.' + P + 'code-toggle');
    const box = root.querySelector('.' + P + 'code');
    const copy = root.querySelector('.' + P + 'copy');
    const status = root.querySelector('.' + P + 'copy-status');
    const code = root.querySelector('.' + P + 'code-text');
    let clearTimer = 0;

    if (toggle && box) {
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        box.hidden = open;
        toggle.textContent = open ? 'show the code' : 'hide the code';
      });
    }

    const say = (text) => {
      if (!status) return;
      status.textContent = text;
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => { status.textContent = ''; }, 2500);
    };

    const selectCode = () => {
      try {
        const range = document.createRange();
        range.selectNodeContents(code);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (e) { /* selection not available */ }
    };

    if (copy && code) {
      copy.addEventListener('click', () => {
        const text = code.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(
            () => say('copied! paste it on your page'),
            () => { selectCode(); say('selected: press Ctrl+C to copy'); }
          );
        } else {
          selectCode();
          say('selected: press Ctrl+C to copy');
        }
      });
    }

    /* Ring widget: prev, random and next through the member list */
    const members = (root.getAttribute('data-ik-members') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const site = root.querySelector('.' + P + 'ring-site');
    const count = root.querySelector('.' + P + 'ring-count');
    if (!members.length || !site) return;

    let pos = 0;
    try {
      const saved = parseInt(window.localStorage.getItem(KEY), 10);
      if (saved >= 0 && saved < members.length) pos = saved;
    } catch (e) { /* storage blocked */ }

    const show = () => {
      site.textContent = members[pos];
      if (count) count.textContent = '(' + (pos + 1) + ' of ' + members.length + ')';
      try { window.localStorage.setItem(KEY, String(pos)); } catch (e) { /* storage blocked */ }
    };

    root.querySelectorAll('.' + P + 'ring-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const step = btn.getAttribute('data-ik-step');
        if (step === 'random') {
          if (members.length > 1) {
            let next = pos;
            while (next === pos) next = Math.floor(Math.random() * members.length);
            pos = next;
          }
        } else {
          const n = parseInt(step, 10) || 1;
          pos = (pos + n + members.length) % members.length;
        }
        show();
      });
    });

    show();
  });
})();
