(() => {
  'use strict';
  const KEY = 'ik:ask-box';

  document.querySelectorAll('.ik-ask-box').forEach((root) => {
    const form = root.querySelector('.ik-ask-box__form');
    const field = root.querySelector('.ik-ask-box__field');
    const count = root.querySelector('.ik-ask-box__count');
    const note = root.querySelector('.ik-ask-box__note');
    const list = root.querySelector('.ik-ask-box__answers');
    const max = parseInt(root.dataset.ikMax, 10) || 140;
    field.maxLength = max;
    let pending = [];
    try { pending = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { pending = []; }

    const addItem = (text) => {
      const li = document.createElement('li');
      li.className = 'ik-ask-box__qa ik-ask-box__qa--wait';
      const q = document.createElement('p');
      q.className = 'ik-ask-box__q';
      q.textContent = text;
      const a = document.createElement('p');
      a.className = 'ik-ask-box__a';
      a.textContent = 'waiting for Sunday...';
      li.append(q, a);
      list.insertBefore(li, list.firstChild);
    };

    const updateCount = () => {
      const left = max - field.value.length;
      count.textContent = `${left} left`;
      count.classList.toggle('is-low', left <= 20);
    };
    field.addEventListener('input', updateCount);
    pending.forEach(addItem);
    updateCount();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = field.value.trim();
      if (!text) { note.textContent = 'The box is hungry, but you need to write something first.'; field.focus(); return; }
      addItem(text);
      pending.unshift(text);
      pending = pending.slice(0, 5);
      try { localStorage.setItem(KEY, JSON.stringify(pending)); } catch (err) { /* ignore */ }
      field.value = '';
      updateCount();
      note.textContent = 'Posted! It rattled down into the box.';
      root.classList.remove('is-dropping');
      void root.offsetWidth;
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('is-dropping');
    });
  });
})();
