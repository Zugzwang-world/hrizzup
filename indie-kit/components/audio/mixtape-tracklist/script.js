(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const SCALES = { major: [0, 2, 4, 7, 9, 12], minor: [0, 3, 5, 7, 10, 12], pent: [0, 2, 4, 7, 9, 12, 14] };
  // side, title, root semitone, scale, bpm, wave, seed, shown length
  const TRACKS = [
    [0, 'Window Seat Weather', 0, 'major', 96, 'triangle', 5, '3:41'],
    [0, 'Transfer at Marlow St.', 4, 'pent', 118, 'square', 19, '2:58'],
    [0, 'Forgot My Umbrella (Again)', 7, 'minor', 84, 'sine', 29, '4:12'],
    [0, 'Gum on the Seat', 2, 'major', 130, 'sawtooth', 43, '2:20'],
    [1, 'Last Stop Lullaby', 5, 'minor', 70, 'sine', 59, '3:33'],
    [1, 'Headphones Too Loud', 9, 'pent', 140, 'square', 73, '3:07'],
    [1, 'Streetlights Come On', 3, 'major', 102, 'triangle', 89, '3:50'],
    [1, 'Ding, Next Stop Home', 0, 'pent', 112, 'triangle', 101, '2:46'],
  ];

  document.querySelectorAll('.ik-mixtape-tracklist').forEach((root) => {
    const q = (s) => root.querySelector('.ik-mixtape-tracklist__' + s);
    if (!AC) return;
    const listEl = q('tracks');
    const now = q('now');
    const toggle = q('toggle');
    const slider = q('slider');
    const tabs = [...root.querySelectorAll('.ik-mixtape-tracklist__tab')];
    let ctx = null, master = null, timer = 0, nextTime = 0, step = 0, melody = null;
    let side = 0, cur = -1, playing = false;
    const items = [];

    function melodyFor(t) {
      let s = t[6];
      const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      const sc = SCALES[t[3]];
      let at = 2;
      const out = [];
      for (let i = 0; i < 16; i += 1) {
        if (rnd() < 0.22) { out.push(null); continue; }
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
      const t = TRACKS[cur];
      const beat = 60 / t[4] / 2;
      const root = 130.8 * Math.pow(2, t[2] / 12);
      while (nextTime < ctx.currentTime + 0.3) {
        const n = melody[step % 16];
        if (n !== null) note(root * 2 * Math.pow(2, n / 12), nextTime, beat * 1.6, 0.24, t[5]);
        if (step % 4 === 0) note(root / 2, nextTime, beat * 3.5, 0.36, 'sine');
        if (step % 2 === 1) note(5000, nextTime, 0.025, 0.035, 'square');
        nextTime += beat;
        step += 1;
      }
    }
    function render() {
      listEl.textContent = '';
      items.length = 0;
      TRACKS.forEach((t, i) => {
        if (t[0] !== side) return;
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'ik-mixtape-tracklist__track';
        const n = document.createElement('span'); n.className = 'ik-mixtape-tracklist__num'; n.textContent = (i % 4 + 1) + '.';
        const name = document.createElement('span'); name.className = 'ik-mixtape-tracklist__name'; name.textContent = t[1];
        const time = document.createElement('span'); time.className = 'ik-mixtape-tracklist__time'; time.textContent = t[7];
        b.append(n, name, time);
        b.dataset.index = String(i);
        if (i === cur) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', () => start(i));
        li.appendChild(b); listEl.appendChild(li); items.push(b);
      });
    }
    function setPlaying(on) {
      playing = on;
      root.classList.toggle('ik-mixtape-tracklist--playing', on);
      toggle.innerHTML = on ? '&#10074;&#10074;' : '&#9654;';
      toggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
    }
    function start(i) {
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
      cur = i;
      side = TRACKS[i][0];
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(Number(t.dataset.side) === side)));
      melody = melodyFor(TRACKS[i]);
      step = 0; nextTime = ctx.currentTime + 0.08;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.value = slider.value / 100;
      clearInterval(timer);
      timer = setInterval(schedule, 70);
      schedule();
      render();
      setPlaying(true);
      now.textContent = 'Side ' + (side ? 'B' : 'A') + ', track ' + (i % 4 + 1) + ': ' + TRACKS[i][1];
    }
    function pause() {
      clearInterval(timer);
      if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
      setPlaying(false);
    }
    function resume() {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.value = slider.value / 100;
      nextTime = ctx.currentTime + 0.05;
      timer = setInterval(schedule, 70);
      setPlaying(true);
    }
    toggle.addEventListener('click', () => {
      if (cur < 0) start(side * 4);
      else if (playing) pause(); else resume();
    });
    q('next').addEventListener('click', () => start(cur < 0 ? 0 : (cur + 1) % TRACKS.length));
    q('prev').addEventListener('click', () => start(cur < 0 ? 0 : (cur + TRACKS.length - 1) % TRACKS.length));
    tabs.forEach((t) => t.addEventListener('click', () => {
      side = Number(t.dataset.side);
      tabs.forEach((o) => o.setAttribute('aria-pressed', String(o === t)));
      render();
    }));
    slider.addEventListener('input', () => { if (master && playing) master.gain.value = slider.value / 100; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });
    // Reel spin is CSS; reduced motion is handled in style.css (prefers-reduced-motion).
    render();
  });
})();
