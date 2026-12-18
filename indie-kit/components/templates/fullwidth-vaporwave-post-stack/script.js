(() => {
  'use strict';
  const KEY = 'ik:fullwidth-vaporwave-post-stack';
  const LABELS = ['food court', 'fountain level', 'closed cinema'];
  const BASE = [14, 23, 9];

  document.querySelectorAll('.ik-fullwidth-vaporwave-post-stack').forEach((root) => {
    // secret link toggles the hidden page
    const tgl = root.querySelector('[data-ik-visible-toggle]');
    const hid = root.querySelector('[data-ik-hidden]');
    tgl.addEventListener('click', () => {
      const show = hid.hidden;
      hid.hidden = !show;
      tgl.setAttribute('aria-expanded', String(show));
      tgl.textContent = show ? '[ go invisible ]' : '[ go visible ]';
    });

    // poll: your vote is added to a made-up crowd
    const form = root.querySelector('[data-ik-poll]');
    const results = root.querySelector('[data-ik-results]');
    const show = (mine) => {
      const counts = BASE.map((n, i) => n + (i === mine ? 1 : 0));
      const total = counts.reduce((a, b) => a + b, 0);
      results.textContent = '';
      counts.forEach((n, i) => {
        const pct = Math.round((n / total) * 100);
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = LABELS[i] + (i === mine ? ' *' : '');
        const bar = document.createElement('i');
        bar.style.setProperty('--ik-pct', '0');
        const num = document.createElement('span');
        num.textContent = pct + '%';
        li.append(name, bar, num);
        results.appendChild(li);
        requestAnimationFrame(() => requestAnimationFrame(() => bar.style.setProperty('--ik-pct', String(pct))));
      });
    };
    let saved = null;
    try { const v = localStorage.getItem(KEY); saved = v === null ? null : Number(v); } catch (err) { saved = null; }
    if (saved !== null && !Number.isNaN(saved)) show(saved);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const picked = form.querySelector('input:checked');
      if (!picked) { results.textContent = 'pick a floor first.'; return; }
      const n = Number(picked.value);
      try { localStorage.setItem(KEY, String(n)); } catch (err) { /* no storage */ }
      show(n);
    });

    // soundboard: tiny synthesized sounds, only after a press
    let ctx = null;
    const blip = (freq, start, dur, type, vol, slideTo) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, ctx.currentTime + start);
      if (slideTo) o.frequency.linearRampToValueAtTime(slideTo, ctx.currentTime + start + dur);
      g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
      g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime + start);
      o.stop(ctx.currentTime + start + dur + 0.05);
    };
    const tones = {
      ding: () => { blip(1318, 0, 0.9, 'sine', 0.25); blip(1760, 0.02, 0.7, 'sine', 0.1); },
      escalator: () => { [220, 261, 329, 392, 440].forEach((f, i) => blip(f, i * 0.16, 0.3, 'triangle', 0.2)); },
      fountain: () => { for (let i = 0; i < 10; i += 1) blip(900 + ((i * 337) % 700), i * 0.07, 0.12, 'sine', 0.08); },
      closing: () => { blip(523, 0, 0.5, 'square', 0.08, 392); blip(392, 0.55, 0.9, 'square', 0.08, 261); },
    };
    root.querySelectorAll('[data-ik-tone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
        tones[btn.dataset.ikTone]();
      });
    });
    // the glitch is decorative: honour reduced motion by marking the root
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.setAttribute('data-ik-calm', '');
  });
})();
