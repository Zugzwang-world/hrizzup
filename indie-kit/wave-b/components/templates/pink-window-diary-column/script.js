(() => {
  'use strict';

  const ROOT = '.ik-pink-window-diary-column';
  const P = 'ik-pink-window-diary-column';

  document.querySelectorAll(ROOT).forEach((root) => {
    const copiedText = root.getAttribute('data-ik-copied-text') || 'copied!';
    const moreLabel = root.getAttribute('data-ik-more-label') || 'show older notes';
    const lessLabel = root.getAttribute('data-ik-less-label') || 'hide older notes';

    // Update log: show or hide the older entries.
    const toggle = root.querySelector('.' + P + '__toggle');
    const older = root.querySelector('.' + P + '__log--older');
    if (toggle && older) {
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        older.hidden = open;
        toggle.textContent = open ? moreLabel : lessLabel;
      });
    }

    // Link-me box: copy the button code.
    const copy = root.querySelector('.' + P + '__copy');
    const code = root.querySelector('.' + P + '__code');
    const status = root.querySelector('.' + P + '__copy-status');
    if (copy && code) {
      let timer = 0;
      const say = (text) => {
        if (!status) return;
        status.textContent = text;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => { status.textContent = ''; }, 4000);
      };
      const fallback = () => {
        code.focus();
        code.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        say(ok ? copiedText : 'selected: press Ctrl+C to copy');
      };
      copy.addEventListener('click', () => {
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(code.value).then(() => say(copiedText), fallback);
        } else {
          fallback();
        }
      });
    }
  });
})();
