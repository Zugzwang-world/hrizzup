(() => {
  'use strict';
  const KEY = 'ik:warm-changelog-bilingual-home';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Siesta in Sol Major: [midi note or 0 for rest, beats]
  const TUNE = [[67, 1], [71, 1], [74, 2], [72, 1], [69, 1], [66, 2], [67, 1], [71, 1], [74, 1], [79, 1], [78, 2], [74, 2], [71, 1], [67, 1], [69, 2], [67, 4]];
  const BEAT = 0.375;
  const TOTAL = TUNE.reduce((s, n) => s + n[1], 0) * BEAT;

  document.querySelectorAll('.ik-warm-changelog-bilingual-home').forEach((root) => {
    /* ---- language ---- */
    const targets = [...root.querySelectorAll('[data-es]')];
    targets.forEach((el) => { el.dataset.ikEn = el.textContent; });
    const buttons = [...root.querySelectorAll('.ik-warm-changelog-bilingual-home__lang-btn')];
    const setLang = (lang) => {
      targets.forEach((el) => { el.textContent = lang === 'es' ? el.dataset.es : el.dataset.ikEn; });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
      root.dataset.ikLang = lang;
      document.documentElement.lang = lang;
      try { localStorage.setItem(KEY, lang); } catch (err) { /* private mode */ }
    };
    buttons.forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
    try { if (localStorage.getItem(KEY) === 'es') setLang('es'); } catch (err) { /* private mode */ }

    /* ---- house radio (WebAudio, only after a click) ---- */
    const play = root.querySelector('.ik-warm-changelog-bilingual-home__play');
    const fill = root.querySelector('.ik-warm-changelog-bilingual-home__fill');
    const bar = root.querySelector('.ik-warm-changelog-bilingual-home__bar');
    const vol = root.querySelector('.ik-warm-changelog-bilingual-home__vol input');
    const fallback = root.querySelector('.ik-warm-changelog-bilingual-home__fallback');
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!play) return;
    if (!AC) { play.disabled = true; if (fallback) fallback.hidden = false; return; }

    let ctx = null; let master = null; let timer = null; let raf = 0;
    let nextTime = 0; let idx = 0; let started = 0; let playing = false;

    const schedule = () => {
      while (nextTime < ctx.currentTime + 0.4) {
        const [note, beats] = TUNE[idx];
        const dur = beats * BEAT;
        if (note) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
          g.gain.setValueAtTime(0.0001, nextTime);
          g.gain.exponentialRampToValueAtTime(0.5, nextTime + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, nextTime + dur * 0.95);
          osc.connect(g); g.connect(master);
          osc.start(nextTime); osc.stop(nextTime + dur);
        }
        nextTime += dur;
        idx = (idx + 1) % TUNE.length;
        if (idx === 0) started = nextTime - TOTAL;
      }
    };
    const draw = () => {
      if (!playing) return;
      const pos = ((ctx.currentTime - started) % TOTAL + TOTAL) % TOTAL;
      const pct = Math.round((pos / TOTAL) * 100);
      fill.style.width = pct + '%';
      bar.setAttribute('aria-valuenow', String(pct));
      raf = requestAnimationFrame(draw);
    };
    const setVol = () => { if (master) master.gain.value = (vol ? vol.value : 45) / 100 * 0.6; };
    const stop = () => {
      playing = false;
      clearInterval(timer); cancelAnimationFrame(raf);
      if (ctx) ctx.suspend();
      play.innerHTML = '&#9654;'; play.setAttribute('aria-label', 'Play');
    };
    play.addEventListener('click', () => {
      if (playing) { stop(); return; }
      if (!ctx) {
        ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
        nextTime = ctx.currentTime + 0.05; started = nextTime;
      }
      ctx.resume();
      setVol();
      playing = true;
      timer = setInterval(schedule, 100); schedule();
      play.innerHTML = '&#10074;&#10074;'; play.setAttribute('aria-label', 'Pause');
      if (reduce.matches) { fill.style.width = '100%'; } else { raf = requestAnimationFrame(draw); }
    });
    if (vol) vol.addEventListener('input', setVol);
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
  });
})();
