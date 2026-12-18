(() => {
  'use strict';

  document.querySelectorAll('.ik-link-me-two-sizes-code').forEach((root) => {
    const status = root.querySelector('.ik-link-me-two-sizes-code__status');
    let timer = 0;
    const say = (text) => {
      if (!status) return;
      status.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 3000);
    };

    root.querySelectorAll('.ik-link-me-two-sizes-code__size').forEach((card) => {
      const box = card.querySelector('.ik-link-me-two-sizes-code__code');
      const btn = card.querySelector('.ik-link-me-two-sizes-code__copy');
      const size = card.querySelector('.ik-link-me-two-sizes-code__label').firstChild.textContent.trim();
      if (!box || !btn) return;
      box.addEventListener('focus', () => box.select());
      btn.addEventListener('click', async () => {
        box.focus();
        box.select();
        try {
          await navigator.clipboard.writeText(box.value);
          say(`Copied the ${size} code. Please save the image to your own site!`);
        } catch (err) {
          // Clipboard blocked: the text is selected, so Ctrl+C still works.
          say(`Selected. Press Ctrl+C (or Cmd+C) to copy the ${size} code.`);
        }
      });
    });
  });
})();
