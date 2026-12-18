(() => {
  'use strict';
  const GB = 'ik:emoji-nav-wyrm-lost-and-found-column:gb';
  const LF = 'ik:emoji-nav-wyrm-lost-and-found-column:lf';
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };

  document.querySelectorAll('.ik-emoji-nav-wyrm-lost-and-found-column').forEach((root) => {
    const form = root.querySelector('form');
    const input = root.querySelector('input');
    const list = root.querySelector('.ik-emoji-nav-wyrm-lost-and-found-column__gb-list');
    let notes = read(GB, ['moss approves of this burrow - R.', 'found my sock here, thanks!! - Wick']);
    const paint = () => {
      list.textContent = '';
      notes.slice(-5).reverse().forEach((n) => {
        const li = document.createElement('li');
        li.textContent = '📜 ' + n;
        list.appendChild(li);
      });
    };
    paint();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) return;
      notes.push(v);
      write(GB, notes);
      input.value = '';
      paint();
    });
    root.querySelector('[data-ik-wyrm-clear]').addEventListener('click', () => {
      notes = [];
      write(GB, notes);
      paint();
    });

    const btns = [...root.querySelectorAll('.ik-emoji-nav-wyrm-lost-and-found-column__grid button')];
    const count = root.querySelector('.ik-emoji-nav-wyrm-lost-and-found-column__lf-count');
    const claimed = new Set(read(LF, []));
    const sync = () => {
      btns.forEach((b, i) => b.setAttribute('aria-pressed', String(claimed.has(i))));
      count.textContent = claimed.size + ' of ' + btns.length + ' things claimed.';
    };
    btns.forEach((b, i) => b.addEventListener('click', () => {
      if (claimed.has(i)) claimed.delete(i); else claimed.add(i);
      write(LF, [...claimed]);
      sync();
    }));
    sync();
  });
})();
