(() => {
  'use strict';
  const P = 'ik-script-injected-navbar-note';

  document.querySelectorAll('.ik-script-injected-navbar-note').forEach((root) => {
    const nav = root.querySelector(`.${P}__nav`);
    const status = root.querySelector(`.${P}__status`);
    const toggle = root.querySelector(`.${P}__toggle`);
    if (!nav) return;

    const specs = (root.dataset.ikLinks || '').split(';').map((s) => s.trim()).filter(Boolean).map((s) => {
      const bits = s.split('|');
      return { label: bits[0], href: bits[1] || '#' };
    });
    let current = parseInt(root.dataset.ikCurrent, 10) || 0;

    // The whole point: the nav does not exist until this script builds it.
    const inject = () => {
      const list = document.createElement('ul');
      list.className = `${P}__list`;
      specs.forEach((spec, i) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = spec.href;
        a.textContent = spec.label;
        if (i === current) a.setAttribute('aria-current', 'page');
        a.addEventListener('click', (ev) => {
          ev.preventDefault();
          current = i;
          list.querySelectorAll('a').forEach((o) => o.removeAttribute('aria-current'));
          a.setAttribute('aria-current', 'page');
        });
        li.appendChild(a);
        list.appendChild(li);
      });
      nav.replaceChildren(list);
    };

    const remove = () => {
      const missing = document.createElement('p');
      missing.className = `${P}__missing`;
      missing.textContent = '[ navigation bar would be here ]';
      nav.replaceChildren(missing);
    };

    const render = (off) => {
      root.classList.toggle(`${P}--off`, off);
      if (off) remove(); else inject();
      if (status) {
        status.textContent = off
          ? 'status: scripts are off, so no navigation bar. Use the plain list of pages.'
          : 'status: navigation bar loaded by script, all good.';
      }
      if (toggle) {
        toggle.setAttribute('aria-pressed', off ? 'true' : 'false');
        toggle.textContent = off ? 'turn scripts back on' : 'pretend scripts are off';
      }
    };

    render(false);
    if (toggle) toggle.addEventListener('click', () => render(toggle.getAttribute('aria-pressed') !== 'true'));
  });
})();
