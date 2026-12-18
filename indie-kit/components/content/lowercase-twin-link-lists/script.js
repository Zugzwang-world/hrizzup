(() => {
  'use strict';
  document.querySelectorAll('.ik-lowercase-twin-link-lists').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-lowercase-twin-link-lists__list a')];
    const input = root.querySelector('.ik-lowercase-twin-link-lists__input');
    const foot = root.querySelector('.ik-lowercase-twin-link-lists__foot');
    const lists = [...root.querySelectorAll('.ik-lowercase-twin-link-lists__list')];
    const counts = lists.map((l) => l.querySelectorAll('a').length);

    let current = '';
    const setCurrent = (name) => {
      current = name;
      links.forEach((a) => {
        if (a.dataset.ikName === name) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      if (foot) foot.innerHTML = counts[0] + ' doors inside, ' + counts[1] + ' doors outside. you are in <b></b>.';
      const b = foot && foot.querySelector('b');
      if (b) b.textContent = name;
    };
    setCurrent(root.dataset.ikCurrent || '');

    links.forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      setCurrent(a.dataset.ikName);
    }));

    if (input) input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let hits = 0;
      links.forEach((a) => {
        const match = !q || a.dataset.ikName.toLowerCase().includes(q);
        a.parentElement.classList.toggle('is-dim', !match);
        if (match && q) hits += 1;
      });
      if (foot && q) foot.textContent = hits ? hits + ' door(s) light up for "' + q + '".' : 'no door says "' + q + '". try a shorter word.';
      else setCurrent(current);
    });
  });
})();
