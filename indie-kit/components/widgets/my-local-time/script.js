(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const GREETINGS = [
    [0, 4, (n) => 'It is the middle of the night for ' + n + '. If you message now, expect an answer with breakfast.'],
    [4, 7, (n) => n + ' is up before the birds, which is a bad sign for everyone.'],
    [7, 12, (n) => 'Good morning from ' + n + '. The kettle is on.'],
    [12, 14, (n) => n + ' is having lunch. Please do not look at the sandwich.'],
    [14, 18, (n) => 'Good afternoon. ' + n + ' is somewhere between busy and biscuits.'],
    [18, 22, (n) => 'Good evening. ' + n + ' is winding down and watching something gentle.'],
    [22, 24, (n) => 'Nearly bedtime for ' + n + '. Sleepy replies only.'],
  ];

  document.querySelectorAll('.ik-my-local-time').forEach((root) => {
    const $ = (cls) => root.querySelector('.ik-my-local-time__' + cls);
    const sky = $('sky');
    const timeEl = $('time');
    const ampm = $('ampm');
    const dateEl = $('date');
    const greet = $('greet');
    const you = $('you');
    const diff = $('diff');
    const state = $('state');
    const range = $('range');
    const nowBtn = $('now');
    const zone = root.dataset.ikZone || 'UTC';
    const name = root.dataset.ikName || 'me';
    $('city').textContent = root.dataset.ikCity || zone;

    let fmtOk = true;
    try { new Intl.DateTimeFormat('en-GB', { timeZone: zone }); } catch (err) { fmtOk = false; }
    const tz = fmtOk ? zone : undefined;
    const partsOf = (date, timeZone) => {
      const f = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false, hourCycle: 'h23' });
      const p = f.formatToParts(date);
      const get = (t) => Number(p.find((x) => x.type === t).value);
      return { h: get('hour'), m: get('minute') };
    };
    const pad = (n) => String(n).padStart(2, '0');
    const twelve = (h) => ((h + 11) % 12) + 1 + (h < 12 ? 'am' : 'pm');
    let peek = null; // null follows the real clock, a number shows that hour

    const tick = () => {
      const now = new Date();
      const mine = partsOf(now, tz);
      const yours = partsOf(now, undefined);
      let h = mine.h;
      let m = mine.m;
      if (peek !== null) { h = peek; m = 0; }
      timeEl.textContent = pad(h) + ':' + pad(m);
      timeEl.setAttribute('datetime', pad(h) + ':' + pad(m));
      ampm.textContent = h < 12 ? 'am' : 'pm';
      dateEl.textContent = peek !== null
        ? 'peeking at ' + twelve(h) + ' for ' + name
        : new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' }).format(now);

      const line = GREETINGS.find((g) => h >= g[0] && h < g[1]);
      greet.textContent = line ? line[2](name) : '';

      const phase = h >= 7 && h < 17 ? 'day' : (h >= 17 && h < 20) || (h >= 5 && h < 7) ? 'dusk' : 'night';
      sky.dataset.ikPhase = phase;
      // The sun or moon travels along an arc as the day goes by.
      const t = ((h + m / 60) % 24) / 24;
      const dayPos = ((t - 0.25 + 1) % 1);
      const x = 8 + ((dayPos * 2) % 1) * 84;
      const y = 10 + Math.pow(Math.abs(((dayPos * 2) % 1) - 0.5) * 2, 2) * 36;
      sky.style.setProperty('--ik-orb-x', x.toFixed(1) + '%');
      sky.style.setProperty('--ik-orb-y', y.toFixed(1) + '%');

      you.textContent = pad(yours.h) + ':' + pad(yours.m);
      let delta = h - yours.h + (peek === null ? (m - yours.m) / 60 : 0);
      delta = Math.round(delta);
      if (delta > 12) delta -= 24;
      if (delta < -12) delta += 24;
      diff.textContent = delta === 0 ? 'none' : (delta > 0 ? '+' : '') + delta + ' h';
      state.textContent = h >= 23 || h < 7 ? 'asleep' : h >= 9 && h < 17 ? 'busy' : 'free';
      if (peek === null) range.value = String(h);
    };

    range.addEventListener('input', () => { peek = Number(range.value); tick(); });
    nowBtn.addEventListener('click', () => { peek = null; tick(); });
    tick();
    // Once a second is plenty. With reduced motion we still update, only less often.
    window.setInterval(() => { if (!document.hidden) tick(); }, reduce.matches ? 15000 : 1000);
  });
})();
