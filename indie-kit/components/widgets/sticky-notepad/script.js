(() => {
  'use strict';
  const KEY = 'ik:sticky-notepad';
  const COLOURS = ['yellow', 'pink', 'mint', 'sky'];
  const STARTER = 'remember:\n- feed the sourdough\n- email Juno about the zine\n- tell the moon hello';

  document.querySelectorAll('.ik-sticky-notepad').forEach((root) => {
    const text = root.querySelector('[data-ik-text]');
    const count = root.querySelector('[data-ik-count]');
    const saved = root.querySelector('[data-ik-saved]');
    const sheet = root.querySelector('[data-ik-sheet]');
    const picks = root.querySelectorAll('[data-ik-pick]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const max = parseInt(text.getAttribute('maxlength'), 10) || 280;
    let colour = root.dataset.ikColour || 'yellow';
    let timer = 0;
    text.value = STARTER;

    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (typeof s.text === 'string') text.value = s.text.slice(0, max);
        if (COLOURS.includes(s.colour)) colour = s.colour;
      }
    } catch (err) { /* ignore */ }

    const paint = () => {
      COLOURS.forEach((c) => root.classList.toggle('ik-sticky-notepad--' + c, c === colour));
      picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === colour)));
      count.textContent = text.value.length + ' / ' + max;
    };
    const save = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify({ text: text.value, colour }));
        saved.textContent = 'saved';
        clearTimeout(timer);
        timer = setTimeout(() => { saved.textContent = ''; }, 1200);
      } catch (err) { saved.textContent = 'not saved'; }
    };

    text.addEventListener('input', () => { paint(); save(); });
    picks.forEach((b) => b.addEventListener('click', () => { colour = b.dataset.ikPick; paint(); save(); }));
    root.querySelector('[data-ik-tear]').addEventListener('click', () => {
      const done = () => { text.value = ''; paint(); save(); text.focus(); };
      if (reduce.matches) { done(); return; }
      sheet.classList.add('is-tearing');
      setTimeout(() => { sheet.classList.remove('is-tearing'); done(); }, 480);
    });
    paint();
  });
})();
