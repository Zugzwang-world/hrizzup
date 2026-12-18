(() => {
  'use strict';
  const KEY = 'ik:symbol-library-three-theme-home';

  document.querySelectorAll('.ik-symbol-library-three-theme-home').forEach((root) => {
    const q = (s) => root.querySelector('.ik-symbol-library-three-theme-home__' + s);

    // themes
    const radios = [...root.querySelectorAll('input[name="ik-slth-theme"]')];
    const setTheme = (name) => {
      root.dataset.theme = name;
      radios.forEach((r) => { r.checked = r.value === name; });
    };
    try {
      const saved = localStorage.getItem(KEY + ':theme');
      if (saved) setTheme(saved);
    } catch (err) { /* ignore */ }
    radios.forEach((r) => r.addEventListener('change', () => {
      if (!r.checked) return;
      setTheme(r.value);
      try { localStorage.setItem(KEY + ':theme', r.value); } catch (err) { /* ignore */ }
    }));

    // topic search
    const input = q('q');
    const found = q('found');
    const items = [...root.querySelectorAll('.ik-symbol-library-three-theme-home__cloud li')];
    if (input) {
      input.addEventListener('input', () => {
        const term = input.value.trim().toLowerCase();
        let n = 0;
        items.forEach((li) => {
          const hit = !term || li.textContent.toLowerCase().includes(term);
          li.hidden = !hit;
          if (hit) n += 1;
        });
        if (found) found.textContent = term ? n + (n === 1 ? ' topic matches.' : ' topics match.') : '';
      });
    }

    // content-note gate before sensitive topics
    const gate = q('gate');
    const gateName = q('gatename');
    const go = q('go');
    const back = q('back');
    let opener = null;
    items.forEach((li) => {
      const a = li.querySelector('a');
      if (!a || a.dataset.warn !== 'true') return;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        if (!gate) return;
        opener = a;
        if (gateName) gateName.textContent = a.textContent.trim();
        gate.hidden = false;
        gate.focus();
      });
    });
    const close = () => {
      if (gate) gate.hidden = true;
      if (opener) opener.focus();
    };
    if (back) back.addEventListener('click', close);
    if (go) {
      go.addEventListener('click', () => {
        if (gateName) gateName.textContent = gateName.textContent + ' (symbols would load here)';
        if (gate) window.setTimeout(close, 0);
      });
    }
    if (gate) gate.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  });
})();
