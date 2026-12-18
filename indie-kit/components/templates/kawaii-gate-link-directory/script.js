(() => {
  'use strict';
  const RINGS = ['Bunny Burrow', 'Puddle Post', 'Moss Biscuit', 'Cloud Cobbler', 'Jam Journal', 'Sleepy Lantern'];
  // pentatonic lullaby, one note per entry (Hz), looped
  const MELODY = [392, 440, 523, 440, 392, 330, 392, 294];

  document.querySelectorAll('.ik-kawaii-gate-link-directory').forEach((root) => {
    // gate / home
    const show = (view) => {
      root.dataset.ikView = view;
      const target = root.querySelector(view === 'home' ? '.ik-kawaii-gate-link-directory__home-title' : '.ik-kawaii-gate-link-directory__title');
      if (target) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
      window.scrollTo(0, 0);
    };
    root.querySelectorAll('[data-ik-enter]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show('home'); }));
    root.querySelectorAll('[data-ik-leave]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show('gate'); }));

    // webring dialog
    const dlg = root.querySelector('[data-ik-ringdialog]');
    let at = 2;
    const name = dlg.querySelector('[data-ik-ring-name]');
    const pos = dlg.querySelector('[data-ik-ring-pos]');
    dlg.querySelector('[data-ik-ring-total]').textContent = String(RINGS.length);
    const paint = () => { name.textContent = RINGS[at]; pos.textContent = String(at + 1); };
    dlg.querySelectorAll('[data-ik-ring]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.ikRing;
        if (k === 'prev') at = (at + RINGS.length - 1) % RINGS.length;
        else if (k === 'next') at = (at + 1) % RINGS.length;
        else { let n = at; while (n === at) n = Math.floor(Math.random() * RINGS.length); at = n; }
        paint();
      });
    });
    paint();

    // now playing: a short synthesized lullaby, only after pressing play
    const play = root.querySelector('[data-ik-play]');
    let ctx = null;
    let timer = 0;
    let step = 0;
    const note = () => {
      if (document.hidden) return;
      const f = MELODY[step % MELODY.length];
      step += 1;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.75);
    };
    const stop = () => {
      clearInterval(timer); timer = 0;
      play.setAttribute('aria-pressed', 'false');
      play.setAttribute('aria-label', 'Play music');
      play.innerHTML = '&#9654;';
    };
    play.addEventListener('click', () => {
      if (timer) { stop(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      note();
      timer = setInterval(note, 600);
      play.setAttribute('aria-pressed', 'true');
      play.setAttribute('aria-label', 'Pause music');
      play.innerHTML = '&#10074;&#10074;';
    });
    root.querySelectorAll('.ik-kawaii-gate-link-directory__bgm').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); play.click(); }));
    // honour reduced motion by keeping decoration still (CSS) and never autoplaying
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.setAttribute('data-ik-calm', '');
  });
})();
