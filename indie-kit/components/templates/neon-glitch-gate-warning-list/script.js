(() => {
  'use strict';
  const KEY = 'ik:neon-glitch-gate-warning-list';
  const ALL = ['read', 'play', 'logo', 'calm', 'key', 'enter'];

  document.querySelectorAll('.ik-neon-glitch-gate-warning-list').forEach((root) => {
    let got = [];
    try { got = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { got = []; }
    const count = root.querySelector('[data-ik-ach-count]');
    const paint = () => {
      ALL.forEach((id) => {
        const li = root.querySelector('[data-ik-ach="' + id + '"]');
        const on = got.indexOf(id) >= 0;
        li.classList.toggle('is-got', on);
        li.querySelector('span').textContent = on ? '\u2713' : '?';
      });
      count.textContent = got.length + '/' + ALL.length;
    };
    const award = (id) => {
      if (got.indexOf(id) >= 0) return;
      got.push(id);
      try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) { /* ignore */ }
      paint();
    };

    // reading the warnings: scroll them into view
    const warn = root.querySelector('.ik-neon-glitch-gate-warning-list__warnings');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setTimeout(() => award('read'), 1500); io.disconnect(); } }, { threshold: 0.8 });
      io.observe(warn);
    }

    // aberration switch
    const sw = root.querySelector('[data-ik-aberration-toggle]');
    sw.addEventListener('change', () => {
      root.dataset.ikAberration = sw.checked ? 'on' : 'off';
      sw.nextElementSibling.textContent = sw.checked ? 'on' : 'off';
      if (!sw.checked) award('calm');
    });

    // banner pokes
    const logo = root.querySelector('[data-ik-logo]');
    let pokes = 0;
    logo.addEventListener('click', () => {
      pokes += 1;
      logo.classList.add('is-zapped');
      setTimeout(() => logo.classList.remove('is-zapped'), 250);
      if (pokes >= 3) award('logo');
    });

    // secret key
    document.addEventListener('keydown', (e) => { if ((e.key === 'g' || e.key === 'G') && !/input|textarea/i.test(e.target.tagName)) award('key'); });

    // enter
    const enter = root.querySelector('[data-ik-enter]');
    enter.addEventListener('click', (e) => { e.preventDefault(); enter.classList.add('is-entered'); award('enter'); });

    // music: a synthesised minor loop, only after pressing play
    const play = root.querySelector('[data-ik-play]');
    const bgm = root.querySelector('.ik-neon-glitch-gate-warning-list__bgm');
    let ctx = null; let timer = null; let step = 0; let master = null;
    const LEAD = [220, 0, 261.6, 329.6, 0, 293.7, 261.6, 196];
    const BASS = [55, 55, 65.4, 49];
    const tone = (type, hz, dur, vol, when) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(vol, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      o.connect(g).connect(master); o.start(when); o.stop(when + dur + 0.05);
    };
    const tick = () => {
      const t = ctx.currentTime + 0.05;
      const n = LEAD[step % LEAD.length];
      if (n) tone('square', n, 0.22, 0.05, t);
      if (step % 2 === 0) tone('sawtooth', BASS[(step / 2) % BASS.length], 0.4, 0.07, t);
      step += 1;
    };
    play.addEventListener('click', () => {
      const on = play.getAttribute('aria-pressed') !== 'true';
      try {
        if (on) {
          ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
          if (!master) { master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination); }
          ctx.resume();
          timer = setInterval(tick, 260);
          award('play');
        } else {
          clearInterval(timer); timer = null;
        }
      } catch (err) { return; }
      play.setAttribute('aria-pressed', String(on));
      play.textContent = on ? '\u275A\u275A PAUSE' : '\u25B6 PLAY';
      bgm.classList.toggle('is-playing', on);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && timer) { clearInterval(timer); timer = null; play.setAttribute('aria-pressed', 'false'); play.textContent = '\u25B6 PLAY'; bgm.classList.remove('is-playing'); }
    });

    paint();
  });
})();
