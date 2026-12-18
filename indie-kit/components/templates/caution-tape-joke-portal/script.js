(() => {
  'use strict';

  document.querySelectorAll('.ik-caution-tape-joke-portal').forEach((root) => {
    // mood widget
    const face = root.querySelector('[data-ik-face]');
    const mood = root.querySelector('[data-ik-mood]');
    const doing = root.querySelector('[data-ik-doing]');
    root.querySelectorAll('[data-ik-set]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [name, glyph, what] = btn.dataset.ikSet.split('|');
        mood.textContent = name;
        face.textContent = glyph;
        doing.textContent = what;
      });
    });

    // secret popup: up-up-down-down cheat code or the link
    const popup = root.querySelector('[data-ik-popup]');
    let opener = null;
    const open = (from) => {
      opener = from || null;
      popup.hidden = false;
      popup.querySelector('[data-ik-close]').focus();
    };
    const close = () => {
      popup.hidden = true;
      if (opener) opener.focus();
    };
    popup.querySelector('[data-ik-close]').addEventListener('click', close);
    const link = root.querySelector('[data-ik-secret-link]');
    if (link) link.addEventListener('click', (e) => { e.preventDefault(); open(link); });
    const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let at = 0;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !popup.hidden) { close(); return; }
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      at = k === code[at] ? at + 1 : (k === code[0] ? 1 : 0);
      if (at === code.length) { at = 0; open(null); }
    });

    // copy snippet
    const snip = root.querySelector('[data-ik-snippet]');
    const copied = root.querySelector('[data-ik-copied]');
    const copy = root.querySelector('[data-ik-copy]');
    if (copy && snip) {
      copy.addEventListener('click', () => {
        snip.select();
        let done = false;
        try { done = document.execCommand('copy'); } catch (err) { done = false; }
        copied.textContent = done ? 'copied! you are now a friend.' : 'selected - press ctrl+c';
      });
    }

    // opt-in fireplace: filtered noise crackles
    const toggle = root.querySelector('[data-ik-bgm-toggle]');
    const note = root.querySelector('[data-ik-bgm-note]');
    const fire = root.querySelector('[data-ik-fire]');
    let ctx = null;
    let timer = 0;
    let master = null;
    const crackle = () => {
      const len = Math.floor(ctx.sampleRate * (0.02 + Math.random() * 0.05));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 800 + Math.random() * 3000;
      const g = ctx.createGain();
      g.gain.value = 0.2 + Math.random() * 0.5;
      src.connect(f); f.connect(g); g.connect(master);
      src.start();
    };
    const stop = () => {
      clearInterval(timer);
      timer = 0;
      toggle.textContent = 'play sound';
      toggle.setAttribute('aria-pressed', 'false');
      fire.removeAttribute('data-ik-on');
    };
    if (toggle) {
      toggle.addEventListener('click', () => {
        if (timer) { stop(); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { note.textContent = 'this browser has no sound. the fire is imaginary.'; return; }
        if (!ctx) {
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = 0.35;
          master.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') ctx.resume();
        timer = setInterval(() => { if (!document.hidden && Math.random() < 0.7) crackle(); }, 140);
        toggle.textContent = 'stop sound';
        toggle.setAttribute('aria-pressed', 'true');
        fire.setAttribute('data-ik-on', '');
        note.textContent = 'sound unlocked. the fire is now legally on.';
      });
    }
    // respect the visitor who asked for less motion: keep the ticker still
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.setAttribute('data-ik-calm', '');
  });
})();
