(() => {
  'use strict';
  const P = 'ik-tv-crt-video-frame';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const scenes = [...root.querySelectorAll('.' + P + '__scene')];
    const canvas = root.querySelector('.' + P + '__noise');
    const osd = root.querySelector('.' + P + '__osd');
    const knob = root.querySelector('.' + P + '__knob');
    const dial = root.querySelector('.' + P + '__dial');
    const power = root.querySelector('.' + P + '__power');
    const screen = root.querySelector('.' + P + '__screen');
    if (!scenes.length || !canvas || !knob || !power) return;

    const ctx = canvas.getContext('2d');
    const duration = parseInt(root.dataset.ikStatic, 10) || 650;
    let channel = 0;
    let on = true;
    let noiseUntil = 0;
    let raf = 0;
    let osdTimer = 0;

    const paintNoise = () => {
      const img = ctx.createImageData(canvas.width, canvas.height);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };

    const loop = (now) => {
      raf = 0;
      if (now < noiseUntil && !document.hidden) {
        paintNoise();
        raf = requestAnimationFrame(loop);
      } else if (now >= noiseUntil) {
        root.classList.remove(P + '--static');
      } else {
        raf = requestAnimationFrame(loop);
      }
    };

    const burst = (ms) => {
      if (reduce.matches) return;
      noiseUntil = performance.now() + ms;
      root.classList.add(P + '--static');
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const showName = () => {
      const num = String(channel + 3).padStart(2, '0');
      osd.textContent = 'CH ' + num + '  ' + scenes[channel].dataset.name;
      root.classList.add(P + '--osd');
      clearTimeout(osdTimer);
      osdTimer = setTimeout(() => root.classList.remove(P + '--osd'), 2200);
    };

    const show = () => {
      scenes.forEach((s, i) => { s.hidden = i !== channel; });
      knob.style.setProperty('--ik-turn', channel * 50 - 75 + 'deg');
      showName();
    };

    knob.addEventListener('click', () => {
      if (!on) return;
      channel = (channel + 1) % scenes.length;
      burst(duration);
      show();
    });

    dial.addEventListener('input', () => {
      screen.style.setProperty('--ik-bright', String(dial.value / 100));
    });

    power.addEventListener('click', () => {
      on = !on;
      power.setAttribute('aria-pressed', String(on));
      if (on) {
        root.classList.remove(P + '--off', P + '--dark');
        burst(duration);
        show();
      } else {
        root.classList.remove(P + '--osd', P + '--static');
        root.classList.add(P + '--off');
        setTimeout(() => { if (!on) root.classList.add(P + '--dark'); }, reduce.matches ? 0 : 500);
      }
    });

    show();
    burst(duration);
  });
})();
