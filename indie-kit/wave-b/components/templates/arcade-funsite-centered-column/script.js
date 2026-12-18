(() => {
  'use strict';

  const ROOT = 'ik-arcade-funsite-centered-column';
  const KEY = 'ik:arcade-funsite-centered-column';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const load = (k) => {
    try { return window.localStorage.getItem(k); } catch (e) { return null; }
  };
  const save = (k, v) => {
    try { window.localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ }
  };

  document.querySelectorAll('.' + ROOT).forEach((root) => {
    const store = root.getAttribute('data-ik-store') || 'site';

    // Housekeeping to-do: remember ticked chores
    root.querySelectorAll('.' + ROOT + '__todo-check').forEach((box) => {
      const k = KEY + ':' + store + ':todo:' + (box.getAttribute('data-ik-key') || '');
      const saved = load(k);
      if (saved !== null) box.checked = saved === '1';
      box.addEventListener('change', () => save(k, box.checked ? '1' : '0'));
    });

    // Snapshot shelf: thumbnails swap the big viewer
    const viewer = root.querySelector('.' + ROOT + '__viewer-shot');
    const caption = root.querySelector('.' + ROOT + '__viewer-caption');
    const thumbs = root.querySelectorAll('.' + ROOT + '__thumb');
    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        thumbs.forEach((other) => other.setAttribute('aria-pressed', String(other === thumb)));
        if (viewer) {
          viewer.className = ROOT + '__shot ' + ROOT + '__shot--' + thumb.getAttribute('data-ik-shot') + ' ' + ROOT + '__viewer-shot';
          if (!reduce.matches) {
            void viewer.offsetWidth;
            viewer.classList.add(ROOT + '__viewer-shot--in');
          }
        }
        if (caption) caption.textContent = thumb.getAttribute('data-ik-caption') || '';
      });
    });

    // Link to me: code boxes select themselves; copy buttons copy
    root.querySelectorAll('.' + ROOT + '__code').forEach((area) => {
      area.addEventListener('click', () => area.select());
      area.addEventListener('focus', () => area.select());
    });
    root.querySelectorAll('.' + ROOT + '__copy').forEach((btn) => {
      const label = btn.textContent;
      let timer = 0;
      const say = (text) => {
        btn.textContent = text;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => { btn.textContent = label; }, 1600);
      };
      btn.addEventListener('click', () => {
        const area = btn.parentElement ? btn.parentElement.querySelector('.' + ROOT + '__code') : null;
        if (!area) return;
        area.select();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(area.value).then(() => say('copied!'), () => say('press ctrl+c'));
          } else {
            say('press ctrl+c');
          }
        } catch (e) {
          say('press ctrl+c');
        }
      });
    });
  });
})();
