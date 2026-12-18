(() => {
  'use strict';

  document.querySelectorAll('.ik-receipt').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-receipt__item')];
    const list = root.querySelector('.ik-receipt__lines');
    const sub = root.querySelector('.ik-receipt__sub');
    const tax = root.querySelector('.ik-receipt__tax');
    const total = root.querySelector('.ik-receipt__total');
    const reset = root.querySelector('.ik-receipt__reset');
    if (!list || !items.length) return;
    const rate = parseFloat(root.dataset.ikTax) || 0;
    let order = []; // [{ name, price, qty }]

    const money = (n) => (Math.round(n * 100) / 100).toFixed(2);

    const draw = (freshName) => {
      list.textContent = '';
      if (!order.length) {
        const li = document.createElement('li');
        li.className = 'ik-receipt__empty';
        li.textContent = '(nothing yet)';
        list.appendChild(li);
      }
      order.forEach((o) => {
        const li = document.createElement('li');
        li.className = 'ik-receipt__line';
        if (o.name !== freshName) li.style.animation = 'none';
        const a = document.createElement('span');
        a.textContent = `${o.qty} x ${o.name}`;
        const b = document.createElement('span');
        b.textContent = money(o.price * o.qty);
        li.append(a, b);
        list.appendChild(li);
      });
      const s = order.reduce((acc, o) => acc + o.price * o.qty, 0);
      sub.textContent = money(s);
      tax.textContent = money(s * rate);
      total.textContent = money(s + Math.round(s * rate * 100) / 100);
    };

    const add = (btn, fresh) => {
      const name = btn.dataset.name;
      const found = order.find((o) => o.name === name);
      if (found) found.qty += 1;
      else order.push({ name, price: parseFloat(btn.dataset.price) || 0, qty: 1 });
      draw(fresh ? name : null);
    };

    items.forEach((btn) => btn.addEventListener('click', () => add(btn, true)));
    if (reset) reset.addEventListener('click', () => { order = []; draw(null); });

    (root.dataset.ikStart || '').split(',').forEach((v) => {
      const btn = items[parseInt(v, 10)];
      if (btn) add(btn, false);
    });
    draw(null);
  });
})();
