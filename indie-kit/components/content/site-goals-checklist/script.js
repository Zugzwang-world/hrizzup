(() => {
  'use strict';
  document.querySelectorAll('.ik-site-goals-checklist').forEach((root) => {
    const key = 'ik:site-goals-checklist';
    const boxes = Array.from(root.querySelectorAll('.ik-site-goals-checklist__box'));
    const fill = root.querySelector('.ik-site-goals-checklist__fill');
    const score = root.querySelector('.ik-site-goals-checklist__score');
    const meter = root.querySelector('.ik-site-goals-checklist__meter');
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (Array.isArray(saved) && saved.length === boxes.length) boxes.forEach((b, i) => { b.checked = !!saved[i]; });
    } catch (e) { /* ignore */ }
    const draw = () => {
      const n = boxes.filter((b) => b.checked).length;
      fill.style.width = Math.round((n / boxes.length) * 100) + '%';
      score.textContent = n + ' of ' + boxes.length + ' done' + (n === boxes.length ? ' - all clear!' : '');
      meter.setAttribute('aria-label', 'Goal progress: ' + n + ' of ' + boxes.length);
      try { localStorage.setItem(key, JSON.stringify(boxes.map((b) => b.checked))); } catch (e) { /* ignore */ }
    };
    boxes.forEach((b) => b.addEventListener('change', draw));
    root.querySelector('.ik-site-goals-checklist__reset').addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); draw(); });
    draw();
  });
})();
