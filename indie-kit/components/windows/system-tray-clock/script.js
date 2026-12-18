(() => {
  'use strict';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  document.querySelectorAll('.ik-system-tray-clock').forEach((root) => {
    const q = (s) => root.querySelector('.ik-system-tray-clock__' + s);
    const timeEl = q('time');
    const clockBtn = q('clock');
    const volBtn = q('icon--vol');
    const netBtn = q('icon--net');
    const shieldBtn = q('icon--shield');
    const kettleBtn = q('icon--kettle');
    const volPop = q('pop--vol');
    const calPop = q('pop--cal');
    const slider = q('vol');
    const muteBox = q('mute-box');
    const logList = q('log-list');
    if (!timeEl || !clockBtn || !calPop) return;

    const h24 = root.dataset.ik24h === 'true';
    const showSec = root.dataset.ikSeconds === 'true';
    const pad = (n) => String(n).padStart(2, '0');

    const log = (text) => {
      if (!logList) return;
      const li = document.createElement('li');
      li.textContent = text;
      logList.appendChild(li);
      while (logList.children.length > 7) logList.removeChild(logList.firstChild);
    };

    // Clock
    const fmt = (d) => {
      let h = d.getHours();
      const suffix = h >= 12 ? ' PM' : ' AM';
      if (!h24) h = h % 12 || 12;
      const s = showSec ? ':' + pad(d.getSeconds()) : '';
      return (h24 ? pad(h) : String(h)) + ':' + pad(d.getMinutes()) + s + (h24 ? '' : suffix);
    };
    const tick = () => {
      const d = new Date();
      const t = fmt(d);
      if (timeEl.textContent !== t) timeEl.textContent = t;
      clockBtn.setAttribute('aria-label', 'Clock ' + t + ', open calendar');
    };
    tick();
    const timer = setInterval(() => {
      if (!document.hidden) tick();
    }, showSec && !reduced ? 1000 : 5000);
    window.addEventListener('pagehide', () => clearInterval(timer));

    // Calendar
    const grid = q('cal-grid');
    const monthEl = q('cal-month');
    const dateEl = q('cal-date');
    let shown = new Date();
    shown.setDate(1);
    const drawCal = () => {
      const now = new Date();
      dateEl.textContent = DAYS[now.getDay()] + ', ' + now.getDate() + ' ' + MONTHS[now.getMonth()] + ' ' + now.getFullYear();
      monthEl.textContent = MONTHS[shown.getMonth()] + ' ' + shown.getFullYear();
      grid.textContent = '';
      DAYS.forEach((d) => {
        const c = document.createElement('span');
        c.className = 'ik-system-tray-clock__cal-dow';
        c.textContent = d.slice(0, 2);
        grid.appendChild(c);
      });
      const first = new Date(shown.getFullYear(), shown.getMonth(), 1).getDay();
      const start = new Date(shown.getFullYear(), shown.getMonth(), 1 - first);
      for (let i = 0; i < 42; i += 1) {
        const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'ik-system-tray-clock__cal-cell';
        c.textContent = String(day.getDate());
        if (day.getMonth() !== shown.getMonth()) c.classList.add('ik-system-tray-clock__cal-cell--out');
        if (day.toDateString() === now.toDateString()) c.classList.add('ik-system-tray-clock__cal-cell--today');
        c.addEventListener('click', () => log('Picked ' + day.getDate() + ' ' + MONTHS[day.getMonth()] + '. Marked it with an invisible pen.'));
        grid.appendChild(c);
      }
    };
    q('cal-prev').addEventListener('click', () => { shown.setMonth(shown.getMonth() - 1); drawCal(); });
    q('cal-next').addEventListener('click', () => { shown.setMonth(shown.getMonth() + 1); drawCal(); });
    q('cal-today').addEventListener('click', () => { shown = new Date(); shown.setDate(1); drawCal(); });

    // Popups
    const pops = [[clockBtn, calPop], [volBtn, volPop]];
    const closeAll = (except) => {
      pops.forEach(([btn, pop]) => {
        if (pop !== except) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
      });
    };
    pops.forEach(([btn, pop]) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = pop.hidden;
        closeAll(pop);
        pop.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
        if (open && pop === calPop) { shown = new Date(); shown.setDate(1); drawCal(); }
      });
      pop.addEventListener('click', (e) => e.stopPropagation());
    });
    document.addEventListener('click', () => closeAll(null));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const open = pops.find(([, pop]) => !pop.hidden);
        closeAll(null);
        if (open) open[0].focus();
      }
    });

    // Volume
    const setTip = (btn, text) => { btn.dataset.ikTip = text; btn.setAttribute('aria-label', text); };
    const updateVol = () => {
      const muted = muteBox.checked;
      const v = Number(slider.value);
      volBtn.classList.toggle('ik-system-tray-clock__icon--muted', muted || v === 0);
      setTip(volBtn, muted ? 'Volume: muted' : 'Volume: ' + v + '%');
    };
    slider.addEventListener('input', () => { updateVol(); });
    slider.addEventListener('change', () => log('Volume set to ' + slider.value + '%.'));
    muteBox.addEventListener('change', () => { updateVol(); log(muteBox.checked ? 'Muted. Shhh.' : 'Unmuted.'); });

    // Other icons
    let online = true;
    netBtn.addEventListener('click', () => {
      online = !online;
      netBtn.classList.toggle('ik-system-tray-clock__icon--off', !online);
      setTip(netBtn, online ? 'Modem: connected at 28.8k' : 'Modem: hung up');
      log(online ? 'Modem screeching... connected at 28.8k.' : 'Modem hung up. Phone line is free again.');
    });
    let awake = true;
    shieldBtn.addEventListener('click', () => {
      awake = !awake;
      shieldBtn.classList.toggle('ik-system-tray-clock__icon--off', !awake);
      setTip(shieldBtn, awake ? 'Guard dog: awake' : 'Guard dog: napping');
      log(awake ? 'Guard dog woke up and checked the door.' : 'Guard dog is napping. Please tiptoe.');
    });
    kettleBtn.addEventListener('click', () => log('You clicked the kettle. It looked at you. Nothing happened.'));
    updateVol();
  });
})();
