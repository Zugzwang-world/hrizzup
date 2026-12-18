(() => {
  'use strict';
  const KEY = 'ik:clock-digital-lcd';
  const MAP = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-clock-digital-lcd').forEach((root) => {
    const digits = root.querySelector('.ik-clock-digital-lcd__digits');
    const sr = root.querySelector('.ik-clock-digital-lcd__sr');
    const dateEl = root.querySelector('.ik-clock-digital-lcd__date');
    if (!digits) return;

    let h24 = root.dataset.ik24h === 'true';
    const withSeconds = root.dataset.ikSeconds !== 'false';
    let alarmOn = false;
    try { if (localStorage.getItem(`${KEY}:24h`) === '1') h24 = true; if (localStorage.getItem(`${KEY}:24h`) === '0') h24 = false; } catch (e) { /* ignore */ }

    const makeDigit = (small) => {
      const d = document.createElement('span');
      d.className = `ik-clock-digital-lcd__digit${small ? ' ik-clock-digital-lcd__digit--small' : ''}`;
      'abcdefg'.split('').forEach((s) => {
        const seg = document.createElement('i');
        seg.className = `ik-clock-digital-lcd__seg ik-clock-digital-lcd__seg--${'adg'.includes(s) ? 'h' : 'v'} ik-clock-digital-lcd__seg--${s}`;
        seg.dataset.s = s;
        d.appendChild(seg);
      });
      return d;
    };
    const makeColon = () => {
      const c = document.createElement('span');
      c.className = 'ik-clock-digital-lcd__colon';
      c.innerHTML = '<i></i><i></i>';
      return c;
    };

    const cells = [makeDigit(), makeDigit(), makeColon(), makeDigit(), makeDigit()];
    let secCells = [];
    if (withSeconds) secCells = [makeDigit(true), makeDigit(true)];
    [...cells, ...secCells].forEach((c) => digits.appendChild(c));
    const colon = cells[2];
    const show = (cell, n) => {
      const on = MAP[n];
      cell.querySelectorAll('.ik-clock-digital-lcd__seg').forEach((s) => s.classList.toggle('ik-clock-digital-lcd__seg--on', on.includes(s.dataset.s)));
    };

    const tick = () => {
      const d = new Date();
      let h = d.getHours();
      const pm = h >= 12;
      if (!h24) h = h % 12 || 12;
      const hh = pad(h);
      const mm = pad(d.getMinutes());
      const ss = pad(d.getSeconds());
      show(cells[0], hh[0] === '0' && !h24 ? -1 : Number(hh[0]));
      show(cells[1], Number(hh[1]));
      show(cells[3], Number(mm[0]));
      show(cells[4], Number(mm[1]));
      if (withSeconds) { show(secCells[0], Number(ss[0])); show(secCells[1], Number(ss[1])); }
      colon.classList.toggle('ik-clock-digital-lcd__colon--off', d.getSeconds() % 2 === 1 && !reduce.matches);
      root.classList.toggle('ik-clock-digital-lcd--am', !h24 && !pm);
      root.classList.toggle('ik-clock-digital-lcd--pm', !h24 && pm);
      if (dateEl) dateEl.textContent = `${DAYS[d.getDay()]} ${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      if (sr) sr.textContent = `${hh}:${mm}${h24 ? '' : pm ? ' PM' : ' AM'}`;
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    MAP[-1] = '';

    root.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'mode') {
          h24 = !h24;
          try { localStorage.setItem(`${KEY}:24h`, h24 ? '1' : '0'); } catch (e) { /* ignore */ }
          tick();
        } else if (act === 'light') {
          const lit = root.classList.toggle('ik-clock-digital-lcd--lit');
          btn.setAttribute('aria-pressed', String(lit));
        } else if (act === 'alarm') {
          alarmOn = !alarmOn;
          root.classList.toggle('ik-clock-digital-lcd--alarm-on', alarmOn);
          btn.setAttribute('aria-pressed', String(alarmOn));
        }
      });
    });

    tick();
    let timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  });
})();
