(() => {
  'use strict';
  const KEY = 'ik:menu-board';

  document.querySelectorAll('.ik-menu-board').forEach((root) => {
    const cur = root.dataset.ikCurrency || '';
    const tabs = [...root.querySelectorAll('.ik-menu-board__tab')];
    const sections = [...root.querySelectorAll('.ik-menu-board__section')];
    const items = [...root.querySelectorAll('.ik-menu-board__item')];
    const list = root.querySelector('.ik-menu-board__slip-list');
    const empty = root.querySelector('.ik-menu-board__empty');
    const sum = root.querySelector('.ik-menu-board__sum');
    const clear = root.querySelector('.ik-menu-board__clear');
    if (!list || !sum) return;

    root.querySelectorAll('.ik-menu-board__price').forEach((p) => { p.textContent = cur + p.textContent; });

    const prices = {};
    items.forEach((b) => { prices[b.dataset.ikName] = parseFloat(b.dataset.ikPrice) || 0; });

    let order = {};
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      Object.keys(saved).forEach((k) => {
        if (k in prices && Number.isInteger(saved[k]) && saved[k] > 0) order[k] = saved[k];
      });
    } catch (err) {
      order = {};
    }

    const render = () => {
      list.textContent = '';
      let total = 0;
      Object.keys(order).forEach((name) => {
        const qty = order[name];
        const line = prices[name] * qty;
        total += line;
        const li = document.createElement('li');
        const label = document.createElement('span');
        label.className = 'ik-menu-board__slip-name';
        label.textContent = `${qty} x ${name}`;
        const amt = document.createElement('span');
        amt.textContent = cur + line.toFixed(2);
        const minus = document.createElement('button');
        minus.type = 'button';
        minus.className = 'ik-menu-board__minus';
        minus.textContent = '-';
        minus.setAttribute('aria-label', `Remove one ${name}`);
        minus.addEventListener('click', () => {
          order[name] -= 1;
          if (order[name] <= 0) delete order[name];
          render();
        });
        li.append(label, amt, minus);
        list.appendChild(li);
      });
      empty.hidden = Object.keys(order).length > 0;
      sum.textContent = cur + total.toFixed(2);
      try { localStorage.setItem(KEY, JSON.stringify(order)); } catch (err) { /* private mode */ }
    };

    items.forEach((b) => b.addEventListener('click', () => {
      const n = b.dataset.ikName;
      order[n] = (order[n] || 0) + 1;
      render();
    }));

    tabs.forEach((tab) => tab.addEventListener('click', () => {
      const f = tab.dataset.ikFilter;
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      sections.forEach((s) => { s.hidden = !(f === 'all' || s.dataset.ikSection === f); });
    }));

    if (clear) clear.addEventListener('click', () => { order = {}; render(); });
    render();
  });
})();
