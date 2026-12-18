(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.ik-arcade-icon-row-update-log').forEach((root) => {
    const boxes = root.querySelectorAll('.ik-arcade-icon-row-update-log__goals input');
    const score = root.querySelector('.ik-arcade-icon-row-update-log__score');
    const key = 'ik:arcade-icon-row-update-log:goals';
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (Array.isArray(saved)) boxes.forEach((b, i) => { if (typeof saved[i] === 'boolean') b.checked = saved[i]; });
    } catch (e) { /* ignore */ }
    const update = () => {
      const done = Array.from(boxes).filter((b) => b.checked).length;
      score.textContent = 'Goals cleared: ' + done + ' / ' + boxes.length;
      try { localStorage.setItem(key, JSON.stringify(Array.from(boxes).map((b) => b.checked))); } catch (e) { /* ignore */ }
    };
    boxes.forEach((b) => b.addEventListener('change', update));
    update();

    const btn = root.querySelector('.ik-arcade-icon-row-update-log__copy');
    const area = root.querySelector('.ik-arcade-icon-row-update-log__code textarea');
    const msg = root.querySelector('.ik-arcade-icon-row-update-log__copied');
    btn.addEventListener('click', () => {
      area.focus();
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      msg.textContent = ok ? 'Copied!' : 'Press Ctrl+C';
      if (!reduce.matches) setTimeout(() => { msg.textContent = ''; }, 2500);
    });
  });
})();
