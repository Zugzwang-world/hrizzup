(() => {
  'use strict';
  const KEY = 'ik:textarea-lined-paper';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-textarea-lined-paper').forEach((root) => {
    const text = root.querySelector('.ik-textarea-lined-paper__text');
    const count = root.querySelector('.ik-textarea-lined-paper__count');
    const tabs = [...root.querySelectorAll('[data-ik-paper]')];
    const tear = root.querySelector('[data-ik-tear]');
    const max = parseInt(root.dataset.ikMax, 10) || 400;
    text.maxLength = max;

    const update = () => {
      count.textContent = `${text.value.length} / ${max}`;
      count.classList.toggle('is-near', text.value.length > max * 0.9);
    };
    const store = (k, v) => { try { localStorage.setItem(`${KEY}:${k}`, v); } catch (err) { /* ignore */ } };
    const load = (k) => { try { return localStorage.getItem(`${KEY}:${k}`); } catch (err) { return null; } };

    const paper = (name) => {
      root.classList.remove('ik-textarea-lined-paper--grid', 'ik-textarea-lined-paper--yellow');
      if (name !== 'ruled') root.classList.add(`ik-textarea-lined-paper--${name}`);
      tabs.forEach((t) => t.setAttribute('aria-pressed', t.dataset.ikPaper === name ? 'true' : 'false'));
      store('paper', name);
    };
    tabs.forEach((t) => t.addEventListener('click', () => paper(t.dataset.ikPaper)));

    text.addEventListener('input', () => { update(); store('text', text.value); });

    const clearIt = () => {
      text.value = '';
      root.classList.remove('is-tearing');
      update();
      store('text', '');
      text.focus();
    };
    tear.addEventListener('click', () => {
      if (reduced.matches) { clearIt(); return; }
      root.classList.add('is-tearing');
      setTimeout(clearIt, 500);
    });

    const savedPaper = load('paper');
    if (savedPaper && tabs.some((t) => t.dataset.ikPaper === savedPaper)) paper(savedPaper);
    const savedText = load('text');
    text.value = savedText || 'Today the cat learned to open the fridge and I think we are officially in trouble.\n\nThings I found inside: one yoghurt, a lot of cheese, and a very smug cat.\n\nTomorrow I buy a lock. Or a bigger cat.';
    update();
  });
})();
