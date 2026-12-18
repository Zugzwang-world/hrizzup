(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-handheld-clip-carousel').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const menu = q('.ik-handheld-clip-carousel__menu');
    const track = q('.ik-handheld-clip-carousel__track');
    const items = Array.from(root.querySelectorAll('.ik-handheld-clip-carousel__item'));
    const player = q('.ik-handheld-clip-carousel__player');
    const video = q('[data-ik-video]');
    const fill = q('[data-ik-fill]');
    const timeEl = q('[data-ik-time]');
    const stateEl = q('[data-ik-state]');
    const titleEl = q('[data-ik-title]');
    const badge = q('[data-ik-badge]');
    const count = q('[data-ik-count]');
    const duration = Math.max(3, parseInt(root.dataset.ikDuration, 10) || 14);
    let index = 0;
    let elapsed = 0;
    let playing = false;
    let timer = null;

    const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

    function select(i) {
      index = (i + items.length) % items.length;
      items.forEach((b, n) => b.setAttribute('aria-current', n === index ? 'true' : 'false'));
      track.style.setProperty('--ik-i', index);
      const it = items[index];
      titleEl.textContent = it.dataset.title;
      badge.textContent = it.dataset.kind === 'file' ? 'file on this card (mp4)' : 'streamed clip';
      badge.dataset.kind = it.dataset.kind;
      count.textContent = (index + 1) + ' / ' + items.length;
    }

    function tick() {
      elapsed += 0.25;
      if (elapsed >= duration) { elapsed = 0; setPlaying(false); }
      draw();
    }
    function draw() {
      fill.style.width = (elapsed / duration * 100) + '%';
      timeEl.textContent = fmt(elapsed) + ' / ' + fmt(duration);
    }
    function setPlaying(on) {
      playing = on;
      clearInterval(timer);
      video.classList.toggle('is-playing', on && !reduce.matches);
      stateEl.textContent = on ? 'PLAY' : 'PAUSE';
      if (on) timer = setInterval(tick, 250);
    }
    function open() {
      const it = items[index];
      video.className = 'ik-handheld-clip-carousel__video ik-handheld-clip-carousel__scene ik-handheld-clip-carousel__scene--' + it.dataset.scene;
      menu.hidden = true; player.hidden = false;
      elapsed = 0; draw(); setPlaying(true);
    }
    function back() {
      setPlaying(false);
      player.hidden = true; menu.hidden = false;
      items[index].focus();
    }
    const inPlayer = () => !player.hidden;

    q('.ik-handheld-clip-carousel__pad--prev').addEventListener('click', () => !inPlayer() && select(index - 1));
    q('.ik-handheld-clip-carousel__pad--next').addEventListener('click', () => !inPlayer() && select(index + 1));
    q('[data-ik-play]').addEventListener('click', () => (inPlayer() ? setPlaying(!playing) : open()));
    q('[data-ik-back]').addEventListener('click', () => inPlayer() && back());
    items.forEach((b, n) => b.addEventListener('click', () => (n === index ? open() : select(n))));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && !inPlayer()) { select(index + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' && !inPlayer()) { select(index - 1); e.preventDefault(); }
      else if (e.key === 'Escape' && inPlayer()) back();
      else if (e.key === ' ' && inPlayer() && e.target.tagName !== 'BUTTON') { setPlaying(!playing); e.preventDefault(); }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlaying(false); });
    select(0);
  });
})();
