(() => {
  'use strict';
  const KEY = 'ik:guess-the-number';
  const TEMPS = [
    [2, 'Scorching! Almost there.'], [5, 'Hot!'], [10, 'Warm.'], [20, 'Cool.'], [40, 'Cold.'], [1000, 'Freezing. Brr.'],
  ];

  document.querySelectorAll('.ik-guess-the-number').forEach((root) => {
    const q = (c) => root.querySelector('.ik-guess-the-number__' + c);
    const msg = q('msg'); const rangeEl = q('range'); const hist = q('history'); const input = q('input');
    const goBtn = q('go'); const leftEl = q('left'); const bestEl = q('best'); const win = q('window');
    const max = Math.max(10, parseInt(root.dataset.ikMax, 10) || 100);
    const maxTries = Math.max(3, parseInt(root.dataset.ikTries, 10) || 8);
    input.max = max;
    let secret = 0; let lo = 1; let hi = max; let tries = 0; let over = false; let best = 0;
    try { best = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { best = 0; }

    const showRange = () => {
      rangeEl.textContent = lo + ' \u2026 ' + hi;
      win.style.setProperty('--ik-lo', ((lo - 1) / max * 100) + '%');
      win.style.setProperty('--ik-hi', ((max - hi) / max * 100) + '%');
      leftEl.textContent = maxTries - tries; bestEl.textContent = best || '--';
    };
    const heat = (pct, cold) => { root.style.setProperty('--ik-heat', pct); root.classList.toggle('ik-guess-the-number--cold', cold); };

    const fresh = () => {
      secret = 1 + Math.floor(Math.random() * max); lo = 1; hi = max; tries = 0; over = false;
      hist.textContent = ''; msg.textContent = "I'm thinking of a number from 1 to " + max + '.';
      goBtn.disabled = false; input.disabled = false; input.value = ''; heat(6, true); showRange();
    };

    q('form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (over) return;
      const g = parseInt(input.value, 10);
      if (Number.isNaN(g) || g < 1 || g > max) { msg.textContent = 'Type a whole number from 1 to ' + max + '.'; return; }
      tries += 1;
      const li = document.createElement('li');
      const dist = Math.abs(g - secret);
      if (g === secret) {
        over = true; li.textContent = g + ' \u2713';
        msg.textContent = 'YES! It was ' + secret + '. You got it in ' + tries + (tries === 1 ? ' try!' : ' tries!');
        if (!best || tries < best) { best = tries; try { localStorage.setItem(KEY, String(best)); } catch (err) { /* ignore */ } }
        heat(100, false); lo = hi = g;
      } else {
        const dir = g < secret ? 'higher' : 'lower'; li.textContent = g + (g < secret ? ' \u25B2' : ' \u25BC');
        if (g < secret) lo = Math.max(lo, g + 1); else hi = Math.min(hi, g - 1);
        const t = TEMPS.find((x) => dist <= x[0]);
        msg.textContent = g + '? Go ' + dir + '. ' + t[1];
        heat(Math.max(6, Math.round(100 - (dist / max) * 130)), dist > max * 0.2);
        if (tries >= maxTries) { over = true; msg.textContent = 'Out of tries! It was ' + secret + '. Press New number.'; }
      }
      hist.appendChild(li); showRange();
      if (over) { goBtn.disabled = true; input.disabled = true; } else { input.value = ''; input.focus(); }
    });
    q('new').addEventListener('click', fresh);
    q('reset').addEventListener('click', () => { best = 0; try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ } fresh(); });
    fresh();
  });
})();
