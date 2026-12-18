(() => {
  'use strict';
  const MIN = 1;
  const MAX = 12;

  const pretty = (n) => {
    const r = Math.round(n * 4) / 4;
    const whole = Math.floor(r);
    const frac = r - whole;
    const word = { 0.25: '\u00BC', 0.5: '\u00BD', 0.75: '\u00BE' }[frac] || '';
    if (r >= 20) return String(Math.round(r / 5) * 5);
    if (!word) return String(whole);
    return whole ? `${whole}${word}` : word;
  };
  const unitFor = (unit, qty) => {
    if (unit === 'eggs') return qty === 1 ? 'egg' : 'eggs';
    if (unit === 'pears') return qty === 1 ? 'pear' : 'pears';
    return unit;
  };

  document.querySelectorAll('.ik-recipe-card').forEach((root) => {
    const base = Math.max(1, parseInt(root.dataset.ikBase, 10) || 4);
    const label = root.querySelector('.ik-recipe-card__servings');
    const count = root.querySelector('.ik-recipe-card__count');
    const buttons = [...root.querySelectorAll('.ik-recipe-card__step')];
    const amounts = [...root.querySelectorAll('.ik-recipe-card__qty')];
    let servings = base;

    const render = () => {
      const factor = servings / base;
      amounts.forEach((el) => {
        const qty = Number(el.dataset.qty) * factor;
        const text = pretty(qty);
        const unit = unitFor(el.dataset.unit, qty <= 1 ? 1 : 2);
        el.textContent = `${text} ${unit}`;
      });
      if (label) label.textContent = `${servings} serving${servings === 1 ? '' : 's'}`;
      if (count) count.textContent = String(servings);
      buttons.forEach((b) => {
        b.disabled = (Number(b.dataset.dir) < 0 && servings <= MIN) || (Number(b.dataset.dir) > 0 && servings >= MAX);
      });
    };

    buttons.forEach((b) => b.addEventListener('click', () => {
      servings = Math.min(MAX, Math.max(MIN, servings + Number(b.dataset.dir)));
      render();
    }));
    render();
  });
})();
