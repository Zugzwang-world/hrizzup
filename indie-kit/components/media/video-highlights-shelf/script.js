(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  document.querySelectorAll('.ik-video-highlights-shelf').forEach((root) => {
    const clips = [...root.querySelectorAll('.ik-video-highlights-shelf__clip')];
    const stops = [];

    clips.forEach((clip) => {
      const play = clip.querySelector('.ik-video-highlights-shelf__play');
      const seek = clip.querySelector('.ik-video-highlights-shelf__seek');
      const label = clip.querySelector('.ik-video-highlights-shelf__time');
      const name = clip.querySelector('.ik-video-highlights-shelf__name');
      if (!play || !seek) return;
      const dur = Math.max(1, parseFloat(clip.dataset.ikDuration) || 10);
      const title = name ? name.textContent : 'clip';
      let t = 0;
      let last = 0;
      let raf = 0;
      let timer = 0;

      const paint = () => {
        const p = t / dur;
        clip.style.setProperty('--ik-p', p.toFixed(4));
        seek.value = String(Math.round(p * 1000));
        if (label) label.textContent = `${fmt(t)} / ${fmt(dur)}`;
      };
      const step = (now) => {
        t = Math.min(dur, t + (now - last) / 1000);
        last = now;
        paint();
        if (t >= dur) { pause(); return; }
        if (!reduce) raf = requestAnimationFrame(step);
      };
      const start = () => {
        if (t >= dur) t = 0;
        clip.dataset.ikPlaying = 'true';
        play.textContent = '\u275A\u275A';
        play.setAttribute('aria-label', `Pause: ${title}`);
        last = performance.now();
        if (reduce) {
          timer = window.setInterval(() => step(performance.now()), 250);
        } else {
          raf = requestAnimationFrame(step);
        }
      };
      function pause() {
        cancelAnimationFrame(raf);
        window.clearInterval(timer);
        clip.dataset.ikPlaying = 'false';
        play.innerHTML = '&#9654;';
        play.setAttribute('aria-label', `Play: ${title}`);
      }
      stops.push(pause);

      play.addEventListener('click', () => {
        if (clip.dataset.ikPlaying === 'true') {
          pause();
        } else {
          stops.forEach((s) => s());
          start();
        }
      });
      seek.addEventListener('input', () => {
        t = (Number(seek.value) / 1000) * dur;
        paint();
        last = performance.now();
      });
      clip.dataset.ikPlaying = 'false';
      // Show a still frame partway in, like a poster.
      t = dur * 0.15;
      paint();
    });
  });
})();
