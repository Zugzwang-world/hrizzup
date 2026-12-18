(() => {
  'use strict';

  const CHAT = [
    ['pebble', 'the heron is NOT invited'],
    ['lilypad', 'fish just did a little spin'],
    ['nori', 'good morning pond'],
    ['moss', 'the orange one is showing off'],
    ['duckdad', 'snack time??'],
    ['fern', 'i could watch this forever'],
  ];
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-muted-livestream-box').forEach((root) => {
    const canvas = root.querySelector('.ik-muted-livestream-box__canvas');
    const stamp = root.querySelector('.ik-muted-livestream-box__stamp');
    const countEl = root.querySelector('.ik-muted-livestream-box__count');
    const chat = root.querySelector('.ik-muted-livestream-box__chat');
    const soundBtn = root.querySelector('.ik-muted-livestream-box__sound');
    const pauseBtn = root.querySelector('.ik-muted-livestream-box__pause');
    const hint = root.querySelector('.ik-muted-livestream-box__hint');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    const fish = [
      { x: 80, y: 90, s: 1.2, v: 0.5, c: '#ff8a3c', p: 0 },
      { x: 300, y: 170, s: 1.7, v: -0.35, c: '#f4efe0', p: 2 },
      { x: 200, y: 220, s: 0.9, v: 0.7, c: '#ffd04a', p: 4 },
      { x: 400, y: 60, s: 1.0, v: -0.55, c: '#e05a3a', p: 1 },
    ];
    const bubbles = Array.from({ length: 9 }, (_, i) => ({ x: (i * 53) % W, y: (i * 97) % H, r: 2 + (i % 3), v: 0.25 + (i % 4) * 0.1 }));
    let t = 0;
    let paused = false;
    let visible = true;
    let raf = 0;
    let started = Date.now();

    const draw = () => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1d6b6a');
      g.addColorStop(1, '#07262c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      // light shafts
      ctx.fillStyle = 'rgba(190,255,230,0.07)';
      for (let i = 0; i < 4; i += 1) {
        const x = i * 130 + Math.sin(t / 60 + i) * 14;
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x + 50, 0); ctx.lineTo(x + 10, H); ctx.lineTo(x - 70, H);
        ctx.fill();
      }
      // lily pads
      ctx.fillStyle = '#3d9a4a';
      [[60, 40, 26], [400, 230, 32], [250, 20, 20]].forEach(([x, y, r]) => {
        ctx.beginPath(); ctx.arc(x, y + Math.sin(t / 40 + x) * 2, r, 0.3, Math.PI * 2 - 0.3); ctx.lineTo(x, y); ctx.fill();
      });
      // bubbles
      ctx.strokeStyle = 'rgba(220,255,250,0.6)';
      ctx.lineWidth = 1;
      bubbles.forEach((b) => {
        ctx.beginPath(); ctx.arc(b.x + Math.sin(t / 20 + b.y) * 3, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
      });
      // fish
      fish.forEach((f) => {
        const dir = f.v > 0 ? 1 : -1;
        const wag = Math.sin(t / 8 + f.p) * 5 * f.s;
        ctx.save();
        ctx.translate(f.x, f.y + Math.sin(t / 30 + f.p) * 6);
        ctx.scale(dir * f.s, f.s);
        ctx.fillStyle = f.c;
        ctx.beginPath(); ctx.ellipse(0, 0, 26, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-40, -10 + wag); ctx.lineTo(-40, 10 + wag); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.ellipse(4, -3, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111';
        ctx.beginPath(); ctx.arc(16, -3, 2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      // scanlines
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
    };

    const step = () => {
      t += 1;
      fish.forEach((f) => {
        f.x += f.v;
        if (f.x > W + 60) f.x = -60;
        if (f.x < -60) f.x = W + 60;
      });
      bubbles.forEach((b) => {
        b.y -= b.v;
        if (b.y < -4) { b.y = H + 4; b.x = Math.random() * W; }
      });
    };

    const loop = () => {
      raf = 0;
      if (paused || !visible || document.hidden || reduce.matches) return;
      step();
      draw();
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    draw();
    document.addEventListener('visibilitychange', kick);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; kick(); }).observe(canvas);
    }
    kick();

    // clock stamp and viewer count
    const tick = () => {
      const s = Math.floor((Date.now() - started) / 1000);
      if (stamp) stamp.textContent = 'CAM2 ' + pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
    };
    tick();
    const clock = setInterval(() => { if (!document.hidden) tick(); }, 1000);
    let viewers = 14;
    let chatIdx = 0;
    const chatTimer = setInterval(() => {
      if (document.hidden || paused) return;
      viewers = Math.max(6, viewers + Math.round(Math.random() * 2 - 1));
      if (countEl) countEl.textContent = String(viewers);
      if (chat) {
        const m = CHAT[chatIdx++ % CHAT.length];
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = m[0] + ': ';
        li.append(b, m[1]);
        chat.append(li);
        while (chat.children.length > 4) chat.firstElementChild.remove();
      }
    }, 3500);
    window.addEventListener('pagehide', () => { clearInterval(clock); clearInterval(chatTimer); });

    // sound: opt-in, a soft synthesized water hum made only after the click
    let actx = null;
    let gain = null;
    const startSound = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!actx) {
        actx = new AC();
        gain = actx.createGain();
        gain.gain.value = 0;
        const lp = actx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 500;
        const buf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
        const src = actx.createBufferSource();
        src.buffer = buf; src.loop = true;
        const lfo = actx.createOscillator();
        const lfoGain = actx.createGain();
        lfo.frequency.value = 0.3; lfoGain.gain.value = 120;
        lfo.connect(lfoGain); lfoGain.connect(lp.frequency);
        src.connect(lp); lp.connect(gain); gain.connect(actx.destination);
        src.start(); lfo.start();
      }
      if (actx.state === 'suspended') actx.resume();
      gain.gain.setTargetAtTime(0.12, actx.currentTime, 0.2);
      return true;
    };
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        const on = soundBtn.getAttribute('aria-pressed') !== 'true';
        if (on && !startSound()) return;
        if (!on && gain) gain.gain.setTargetAtTime(0, actx.currentTime, 0.1);
        soundBtn.setAttribute('aria-pressed', String(on));
        soundBtn.textContent = on ? 'mute' : 'unmute';
        root.classList.toggle('is-sound', on);
        if (hint) hint.textContent = on ? 'water hum on' : 'sound is off until you ask';
      });
    }
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        pauseBtn.setAttribute('aria-pressed', String(paused));
        pauseBtn.textContent = paused ? 'resume' : 'pause';
        kick();
      });
    }
    reduce.addEventListener('change', kick);
  });
})();
