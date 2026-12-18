(() => {
  'use strict';
  const ROOT = '.ik-warning-gate-comic-archive';
  const COLORS = { k: '#1a1a1a', w: '#f4ecd8', g: '#4caf50', p: '#ff8fa3', e: '#111111' };
  const ROWS = [
    '......gg....',
    '.....gggg...',
    '......kk....',
    '....kkkkkk..',
    '...kwwwwwwk.',
    '..kwwwwwwwwk',
    '..kwewwwwewk',
    '..kwwwwwwwwk',
    '..kpwwkkwwpk',
    '..kwwwwwwwwk',
    '...kwwwwwwk.',
    '...kwkwwkwk.',
    '....k.kk.k..',
  ];
  const paint = (svg) => {
    let out = '';
    ROWS.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (COLORS[ch]) out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${COLORS[ch]}"/>`;
      });
    });
    svg.innerHTML = out;
  };

  document.querySelectorAll(ROOT).forEach((root) => {
    const gate = root.querySelector(`${ROOT}__gate`);
    const home = root.querySelector(`${ROOT}__home`);
    const back = root.querySelector('[data-ik-back]');
    const musicBtn = root.querySelector('[data-ik-musicbutton]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    root.querySelectorAll('[data-ik-sprite]').forEach(paint);

    // The news strip: a row of tiny repeated icons.
    const track = root.querySelector('[data-ik-tiles]');
    if (track) {
      for (let i = 0; i < 40; i += 1) {
        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        icon.setAttribute('viewBox', '0 0 12 13');
        icon.setAttribute('shape-rendering', 'crispEdges');
        paint(icon);
        track.appendChild(icon);
      }
    }

    // Music: opt-in, a short looping chip tune.
    const NOTES = [330, 392, 494, 392, 330, 294, 330, 247, 262, 330, 392, 330, 294, 247, 220, 247];
    let ctx = null;
    let beat = null;
    let step = 0;
    const tick = () => {
      const t = ctx.currentTime;
      [[NOTES[step % NOTES.length], 'square', 0.04], [NOTES[(step - (step % 4)) % NOTES.length] / 2, 'triangle', 0.07]].forEach(([f, type, v]) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.26);
      });
      step += 1;
    };
    const setMusic = (on) => {
      if (musicBtn) {
        musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        musicBtn.textContent = on ? 'music: ON' : 'music: OFF';
      }
      clearInterval(beat);
      beat = null;
      if (!on) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = ctx || new AC();
      if (ctx.state === 'suspended') ctx.resume();
      beat = setInterval(tick, 260);
    };
    if (musicBtn) musicBtn.addEventListener('click', () => setMusic(musicBtn.getAttribute('aria-pressed') !== 'true'));
    document.addEventListener('visibilitychange', () => { if (document.hidden && beat) setMusic(false); });

    const show = (state, focusTarget) => {
      root.dataset.state = state;
      gate.hidden = state !== 'gate';
      home.hidden = state !== 'home';
      if (back) back.hidden = state !== 'home';
      if (focusTarget) focusTarget.focus({ preventScroll: true });
      root.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
    };

    root.querySelectorAll('[data-ik-enter]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        if (link.hasAttribute('data-ik-music')) setMusic(true);
        show('home', root.querySelector(`${ROOT}__nav a`));
      });
    });
    if (back) {
      back.addEventListener('click', (e) => {
        e.preventDefault();
        show('gate', root.querySelector('[data-ik-enter]'));
      });
    }
  });
})();
