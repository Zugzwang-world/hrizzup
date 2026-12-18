(() => {
  'use strict';
  const KEY = 'ik:docs-hero-guide-lang-switch';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-docs-hero-guide-lang-switch').forEach((root) => {
    const buttons = [...root.querySelectorAll('.ik-docs-hero-guide-lang-switch__langbtn')];
    const nodes = [...root.querySelectorAll('[data-en]')];

    const setLang = (lang) => {
      root.dataset.lang = lang;
      nodes.forEach((n) => {
        n.textContent = n.getAttribute(`data-${lang}`);
        if (lang === 'de') n.setAttribute('lang', 'de'); else n.removeAttribute('lang');
      });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === lang)));
      try { localStorage.setItem(KEY, lang); } catch (err) { /* private mode */ }
    };
    buttons.forEach((b) => b.addEventListener('click', () => setLang(b.dataset.set)));
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch (err) { saved = null; }
    if (saved === 'de') setLang('de');

    // A tiny metronome: silent unless asked, a short click per beat from WebAudio.
    const metro = root.querySelector('.ik-docs-hero-guide-lang-switch__metro');
    if (!metro) return;
    const btn = metro.querySelector('.ik-docs-hero-guide-lang-switch__metro-btn');
    const out = metro.querySelector('.ik-docs-hero-guide-lang-switch__metro-out');
    const bpm = Math.max(30, Math.min(200, parseInt(metro.dataset.ikBpm, 10) || 80));
    let ctx = null;
    let timer = 0;
    let beat = 0;

    const click = (accent) => {
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = accent ? 1200 : 800;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    };
    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = 'Try the metronome';
      out.textContent = 'off';
      out.dataset.beat = '0';
    };
    const tick = () => {
      beat = (beat % 4) + 1;
      click(beat === 1);
      out.textContent = `${bpm} bpm, beat ${beat}`;
      out.dataset.beat = reduce.matches ? '0' : '1';
      if (!reduce.matches) window.setTimeout(() => { out.dataset.beat = '0'; }, 120);
    };
    btn.addEventListener('click', () => {
      if (timer) { stop(); return; }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC && !ctx) ctx = new AC();
        if (ctx && ctx.state === 'suspended') ctx.resume();
      } catch (err) { ctx = null; }
      beat = 0;
      btn.setAttribute('aria-pressed', 'true');
      btn.textContent = 'Stop the metronome';
      tick();
      timer = window.setInterval(tick, 60000 / bpm);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });
  });
})();
