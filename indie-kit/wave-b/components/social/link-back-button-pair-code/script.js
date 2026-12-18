(() => {
  'use strict';

  const P = 'ik-link-back-button-pair-code__';
  // The twinkle is CSS only and stops under prefers-reduced-motion; the script just writes code.

  document.querySelectorAll('.ik-link-back-button-pair-code').forEach((root, i) => {
    const href = root.getAttribute('data-ik-href') || '#';
    const name = root.getAttribute('data-ik-name') || 'my site';
    const file = root.getAttribute('data-ik-file') || 'button';
    const box = root.querySelector('.' + P + 'code');
    const copy = root.querySelector('.' + P + 'copy');
    const status = root.querySelector('.' + P + 'status');
    const picks = root.querySelectorAll('.' + P + 'pick');
    let clearTimer = 0;
    if (!box) return;

    const write = (variant) => {
      box.value = '<a href="' + href + '"><img src="' + file + '-' + variant +
        '.gif" width="88" height="31" alt="' + name + '"></a>';
    };

    picks.forEach((pick) => {
      pick.name = 'ik-lbb-pick-' + i;
      pick.addEventListener('change', () => { if (pick.checked) write(pick.value); });
    });
    const first = Array.prototype.find.call(picks, (p) => p.checked) || picks[0];
    write(first ? first.value : 'still');

    const say = (text) => {
      if (!status) return;
      status.textContent = text;
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => { status.textContent = ''; }, 2500);
    };
    const fallback = () => {
      box.focus();
      box.select();
      say('selected: press Ctrl+C to copy');
    };

    if (copy) {
      copy.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(box.value).then(() => say('copied! go paste it somewhere nice'), fallback);
        } else {
          fallback();
        }
      });
    }
  });
})();
