(() => {
  'use strict';

  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  document.querySelectorAll('.ik-listening-diary-log').forEach((root) => {
    const input = root.querySelector('.ik-listening-diary-log__input');
    const count = root.querySelector('.ik-listening-diary-log__count');
    const days = [...root.querySelectorAll('.ik-listening-diary-log__day')];
    const items = [...root.querySelectorAll('.ik-listening-diary-log__list li')];
    if (!input) return;

    const originals = items.map((li) => li.innerHTML);

    const highlight = (li, re) => {
      const walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const parts = node.nodeValue.split(re);
        if (parts.length < 2) return;
        const frag = document.createDocumentFragment();
        parts.forEach((part, i) => {
          if (i % 2 === 1) {
            const mark = document.createElement('mark');
            mark.textContent = part;
            frag.appendChild(mark);
          } else if (part) {
            frag.appendChild(document.createTextNode(part));
          }
        });
        node.parentNode.replaceChild(frag, node);
      });
    };

    const run = () => {
      const q = input.value.trim();
      let hits = 0;
      items.forEach((li, i) => {
        li.innerHTML = originals[i];
        li.hidden = false;
      });
      if (q) {
        const re = new RegExp(`(${escapeRe(q)})`, 'ig');
        items.forEach((li) => {
          const found = li.textContent.toLowerCase().includes(q.toLowerCase());
          li.hidden = !found;
          if (found) {
            hits += 1;
            highlight(li, re);
          }
        });
      }
      days.forEach((day) => {
        day.hidden = !!q && !day.querySelector('li:not([hidden])');
      });
      count.textContent = q ? `${hits} ${hits === 1 ? 'play' : 'plays'} found` : '';
    };

    input.addEventListener('input', run);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        input.value = '';
        run();
      }
    });
  });
})();
