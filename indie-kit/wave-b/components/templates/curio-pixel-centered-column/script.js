(() => {
  'use strict';

  const ROOT = '.ik-curio-pixel-centered-column';

  document.querySelectorAll(ROOT).forEach((root) => {
    const button = root.querySelector(ROOT + '__copy');
    const field = root.querySelector(ROOT + '__code');
    const status = root.querySelector(ROOT + '__status');
    if (!button || !field || !status) return;

    const copiedText = root.getAttribute('data-ik-copied-text') || 'Copied!';
    const failedText = root.getAttribute('data-ik-failed-text') || 'Select the text and copy it by hand.';
    let timer = 0;

    const say = (text) => {
      status.textContent = text;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { status.textContent = ''; }, 4000);
    };

    const fallback = () => {
      field.focus();
      field.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      say(ok ? copiedText : failedText);
    };

    button.addEventListener('click', () => {
      const text = field.value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => say(copiedText), fallback);
      } else {
        fallback();
      }
    });
  });
})();
