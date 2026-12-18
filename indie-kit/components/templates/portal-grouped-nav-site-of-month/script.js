(() => {
  'use strict';
  const P = 'ik-portal-grouped-nav-site-of-month';
  const NOTES = [392, 440, 494, 440, 392, 330, 392, 294];
  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (s) => root.querySelector('.' + P + '__' + s);
    // lightbox
    const lb = q('lightbox'), pic = q('lbpic'), cap = q('lbcap'), close = q('lbclose');
    let opener = null;
    root.querySelectorAll('.' + P + '__thumb').forEach((t, i) => {
      t.addEventListener('click', () => {
        opener = t;
        pic.className = P + '__lbpic ' + P + '__lbpic--' + (i + 1);
        cap.textContent = t.dataset.cap;
        lb.hidden = false;
        close.focus();
      });
    });
    const shut = () => { lb.hidden = true; if (opener) opener.focus(); };
    close.addEventListener('click', shut);
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) shut(); });
    // player (a ticking timer, not an animation; honours prefers-reduced-motion by having none): a short synthesized loop, only after play
    const btn = q('play'), time = q('time');
    const tracks = root.querySelectorAll('.' + P + '__tracks li');
    let ctx = null, timer = null, step = 0, secs = 0, playing = false;
    const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    const blip = () => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = NOTES[step % NOTES.length];
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.45);
      step++;
    };
    const stop = () => { clearInterval(timer); timer = null; playing = false; btn.innerHTML = '&#9654;'; btn.setAttribute('aria-label', 'Play'); };
    btn.addEventListener('click', () => {
      if (playing) { stop(); return; }
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.resume) ctx.resume();
      } catch (e) { time.textContent = 'no audio here'; return; }
      playing = true;
      btn.innerHTML = '&#10074;&#10074;';
      btn.setAttribute('aria-label', 'Pause');
      tracks[0].classList.add(P + '__playing');
      timer = setInterval(() => {
        blip();
        if (step % 2 === 0) { secs++; time.textContent = fmt(secs) + ' / 03:12'; }
      }, 450);
      time.textContent = fmt(secs) + ' / 03:12';
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
  });
})();
