(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SCALES = { major: [0, 2, 4, 7, 9, 12], minor: [0, 3, 5, 7, 10, 12], pent: [0, 2, 4, 7, 9, 12, 14] };
  // title, root semitone, scale, bpm, wave, seed, length in bars of 16 eighths
  const TRACKS = [
    ['grotto_theme.mid', 0, 'pent', 112, 'square', 6, 4],
    ['stalactite_stomp.mid', 5, 'minor', 126, 'sawtooth', 14, 4],
    ['drip_drip_drip.mid', 7, 'major', 90, 'triangle', 22, 4],
    ['echo_in_room_b.mid', 2, 'minor', 76, 'sine', 30, 4],
    ['bat_polka_final.mid', 9, 'pent', 144, 'square', 38, 4],
  ];

  document.querySelectorAll('.ik-midi-control-strip').forEach((root) => {
    const q = (s) => root.querySelector('.ik-midi-control-strip__' + s);
    if (!AC) return;
    const timeEl = q('time');
    const titleEl = q('title');
    const seek = q('seek');
    const vol = q('vol');
    const stateEl = q('state');
    const countEl = q('count');
    const eq = q('eq');
    const muteBtn = q('mute');
    let ctx = null, master = null, timer = 0, ui = 0;
    let cur = 0, playing = false, startTime = 0, nextEighth = 0, pos = 0, melody = null, muted = false;
    const bars = [];
    for (let i = 0; i < 8; i += 1) { const b = document.createElement('span'); b.className = 'ik-midi-control-strip__bar'; eq.appendChild(b); bars.push(b); }

    const eighth = () => 60 / TRACKS[cur][3] / 2;
    const lenSec = () => TRACKS[cur][6] * 16 * eighth();
    function melodyFor(t) {
      let s = t[5] * 11 + 3;
      const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      const sc = SCALES[t[2]];
      let at = 2; const out = [];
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
      g.gain.exponentialRampToValueAtTime(v, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
    }
    function schedule() {
      const t = TRACKS[cur];
      const e = eighth();
      const root = 130.8 * Math.pow(2, t[1] / 12);
      const maxN = t[6] * 16;
      while (nextEighth < maxN && startTime + nextEighth * e < ctx.currentTime + 0.3) {
        const at = startTime + nextEighth * e;
        const n = melody[nextEighth % 16];
        if (n !== null) note(root * 2 * Math.pow(2, n / 12), at, e * 1.8, 0.24, t[4]);
        if (nextEighth % 4 === 0) note(root / 2, at, e * 3.5, 0.34, 'sine');
        if (nextEighth % 2 === 1) note(6500, at, 0.02, 0.03, 'square');
        nextEighth += 1;
      }
    }
    const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    function showTrack() {
      titleEl.textContent = (cur + 1) + '. ' + TRACKS[cur][0] + '  (' + TRACKS[cur][3] + ' bpm)   ***   ';
      countEl.textContent = 'Track ' + (cur + 1) + ' of ' + TRACKS.length;
    }
    function tick() {
      pos = playing ? ctx.currentTime - startTime : pos;
      if (playing && pos >= lenSec()) { go(cur + 1, true); return; }
      timeEl.textContent = fmt(Math.max(0, pos));
      seek.value = String(Math.round((pos / lenSec()) * 1000));
      bars.forEach((b) => { b.style.height = (playing ? 12 + Math.random() * 80 : 8) + '%'; });
    }
    function begin(from) {
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.value = muted ? 0 : vol.value / 100;
      melody = melodyFor(TRACKS[cur]);
      startTime = ctx.currentTime + 0.06 - from;
      nextEighth = Math.ceil(from / eighth());
      playing = true;
      clearInterval(timer); clearInterval(ui);
      timer = setInterval(schedule, 70);
      ui = setInterval(tick, reduce ? 500 : 140);
      schedule();
      stateEl.textContent = 'Playing';
      q('strip').querySelector('[data-act="play"]').classList.add('ik-midi-control-strip__btn--on');
      q('strip').querySelector('[data-act="pause"]').classList.remove('ik-midi-control-strip__btn--on');
    }
    function halt(label) {
      playing = false;
      clearInterval(timer);
      if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
      stateEl.textContent = label;
      q('strip').querySelector('[data-act="play"]').classList.remove('ik-midi-control-strip__btn--on');
      q('strip').querySelector('[data-act="pause"]').classList.toggle('ik-midi-control-strip__btn--on', label === 'Paused');
      tick();
    }
    function go(n, keep) {
      cur = (n + TRACKS.length) % TRACKS.length;
      pos = 0;
      showTrack();
      if (playing || keep) { halt('Playing'); begin(0); } else tick();
    }
    q('strip').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'play') { if (!playing) begin(pos); }
      else if (act === 'pause') { if (playing) { pos = ctx.currentTime - startTime; halt('Paused'); } }
      else if (act === 'stop') { pos = 0; halt('Stopped'); timeEl.textContent = '00:00'; seek.value = '0'; }
      else if (act === 'next') go(cur + 1);
      else if (act === 'prev') go(cur - 1);
      else if (act === 'mute') {
        muted = !muted;
        muteBtn.setAttribute('aria-pressed', String(muted));
        if (master) master.gain.value = muted ? 0 : vol.value / 100;
      }
    });
    seek.addEventListener('input', () => {
      pos = (seek.value / 1000) * lenSec();
      if (playing) { halt('Playing'); begin(pos); } else tick();
    });
    vol.addEventListener('input', () => { if (master && !muted) master.gain.value = vol.value / 100; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) { pos = ctx.currentTime - startTime; halt('Paused'); } });
    showTrack();
    tick();
  });
})();
