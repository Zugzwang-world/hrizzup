(() => {
  'use strict';
  const SONGS = [
    ['lantern lake theme', 69, [0, 2, 4, 7, 9], 72, 'sine', 4],
    ['last loaf, last tram', 62, [0, 3, 5, 7, 10], 96, 'triangle', 9],
    ['moth hotel: night desk', 57, [0, 2, 3, 7, 8], 66, 'triangle', 2],
    ['pear jam (the sound of pears)', 64, [0, 2, 4, 5, 7, 9, 11], 112, 'square', 7],
  ];
  const rng = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  document.querySelectorAll('.ik-game-dev-thumbnail-picker-hub').forEach((root) => {
    const P = 'ik-game-dev-thumbnail-picker-hub';
    const q = (s) => root.querySelector('.' + P + s);

    // Thumbnail picker: open one detail, click its picture again to go back.
    const grid = q('__games');
    const games = [...root.querySelectorAll('.' + P + '__game')];
    const close = (g) => {
      grid.classList.remove(P + '__games--open');
      games.forEach((o) => {
        o.classList.remove(P + '__game--open');
        o.querySelector('.' + P + '__detail').hidden = true;
        o.querySelector('.' + P + '__thumb').setAttribute('aria-expanded', 'false');
      });
      if (g) g.querySelector('.' + P + '__thumb').focus();
    };
    games.forEach((g) => g.querySelector('.' + P + '__thumb').addEventListener('click', () => {
      if (g.classList.contains(P + '__game--open')) { close(g); return; }
      close(null);
      grid.classList.add(P + '__games--open');
      g.classList.add(P + '__game--open');
      g.querySelector('.' + P + '__detail').hidden = false;
      g.querySelector('.' + P + '__thumb').setAttribute('aria-expanded', 'true');
    }));

    // Newsletter and contact form: demo only, nothing is sent.
    const wire = (form, msgSel, ok) => {
      const msg = q(msgSel);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const field = form.querySelector('input');
        if (field && field.type === 'email' && !/^\S+@\S+\.\S+$/.test(field.value)) { msg.textContent = 'that does not look like an email yet'; return; }
        msg.textContent = ok;
        form.reset();
      });
    };
    wire(q('__signup'), '__signup-msg', 'welcome aboard! (demo: nothing was sent)');
    wire(q('__form'), '__form-msg', 'thanks, a moth will deliver it (demo: nothing was sent)');

    // Soundtrack corner: tiny synthesized tunes, started only on press.
    const play = q('__mplay');
    const now = q('__mnow');
    const vol = q('__mvol input');
    const items = [...root.querySelectorAll('.' + P + '__songs button')];
    let ctx = null, gain = null, timer = null, cur = 0, step = 0, nextT = 0, melody = [];
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const mark = () => items.forEach((b, i) => (i === cur ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    const make = (i) => {
      const [, root0, sc, bpm, , seed] = SONGS[i];
      const r = rng(seed * 31 + 1);
      let d = 2;
      melody = Array.from({ length: 32 }, (_, s) => {
        if (r() < 0.25 && s % 4) return null;
        d = Math.max(0, Math.min(sc.length * 2 - 1, d + Math.round((r() - 0.5) * 4)));
        return root0 + sc[d % sc.length] + 12 * Math.floor(d / sc.length);
      });
      return 60 / bpm / 2;
    };
    let dt = make(0);
    const note = (f, t, dur, type, lv) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(lv, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(gain); o.start(t); o.stop(t + dur + 0.02);
    };
    const tickFn = () => {
      while (nextT < ctx.currentTime + 0.2) {
        const n = melody[step % melody.length];
        if (n !== null) note(hz(n), nextT, dt * 1.7, SONGS[cur][4], 0.16);
        if (step % 8 === 0) note(hz(SONGS[cur][1] - 12), nextT, dt * 6, 'sine', 0.22);
        nextT += dt; step += 1;
        if (step >= 64) { select((cur + 1) % SONGS.length, true); return; }
      }
    };
    const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
    function select(i, go) {
      stopTimer(); cur = i; dt = make(i); step = 0; mark();
      now.textContent = SONGS[i][0];
      if (go) start(); else pausedUi();
    }
    function pausedUi() { play.setAttribute('aria-pressed', 'false'); play.setAttribute('aria-label', 'Play'); play.innerHTML = '&#9654;'; }
    function start() {
      if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); gain = ctx.createGain(); gain.gain.value = parseFloat(vol.value); gain.connect(ctx.destination); }
      ctx.resume();
      nextT = ctx.currentTime + 0.05;
      stopTimer(); timer = setInterval(tickFn, 40);
      play.setAttribute('aria-pressed', 'true'); play.setAttribute('aria-label', 'Pause'); play.innerHTML = '&#10074;&#10074;';
    }
    play.addEventListener('click', () => {
      if (play.getAttribute('aria-pressed') === 'true') { stopTimer(); if (ctx) ctx.suspend(); pausedUi(); } else { if (ctx && step > 0) { ctx.resume(); nextT = ctx.currentTime + 0.05; stopTimer(); timer = setInterval(tickFn, 40); play.setAttribute('aria-pressed', 'true'); play.setAttribute('aria-label', 'Pause'); play.innerHTML = '&#10074;&#10074;'; } else start(); }
    });
    q('__mnext').addEventListener('click', () => select((cur + 1) % SONGS.length, play.getAttribute('aria-pressed') === 'true'));
    q('__mprev').addEventListener('click', () => select((cur + SONGS.length - 1) % SONGS.length, play.getAttribute('aria-pressed') === 'true'));
    items.forEach((b, i) => b.addEventListener('click', () => select(i, true)));
    vol.addEventListener('input', () => { if (gain) gain.gain.value = parseFloat(vol.value); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && ctx && play.getAttribute('aria-pressed') === 'true') { stopTimer(); ctx.suspend(); pausedUi(); } });
    mark();
  });
})();
