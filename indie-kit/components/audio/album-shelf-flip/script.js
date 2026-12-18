(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const SCALES = { major: [0, 2, 4, 7, 9, 12], minor: [0, 3, 5, 7, 10, 12], pent: [0, 2, 4, 7, 9, 12, 14] };
  // each album: name, band, art class, [title, root, scale, bpm, wave, seed] x 4
  const ALBUMS = [
    ['Tidepool Hours', 'The Low Sunrises', 'tide', [
      ['Barnacle Waltz', 0, 'major', 92, 'triangle', 3], ['Salt in the Sheets', 5, 'minor', 78, 'sine', 8],
      ['Crab Rave Etiquette', 2, 'pent', 128, 'square', 13], ['Slack Tide', 7, 'major', 66, 'sine', 21]]],
    ['Paper Cranes', 'Origami Riot', 'crane', [
      ['Fold Fold Fold', 4, 'pent', 124, 'square', 34], ['A Thousand Is Too Many', 9, 'minor', 88, 'triangle', 55],
      ['Crease Pattern', 0, 'major', 110, 'sawtooth', 89], ['Wing Tip', 7, 'pent', 100, 'triangle', 144]]],
    ['Night Bus 9', 'Mara & the Transfers', 'bus', [
      ['Upper Deck Confessions', 3, 'minor', 84, 'triangle', 5], ['Fog Light', 10, 'minor', 72, 'sine', 12],
      ['Exact Change Only', 5, 'pent', 118, 'square', 17], ['Terminus', 0, 'major', 96, 'triangle', 26]]],
    ['Moss & Static', 'Radio Fern', 'moss', [
      ['Damp Frequencies', 2, 'minor', 80, 'sawtooth', 31], ['Lichen Lullaby', 7, 'major', 70, 'sine', 40],
      ['Antenna Tree', 9, 'pent', 114, 'square', 49], ['Spore Count', 4, 'minor', 104, 'triangle', 58]]],
    ['Sugar Comet', 'Pip Nova', 'comet', [
      ['Tail Light Candy', 5, 'major', 138, 'square', 67], ['Orbit of Snacks', 0, 'pent', 120, 'triangle', 76],
      ['Gravity Is Just a Hug', 9, 'major', 90, 'sine', 85], ['Reentry (Sticky)', 2, 'minor', 132, 'sawtooth', 94]]],
  ];

  document.querySelectorAll('.ik-album-shelf-flip').forEach((root) => {
    const q = (s) => root.querySelector('.ik-album-shelf-flip__' + s);
    if (!AC) return;
    const row = q('row');
    const now = q('now');
    const slider = q('slider');
    let ctx = null, master = null, timer = 0, nextTime = 0, step = 0, melody = null, track = null, active = null;
    const albums = [];

    function melodyFor(t) {
      let s = t[5] * 7 + 1;
      const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      const sc = SCALES[t[2]];
      let at = 2;
      const out = [];
      for (let i = 0; i < 16; i += 1) {
        if (rnd() < 0.2) { out.push(null); continue; }
        at = Math.max(0, Math.min(sc.length - 1, at + Math.round(rnd() * 4 - 2)));
        out.push(sc[at]);
      }
      out[0] = sc[0];
      return out;
    }
    function note(f, t, d, v, type) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
    }
    function schedule() {
      const beat = 60 / track[3] / 2;
      const root = 130.8 * Math.pow(2, track[1] / 12);
      while (nextTime < ctx.currentTime + 0.3) {
        const n = melody[step % 16];
        if (n !== null) note(root * 2 * Math.pow(2, n / 12), nextTime, beat * 1.6, 0.24, track[4]);
        if (step % 4 === 0) note(root / 2, nextTime, beat * 3.5, 0.36, 'sine');
        nextTime += beat;
        step += 1;
      }
    }
    function mark(songBtn) {
      root.querySelectorAll('[aria-current]').forEach((b) => b.removeAttribute('aria-current'));
      if (songBtn) songBtn.setAttribute('aria-current', 'true');
    }
    function play(a, s, btn) {
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
      track = ALBUMS[a][3][s];
      melody = melodyFor(track);
      step = 0; nextTime = ctx.currentTime + 0.08;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.value = slider.value / 100;
      clearInterval(timer);
      timer = setInterval(schedule, 70);
      schedule();
      mark(btn);
      now.textContent = '\u266B ' + track[0] + ' - ' + ALBUMS[a][1];
    }
    function stop() {
      clearInterval(timer);
      if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
      mark(null);
      now.textContent = 'Nothing spinning.';
    }
    function flip(el, on) {
      el.classList.toggle('ik-album-shelf-flip__album--flipped', on);
      el.querySelector('.ik-album-shelf-flip__front').setAttribute('aria-expanded', String(on));
    }

    ALBUMS.forEach((al, a) => {
      const wrap = document.createElement('div');
      wrap.className = 'ik-album-shelf-flip__album';
      const inner = document.createElement('div');
      inner.className = 'ik-album-shelf-flip__inner';
      const front = document.createElement('button');
      front.type = 'button';
      front.className = 'ik-album-shelf-flip__front';
      front.setAttribute('aria-label', 'Flip ' + al[0] + ' by ' + al[1]);
      front.setAttribute('aria-expanded', 'false');
      const art = document.createElement('span');
      art.className = 'ik-album-shelf-flip__art ik-album-shelf-flip__art--' + al[2];
      const cap = document.createElement('span');
      cap.className = 'ik-album-shelf-flip__cap';
      cap.textContent = al[0];
      front.append(art, cap);
      const back = document.createElement('div');
      back.className = 'ik-album-shelf-flip__back';
      const h = document.createElement('h2');
      h.textContent = al[0];
      const ol = document.createElement('ol');
      ol.className = 'ik-album-shelf-flip__tracks';
      al[3].forEach((t, s) => {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ik-album-shelf-flip__song';
        b.textContent = (s + 1) + '. ' + t[0];
        b.addEventListener('click', () => play(a, s, b));
        li.appendChild(b); ol.appendChild(li);
      });
      const flipBack = document.createElement('button');
      flipBack.type = 'button'; flipBack.className = 'ik-album-shelf-flip__song';
      flipBack.textContent = '\u21A9 flip back';
      back.append(h, ol, flipBack);
      inner.append(front, back);
      wrap.appendChild(inner);
      row.appendChild(wrap);
      albums.push(wrap);
      front.addEventListener('click', () => { albums.forEach((o) => flip(o, o === wrap)); active = wrap; });
      flipBack.addEventListener('click', () => { flip(wrap, false); front.focus(); });
    });

    q('stop').addEventListener('click', stop);
    slider.addEventListener('input', () => { if (master && track) master.gain.value = slider.value / 100; });
    root.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && active) { flip(active, false); active = null; } });
    document.addEventListener('visibilitychange', () => { if (document.hidden && track) stop(); });
    // The flip itself is a CSS transition, switched off under prefers-reduced-motion.
  });
})();
