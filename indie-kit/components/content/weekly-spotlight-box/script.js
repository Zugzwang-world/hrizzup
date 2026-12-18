(() => {
  'use strict';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const label = (d) => `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;

  document.querySelectorAll('.ik-weekly-spotlight-box').forEach((root) => {
    const cards = [...root.querySelectorAll('.ik-weekly-spotlight-box__card')];
    const dates = root.querySelector('.ik-weekly-spotlight-box__dates');
    const parsed = Date.parse(`${root.dataset.ikStart || ''}T00:00:00Z`);
    const start = Number.isNaN(parsed) ? Date.UTC(2026, 11, 14) : parsed;
    let week = 0;

    const show = (n) => {
      week = (n + cards.length) % cards.length;
      cards.forEach((c, i) => { c.hidden = i !== week; });
      const from = new Date(start + week * 7 * 86400000);
      const to = new Date(from.getTime() + 6 * 86400000);
      dates.textContent = `${label(from)} - ${label(to)}`;
    };
    root.querySelectorAll('.ik-weekly-spotlight-box__nav').forEach((b) => {
      b.addEventListener('click', () => show(week + Number(b.dataset.dir)));
    });
    show(0);
  });
})();
