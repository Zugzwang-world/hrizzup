(() => {
  'use strict';
  const P = 'ik-video-embed-facade';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const facade = root.querySelector(`.${P}__facade`);
    const loading = root.querySelector(`.${P}__loading`);
    const player = root.querySelector(`.${P}__player`);
    const toggle = root.querySelector(`.${P}__toggle`);
    const seek = root.querySelector(`.${P}__seek`);
    const time = root.querySelector(`.${P}__time`);
    const caption = root.querySelector(`.${P}__caption`);
    const movie = root.querySelector(`.${P}__movie`);
    if (!facade || !loading || !player || !toggle || !seek || !time) return;

    const parts = (root.dataset.ikLength || '0:42').split(':');
    const total = (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 42);
    const delay = reduce ? 0 : 1100;
    let pos = 0;
    let timer = null;
    let playing = false;

    const paint = () => {
      seek.value = String((pos / total) * 100);
      time.textContent = `${fmt(pos)} / ${fmt(total)}`;
    };
    const setPlaying = (on) => {
      playing = on;
      player.classList.toggle('is-playing', on);
      toggle.textContent = on ? '||' : '\u25B6';
      toggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
      clearInterval(timer);
      if (on) {
        timer = setInterval(() => {
          pos += 1;
          if (pos >= total) { pos = total; setPlaying(false); }
          paint();
        }, 1000);
      }
    };

    facade.addEventListener('click', () => {
      facade.hidden = true;
      loading.hidden = false;
      if (caption) caption.textContent = 'Player loading...';
      setTimeout(() => {
        loading.hidden = true;
        player.hidden = false;
        if (caption) caption.textContent = 'Player loaded. (A real embed would fetch its scripts only now.)';
        paint();
        setPlaying(true);
        toggle.focus();
      }, delay);
    });
    toggle.addEventListener('click', () => {
      if (pos >= total) { pos = 0; paint(); }
      setPlaying(!playing);
    });
    seek.addEventListener('input', () => {
      pos = Math.round((Number(seek.value) / 100) * total);
      paint();
    });
    if (movie) movie.setAttribute('aria-hidden', 'true');
  });
})();
