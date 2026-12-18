(() => {
  'use strict';
  const P = 'ik-webmaster-awake-indicator__';

  document.querySelectorAll('.ik-webmaster-awake-indicator').forEach((root) => {
    const $ = (n) => root.querySelector('.' + P + n);
    const win = $('window');
    const clock = $('clock');
    const verdict = $('verdict');
    const tip = $('tip');
    const mark = $('mark');
    const zzz = $('zzz');
    const slider = $('slider');
    const back = $('btn');
    const utc = $('utc');
    const cityEl = $('city');
    if (!clock || !verdict || !slider) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    const offset = Number(root.dataset.ikOffset) || 0;
    const sleepStart = Number(root.dataset.ikSleepStart) || 23;
    const sleepEnd = Number(root.dataset.ikSleepEnd) || 7;
    if (root.dataset.ikCity && cityEl) cityEl.textContent = root.dataset.ikCity;
    if (utc) utc.textContent = `${offset >= 0 ? '+' : '-'}${Math.abs(offset)}`;

    // Shade the sleeping hours on the 24 hour strip (it may wrap past midnight).
    const pct = (h) => `${(h / 24) * 100}%`;
    if (zzz) {
      if (sleepStart > sleepEnd) {
        // wrap: draw as one block from start to the end, plus a second block via box-shadow trick is clumsy, so use a gradient
        zzz.style.left = '0';
        zzz.style.right = '0';
        zzz.style.background = `linear-gradient(90deg, var(--ik-sleep-band) ${pct(sleepEnd)}, transparent ${pct(sleepEnd)} ${pct(sleepStart)}, var(--ik-sleep-band) ${pct(sleepStart)})`;
      } else {
        zzz.style.left = pct(sleepStart);
        zzz.style.width = pct(sleepEnd - sleepStart);
      }
    }

    const pad = (n) => String(n).padStart(2, '0');
    const inSleep = (h) => (sleepStart > sleepEnd ? h >= sleepStart || h < sleepEnd : h >= sleepStart && h < sleepEnd);
    let override = null;

    const render = () => {
      let hour;
      let minute;
      if (override !== null) {
        hour = override;
        minute = 0;
      } else {
        const d = new Date();
        const utcMs = d.getTime() + d.getTimezoneOffset() * 60000;
        const local = new Date(utcMs + offset * 3600000);
        hour = local.getHours();
        minute = local.getMinutes();
      }
      const t = hour + minute / 60;
      clock.textContent = `${pad(hour)}:${pad(minute)}`;
      clock.setAttribute('aria-hidden', 'true');

      let state = 'awake';
      let line = 'Probably awake!';
      let advice = 'Good time to send an email. A reply within the hour is likely, and tea is likely involved.';
      if (inSleep(hour)) {
        state = 'asleep';
        line = 'Fast asleep. Zzz...';
        advice = 'Mika is under a pile of blankets. Your message will be waiting with the morning post.';
      } else if (hour === sleepEnd || hour === (sleepEnd + 1) % 24) {
        state = 'groggy';
        line = 'Awake-ish. Not yet caffeinated.';
        advice = 'Replies may contain typos and a single emoji. Be gentle.';
      } else if (hour === (sleepStart + 23) % 24) {
        state = 'groggy';
        line = 'Winding down for bed.';
        advice = 'Might answer, might fall asleep mid-sentence. Try tomorrow for the long version.';
      }
      root.dataset.ikState = state;
      verdict.textContent = (override !== null ? 'At ' + pad(hour) + ':00: ' : '') + line;
      tip.textContent = advice;

      // Sky: the sun crosses 6 to 18, the moon crosses 18 to 6.
      const day = hour >= 6 && hour < 18;
      const frac = day ? (t - 6) / 12 : ((t + 6) % 24) / 12;
      const x = 8 + frac * 84;
      const y = 78 - Math.sin(frac * Math.PI) * 62;
      win.style.setProperty('--ik-bx', `${x}%`);
      win.style.setProperty('--ik-by', `${y}%`);
      let phase = 'night';
      if (hour >= 6 && hour < 8) phase = 'dawn';
      else if (hour >= 8 && hour < 17) phase = 'day';
      else if (hour >= 17 && hour < 20) phase = 'dusk';
      root.dataset.ikPhase = phase;
      if (!day) root.setAttribute('data-ik-moon', ''); else root.removeAttribute('data-ik-moon');
      if (mark) mark.style.left = pct(t);
      slider.value = String(hour);
    };

    slider.addEventListener('input', () => { override = Number(slider.value); render(); });
    back.addEventListener('click', () => { override = null; render(); });
    render();
    // Keep the clock honest, once every 20 seconds is plenty. Pause when hidden.
    const timer = setInterval(() => { if (override === null && !document.hidden) render(); }, 20000);
    window.addEventListener('pagehide', () => clearInterval(timer));
    if (reduce.matches) win.dataset.ikStill = 'true';
  });
})();
