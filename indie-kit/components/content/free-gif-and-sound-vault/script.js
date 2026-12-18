(() => {
  'use strict';
  const KEY = 'ik:free-gif-and-sound-vault';
  let ctx = null;

  // Tiny synthesised sound effects, created only after a click.
  const voices = {
    creak: (c, t) => sweep(c, t, 'sawtooth', [180, 90, 140, 70], 0.9, 0.12),
    bell: (c, t) => { sweep(c, t, 'sine', [880, 880], 1.6, 0.2); sweep(c, t, 'sine', [1320, 1320], 1.2, 0.08); },
    zap: (c, t) => sweep(c, t, 'square', [1400, 200], 0.35, 0.1),
    wind: (c, t) => sweep(c, t, 'triangle', [200, 420, 260, 380], 1.4, 0.14),
  };

  function sweep(c, t, type, freqs, dur, vol) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    const step = dur / (freqs.length - 1 || 1);
    osc.frequency.setValueAtTime(freqs[0], t);
    freqs.slice(1).forEach((f, i) => osc.frequency.linearRampToValueAtTime(f, t + step * (i + 1)));
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  document.querySelectorAll('.ik-free-gif-and-sound-vault').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-free-gif-and-sound-vault__item')];
    const chips = [...root.querySelectorAll('[data-ik-filter]')];
    const bagCount = root.querySelector('.ik-free-gif-and-sound-vault__bagcount');
    const emptyBtn = root.querySelector('.ik-free-gif-and-sound-vault__empty');
    const grabs = [...root.querySelectorAll('.ik-free-gif-and-sound-vault__grab')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const count = () => {
      bagCount.textContent = String(grabs.filter((g) => g.getAttribute('aria-pressed') === 'true').length);
    };

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      grabs.forEach((g, i) => { if (saved.includes(i)) { g.setAttribute('aria-pressed', 'true'); g.textContent = 'In bag'; } });
      count();
    } catch (err) { /* ignore */ }

    const save = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify(grabs.map((g, i) => (g.getAttribute('aria-pressed') === 'true' ? i : -1)).filter((i) => i >= 0)));
      } catch (err) { /* ignore */ }
    };

    chips.forEach((chip) => chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      const want = chip.dataset.ikFilter;
      items.forEach((it) => { it.hidden = want !== 'all' && it.dataset.ikKind !== want; });
    }));

    grabs.forEach((g) => g.addEventListener('click', () => {
      const on = g.getAttribute('aria-pressed') !== 'true';
      g.setAttribute('aria-pressed', String(on));
      g.textContent = on ? 'In bag' : 'Grab it';
      count();
      save();
    }));

    emptyBtn.addEventListener('click', () => {
      grabs.forEach((g) => { g.setAttribute('aria-pressed', 'false'); g.textContent = 'Grab it'; });
      count();
      save();
    });

    root.querySelectorAll('[data-ik-sound]').forEach((btn) => btn.addEventListener('click', () => {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      if (!ctx) ctx = new Ctor();
      if (ctx.state === 'suspended') ctx.resume();
      const voice = voices[btn.dataset.ikSound];
      if (voice) voice(ctx, ctx.currentTime);
      const pic = btn.closest('.ik-free-gif-and-sound-vault__item').querySelector('.ik-free-gif-and-sound-vault__pic');
      if (!reduce) {
        pic.classList.add('ik-free-gif-and-sound-vault__pic--playing');
        setTimeout(() => pic.classList.remove('ik-free-gif-and-sound-vault__pic--playing'), 1400);
      }
    }));
  });
})();
