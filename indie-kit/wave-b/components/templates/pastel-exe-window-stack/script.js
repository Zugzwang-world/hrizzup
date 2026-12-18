(() => {
  'use strict';

  const SLUG = 'pastel-exe-window-stack';
  const ROOT = 'ik-' + SLUG;
  const THEME_KEY = 'ik:' + SLUG + ':theme';
  const reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const STATUSES = [
    'status: online (barely)',
    'status: waving back!!',
    'status: eating a cloud',
    'status: brb, haunting the fridge',
    'status: pretending to be a screensaver'
  ];

  const calm = () => Boolean(reduce && reduce.matches);
  const pad = (n) => String(n).padStart(2, '0');

  function readTheme() {
    try { return window.localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }

  function saveTheme(value) {
    try { window.localStorage.setItem(THEME_KEY, value); } catch (e) { /* storage off: theme just resets */ }
  }

  let audio = null;
  function chirp(volume) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || volume <= 0) return;
    if (!audio) audio = new Ctx();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25 * volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    gain.connect(audio.destination);
    [880, 1320].forEach((freq, i) => {
      const osc = audio.createOscillator();
      const at = t + i * 0.12;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, at);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, at + 0.1);
      osc.connect(gain);
      osc.start(at);
      osc.stop(at + 0.18);
    });
  }

  document.querySelectorAll('.' + ROOT).forEach((root) => {
    /* night mode */
    const toggle = root.querySelector('[data-ik-theme-toggle]');
    const applyTheme = (night) => {
      root.classList.toggle(ROOT + '--night', night);
      if (toggle) toggle.textContent = night ? 'switch to day mode ☀' : 'switch to night mode ☾';
    };
    const saved = readTheme();
    applyTheme(saved ? saved === 'night' : root.getAttribute('data-ik-theme') === 'night');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const night = !root.classList.contains(ROOT + '--night');
        applyTheme(night);
        saveTheme(night ? 'night' : 'day');
      });
    }

    /* cam clock: seconds normally, minutes only with reduced motion */
    const time = root.querySelector('[data-ik-cam-time]');
    let timer = 0;
    const tick = () => {
      const d = new Date();
      time.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + (calm() ? '' : ':' + pad(d.getSeconds()));
    };
    const startClock = () => {
      if (!time || timer) return;
      tick();
      timer = window.setInterval(tick, calm() ? 15000 : 1000);
    };
    const stopClock = () => {
      window.clearInterval(timer);
      timer = 0;
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopClock(); else startClock();
    });
    startClock();

    /* wave + say hi */
    const cam = root.querySelector('.' + ROOT + '__cam');
    const status = root.querySelector('[data-ik-cam-status]');
    const wave = root.querySelector('[data-ik-wave]');
    const hi = root.querySelector('[data-ik-hi]');
    const vol = root.querySelector('[data-ik-volume]');
    const volOut = root.querySelector('[data-ik-volume-out]');
    let mood = 0;
    let waveTimer = 0;

    if (wave && cam) {
      wave.addEventListener('click', () => {
        mood = mood % (STATUSES.length - 1) + 1;
        if (status) status.textContent = STATUSES[mood];
        cam.classList.remove(ROOT + '__cam--waving');
        void cam.offsetWidth;
        cam.classList.add(ROOT + '__cam--waving');
        window.clearTimeout(waveTimer);
        waveTimer = window.setTimeout(() => cam.classList.remove(ROOT + '__cam--waving'), 1800);
      });
    }

    if (vol && volOut) {
      vol.addEventListener('input', () => { volOut.textContent = vol.value + '%'; });
    }

    if (hi) {
      hi.addEventListener('click', () => {
        const level = vol ? Number(vol.value) / 100 : 0.4;
        chirp(level);
        if (status) status.textContent = level > 0 ? 'status: said hi back ♪' : 'status: muted, but hi anyway';
      });
    }
  });
})();
