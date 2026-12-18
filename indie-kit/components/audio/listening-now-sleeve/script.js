(() => {
  'use strict';
  document.querySelectorAll('.ik-listening-now-sleeve').forEach((root) => {
    const btn = root.querySelector('.ik-listening-now-sleeve__btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const out = root.classList.toggle('ik-listening-now-sleeve--out');
      btn.setAttribute('aria-pressed', String(out));
      btn.textContent = out ? 'tuck the record back' : 'slide the record out';
    });
  });
})();
