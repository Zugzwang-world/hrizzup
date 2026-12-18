(() => {
  'use strict';

  document.querySelectorAll('.ik-site-badges-three-buttons').forEach((root) => {
    const badges = [...root.querySelectorAll('.ik-site-badges-three-buttons__badge')];
    const hint = root.querySelector('.ik-site-badges-three-buttons__hint');
    const code = root.querySelector('.ik-site-badges-three-buttons__code');
    const copy = root.querySelector('.ik-site-badges-three-buttons__copy');

    badges.forEach((b) => {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        badges.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        code.textContent = b.dataset.ikCode;
        code.hidden = false;
        copy.hidden = false;
        copy.textContent = 'Copy code';
        hint.textContent = 'Paste this where you want the badge. Save the picture to your own server first.';
      });
    });

    copy.addEventListener('click', () => {
      const text = code.textContent;
      const ok = () => { copy.textContent = 'Copied!'; };
      const manual = () => {
        const range = document.createRange();
        range.selectNodeContents(code);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copy.textContent = 'Selected: press copy';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, manual);
      else manual();
    });
  });
})();
