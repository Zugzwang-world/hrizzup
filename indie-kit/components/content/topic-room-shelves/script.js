(() => {
  'use strict';
  document.querySelectorAll('.ik-topic-room-shelves').forEach((root) => {
    const cubbies = [...root.querySelectorAll('.ik-topic-room-shelves__cubby')];
    const drawer = root.querySelector('.ik-topic-room-shelves__drawer');
    const hint = drawer.innerHTML;
    const mk = (tag, cls, text) => {
      const el = document.createElement(tag);
      el.className = 'ik-topic-room-shelves__' + cls;
      el.textContent = text;
      return el;
    };
    const open = (c) => {
        const wasOn = c.getAttribute('aria-pressed') === 'true';
        cubbies.forEach((x) => x.setAttribute('aria-pressed', 'false'));
        if (wasOn) { drawer.innerHTML = hint; return; }
        c.setAttribute('aria-pressed', 'true');
        const name = c.querySelector('.ik-topic-room-shelves__name').textContent;
        drawer.textContent = '';
        drawer.appendChild(mk('h3', 'd-title', name));
        drawer.appendChild(mk('p', 'd-count', c.dataset.ikCount || ''));
        drawer.appendChild(mk('p', 'd-text', c.dataset.ikBlurb || ''));
        const go = mk('a', 'd-go', 'open the ' + name + ' page \u2192');
        go.href = '#';
        const p = document.createElement('p');
        p.className = 'ik-topic-room-shelves__d-p';
        p.appendChild(go);
        drawer.appendChild(p);
    };
    cubbies.forEach((c) => {
      c.setAttribute('aria-pressed', 'false');
      c.addEventListener('click', () => open(c));
    });
    const start = Number.parseInt(root.dataset.ikOpen, 10);
    if (cubbies[start - 1]) open(cubbies[start - 1]);
  });
})();
