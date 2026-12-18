(() => {
  'use strict';
  const EST = new Date(2016, 2, 14);
  document.querySelectorAll('.ik-anniversary-gif-hr-home').forEach((root) => {
    // how old is the site, to the day
    const age = root.querySelector('[data-age]');
    const now = new Date();
    let y = now.getFullYear() - EST.getFullYear(); let m = now.getMonth() - EST.getMonth(); let d = now.getDate() - EST.getDate();
    if (d < 0) { m -= 1; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (m < 0) { y -= 1; m += 12; }
    age.textContent = y + ' years, ' + m + ' months, ' + d + ' days old';

    // the bookmark button cannot bookmark for you; it says how
    const tip = root.querySelector('[data-tip]');
    root.querySelector('[data-bookmark]').addEventListener('click', (e) => {
      e.preventDefault();
      tip.textContent = /Mac|iPhone|iPad/.test(navigator.platform || '') ? 'press Cmd+D to bookmark this page!' : 'press Ctrl+D to bookmark this page!';
    });
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });
})();
