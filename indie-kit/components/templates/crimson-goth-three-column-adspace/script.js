(() => {
  'use strict';
  const KEY = 'ik:crimson-goth-three-column-adspace';
  document.querySelectorAll('.ik-crimson-goth-three-column-adspace').forEach((root) => {
    let done = [];
    try { done = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { done = []; }
    const boxes = root.querySelectorAll('.ik-crimson-goth-three-column-adspace__todo input');
    boxes.forEach((b) => {
      b.checked = done.includes(b.value);
      b.addEventListener('change', () => {
        done = Array.from(boxes).filter((x) => x.checked).map((x) => x.value);
        try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* ignore */ }
      });
    });
    const btn = root.querySelector('.ik-crimson-goth-three-column-adspace__copy');
    const code = root.querySelector('.ik-crimson-goth-three-column-adspace__code');
    const msg = root.querySelector('.ik-crimson-goth-three-column-adspace__copied');
    btn.addEventListener('click', () => {
      const text = code.textContent;
      const ok = () => { msg.textContent = 'copied!'; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, () => { msg.textContent = 'select the code and copy it'; });
      } else {
        const r = document.createRange();
        r.selectNodeContents(code);
        const s = window.getSelection();
        s.removeAllRanges();
        s.addRange(r);
        msg.textContent = 'selected: press copy on your keyboard';
      }
    });
  });
})();
