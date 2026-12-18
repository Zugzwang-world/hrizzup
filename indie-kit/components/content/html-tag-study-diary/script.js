(() => {
  'use strict';
  document.querySelectorAll('.ik-html-tag-study-diary').forEach((root) => {
    const btn = root.querySelector('[data-ik-peek]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const on = root.classList.toggle('ik-html-tag-study-diary--peek');
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? 'hide the tags' : 'show me the tags';
    });
  });
})();
