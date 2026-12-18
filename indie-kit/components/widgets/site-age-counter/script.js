(() => {
  'use strict';
  const KEY = 'ik:site-age-counter:unit';
  const UNITS = { days: 86400000, weeks: 604800000, hours: 3600000, seconds: 1000 };
  const JOKES = [
    'Younger than most of my browser tabs.',
    'Old enough to have a favicon and opinions.',
    'Survived two redesigns and one accidental deletion.',
    'Has outlived three of my hobbies.',
    'Practically a monument. Please do not lean on it.'
  ];

  document.querySelectorAll('.ik-site-age-counter').forEach((root) => {
    const born = new Date(`${root.dataset.ikBorn || ''}T00:00:00`);
    const num = root.querySelector('.ik-site-age-counter__num');
    const unit = root.querySelector('.ik-site-age-counter__unit');
    const split = root.querySelector('.ik-site-age-counter__split');
    const joke = root.querySelector('.ik-site-age-counter__joke');
    const name = root.querySelector('.ik-site-age-counter__name');
    const seal = root.querySelector('.ik-site-age-counter__seal');
    const btns = [...root.querySelectorAll('[data-unit]')];
    if (!num || Number.isNaN(born.getTime())) return;
    if (name && root.dataset.ikSite) name.textContent = root.dataset.ikSite;
    if (seal) seal.innerHTML = `EST.<br>${born.getFullYear()}`;

    let mode = 'days';
    try { const s = localStorage.getItem(KEY); if (s && UNITS[s]) mode = s; } catch (e) { /* ignore */ }
    let timer = 0;

    const breakdown = (now) => {
      let y = now.getFullYear() - born.getFullYear();
      let m = now.getMonth() - born.getMonth();
      let d = now.getDate() - born.getDate();
      if (d < 0) { m -= 1; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
      if (m < 0) { y -= 1; m += 12; }
      return [y, m, d];
    };

    const tick = () => {
      const now = new Date();
      const diff = Math.max(0, now.getTime() - born.getTime());
      num.textContent = Math.floor(diff / UNITS[mode]).toLocaleString();
      if (unit) unit.textContent = mode;
      const [y, m, d] = breakdown(now);
      const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
      if (split) split.textContent = `that is ${plural(y, 'year')}, ${plural(m, 'month')} and ${plural(d, 'day')}`;
      const birthday = now.getMonth() === born.getMonth() && now.getDate() === born.getDate() && y > 0;
      root.classList.toggle('ik-site-age-counter--birthday', birthday);
      if (joke) joke.textContent = birthday ? `Happy birthday to the site! ${y} candles, zero cake.` : JOKES[Math.min(JOKES.length - 1, y)];
    };
    const restart = () => {
      clearInterval(timer);
      tick();
      if (mode === 'seconds') timer = setInterval(tick, 1000);
    };

    btns.forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.unit === mode));
      b.addEventListener('click', () => {
        mode = b.dataset.unit;
        btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        try { localStorage.setItem(KEY, mode); } catch (e) { /* ignore */ }
        restart();
      });
    });
    restart();
  });
})();
