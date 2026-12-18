(() => {
  'use strict';

  document.querySelectorAll('.ik-contact-links-sticker-card').forEach((root) => {
    const btn = root.querySelector('.ik-contact-links-sticker-card__copy');
    const status = root.querySelector('.ik-contact-links-sticker-card__status');
    if (!btn || !status) return;
    let timer = 0;

    const say = (msg) => {
      status.textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 2600);
    };

    btn.addEventListener('click', () => {
      const text = btn.dataset.ikCopy || '';
      const fallback = () => {
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        field.remove();
        say(ok ? 'copied! ' + text : 'press ctrl+c: ' + text);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => say('copied! ' + text), fallback);
      } else {
        fallback();
      }
    });
  });
})();
