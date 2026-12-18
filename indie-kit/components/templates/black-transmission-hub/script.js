(() => {
  'use strict';
  const KEY = 'ik:black-transmission-hub';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY + ':' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  const GLYPHS = '#%&@$*+=<>/\\|01';

  document.querySelectorAll('.ik-black-transmission-hub').forEach((root) => {
    const $ = (s) => root.querySelector(s);

    /* boot line */
    const boot = $('[data-boot]');
    const line = '> SIGNAL ACQUIRED // carrier 4.77 kHz // 4 transmissions waiting';
    if (reduce.matches) boot.textContent = line;
    else {
      let i = 0;
      const t = setInterval(() => {
        boot.textContent = line.slice(0, ++i);
        if (i >= line.length) clearInterval(t);
      }, 28);
    }

    /* decode effect on the first transmission */
    const target = $('[data-decode]');
    const full = target.dataset.decode;
    let timer = null;
    const decode = () => {
      clearInterval(timer);
      if (reduce.matches) { target.textContent = full; return; }
      let n = 0;
      timer = setInterval(() => {
        n += 2;
        let out = full.slice(0, n);
        for (let k = n; k < full.length; k++) out += full[k] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        target.textContent = out;
        if (n >= full.length) { clearInterval(timer); target.textContent = full; }
      }, 40);
    };
    $('[data-decodebtn]').addEventListener('click', decode);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInterval(timer); target.textContent = full; } });
    decode();

    /* critter mode */
    const btn = $('[data-critter]'), say = $('[data-critterline]');
    const lines = ['< it blinks at you. do not poke it. >', '< CRITTER MODE ENGAGED. the static is warm now. >'];
    const setMode = (on) => {
      root.dataset.mode = on ? 'critter' : 'signal';
      btn.setAttribute('aria-pressed', String(on));
      say.textContent = lines[on ? 1 : 0];
      store.set('critter', on);
    };
    btn.addEventListener('click', () => setMode(root.dataset.mode !== 'critter'));
    if (store.get('critter', false)) setMode(true);

    /* uptime in the footer */
    const up = $('[data-up]'), born = Date.now();
    const tick = () => { const s = Math.floor((Date.now() - born) / 1000); up.textContent = 'UPTIME ' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
    tick();
    let u = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => { clearInterval(u); if (!document.hidden) u = setInterval(tick, 1000); });
  });
})();
