(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-ocean-depth-zone-grid-blinkie-home').forEach((root) => {
    const reading = root.querySelector('.ik-ocean-depth-zone-grid-blinkie-home__reading');
    const idle = reading ? reading.textContent : '';

    root.querySelectorAll('.ik-ocean-depth-zone-grid-blinkie-home__zone').forEach((z) => {
      const show = () => { if (reading) reading.textContent = z.dataset.depth + ' - ' + z.dataset.note; };
      const hide = () => { if (reading) reading.textContent = idle; };
      z.addEventListener('mouseenter', show);
      z.addEventListener('focus', show);
      z.addEventListener('mouseleave', hide);
      z.addEventListener('blur', hide);
    });
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

    // Opt-in sonar hum, made with WebAudio only after the click.
    const btn = root.querySelector('.ik-ocean-depth-zone-grid-blinkie-home__hum');
    if (!btn) return;
    let ctx = null, master = null, timer = 0, nodes = [];
    const ping = () => {
      if (!ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t = ctx.currentTime;
      o.type = 'sine';
      o.frequency.setValueAtTime(880, t);
      o.frequency.exponentialRampToValueAtTime(660, t + 1.2);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 1.7);
    };
    const start = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!ctx) ctx = new AC();
      if (ctx.resume) ctx.resume();
      master = ctx.createGain();
      master.gain.value = 0.8;
      master.connect(ctx.destination);
      [55, 82.5].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f; g.gain.value = i ? 0.04 : 0.09;
        o.connect(g); g.connect(master); o.start();
        nodes.push(o);
      });
      ping();
      timer = window.setInterval(ping, 4200);
      return true;
    };
    const stop = () => {
      window.clearInterval(timer);
      nodes.forEach((o) => { try { o.stop(); } catch (err) { /* already stopped */ } });
      nodes = [];
      if (master) { master.disconnect(); master = null; }
    };
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') === 'true';
      if (on) { stop(); btn.setAttribute('aria-pressed', 'false'); btn.textContent = '\u266B play the sonar hum'; }
      else if (start()) { btn.setAttribute('aria-pressed', 'true'); btn.textContent = '\u25A0 stop the hum'; }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && btn.getAttribute('aria-pressed') === 'true') { stop(); btn.setAttribute('aria-pressed', 'false'); btn.textContent = '\u266B play the sonar hum'; }
    });
    void reduce;
  });
})();
