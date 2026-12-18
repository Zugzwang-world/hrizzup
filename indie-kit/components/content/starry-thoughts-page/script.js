(() => {
  'use strict';
  const KEY = 'ik:starry-thoughts-page';
  const P = 'ik-starry-thoughts-page';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const stream = root.querySelector(`.${P}__stream`);
    const form = root.querySelector(`.${P}__form`);
    const input = root.querySelector(`.${P}__input`);
    const clear = root.querySelector(`.${P}__clear`);
    const count = root.querySelector(`.${P}__count`);
    const max = parseInt(root.dataset.ikMax, 10) || 30;
    if (!stream || !form || !input) return;

    let mine = [];
    try { mine = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (err) { mine = []; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (err) { /* ignore */ } };

    const add = (text, fresh) => {
      const p = document.createElement('p');
      p.className = `${P}__thought${fresh && !reduce ? ` ${P}__thought--new` : ''}`;
      p.dataset.mine = '1';
      p.textContent = text;
      stream.appendChild(p);
      return p;
    };
    const update = () => {
      if (count) count.textContent = `${stream.children.length} thoughts on the pile`;
    };

    mine.forEach((t) => add(t, false));
    update();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      mine.push(text);
      mine = mine.slice(-max);
      save();
      const p = add(text, true);
      input.value = '';
      stream.scrollTo({ top: stream.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
      p.scrollIntoView({ block: 'nearest' });
      update();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
    });

    if (clear) {
      clear.addEventListener('click', () => {
        stream.querySelectorAll('[data-mine]').forEach((n) => n.remove());
        mine = [];
        save();
        update();
      });
    }
  });
})();
