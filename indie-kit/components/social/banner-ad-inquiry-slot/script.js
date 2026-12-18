(() => {
  'use strict';

  document.querySelectorAll('.ik-banner-ad-inquiry-slot').forEach((root) => {
    const sizes = root.querySelectorAll('.ik-banner-ad-inquiry-slot__size');
    const label = root.querySelector('.ik-banner-ad-inquiry-slot__slot-size');
    const form = root.querySelector('.ik-banner-ad-inquiry-slot__form');
    const input = root.querySelector('.ik-banner-ad-inquiry-slot__input');
    const draft = root.querySelector('.ik-banner-ad-inquiry-slot__draft');
    const area = root.querySelector('.ik-banner-ad-inquiry-slot__textarea');
    const copy = root.querySelector('.ik-banner-ad-inquiry-slot__copy');
    const copied = root.querySelector('.ik-banner-ad-inquiry-slot__copied');

    const setSize = (size) => {
      root.dataset.ikSize = size;
      sizes.forEach((b) => b.setAttribute('aria-pressed', b.dataset.size === size ? 'true' : 'false'));
      if (label) label.textContent = size.replace('x', ' \u00d7 ');
      if (area && !draft.hidden) write();
    };

    const write = () => {
      const who = (input && input.value.trim()) || 'a friendly stranger';
      area.value = 'Hi! I am ' + who + ' and I would like to put a ' + root.dataset.ikSize +
        ' banner on your site. It is hand-made, it is polite, and it has no sound. Is the slot free?';
    };

    sizes.forEach((b) => b.addEventListener('click', () => setSize(b.dataset.size)));
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      write();
      draft.hidden = false;
      if (copied) copied.textContent = '';
    });
    if (copy) copy.addEventListener('click', () => {
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      if (copied) copied.textContent = ok ? 'Copied. Now paste it into an email.' : 'Selected: press Ctrl+C.';
    });
    setSize(root.dataset.ikSize || '468x60');
  });
})();
