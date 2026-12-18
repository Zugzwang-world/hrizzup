(() => {
  'use strict';

  const SHOTS = [
    'A lamp, lit. Somewhere, a gate swings.',
    'Number thirteen. The house has been waiting.',
    'The moon is out. The street is not.',
    'Please do not answer the door.'
  ];
  const LENGTH = 42;

  document.querySelectorAll('.ik-spooky-mod-faq-shout-link').forEach((root) => {
    const video = root.querySelector('.ik-spooky-mod-faq-shout-link__video');
    const poster = root.querySelector('.ik-spooky-mod-faq-shout-link__poster');
    const screen = root.querySelector('.ik-spooky-mod-faq-shout-link__screen');
    const scene = root.querySelector('.ik-spooky-mod-faq-shout-link__scene');
    const caption = root.querySelector('.ik-spooky-mod-faq-shout-link__caption');
    const toggle = root.querySelector('.ik-spooky-mod-faq-shout-link__toggle');
    const close = root.querySelector('.ik-spooky-mod-faq-shout-link__close');
    const fill = root.querySelector('.ik-spooky-mod-faq-shout-link__fill');
    const time = root.querySelector('.ik-spooky-mod-faq-shout-link__time');
    const secret = root.querySelector('.ik-spooky-mod-faq-shout-link__secret');
    const note = root.querySelector('.ik-spooky-mod-faq-shout-link__secret-note');
    let seconds = 0;
    let timer = 0;

    const fmt = (s) => `0:${String(s).padStart(2, '0')}`;
    const draw = () => {
      const shot = Math.min(SHOTS.length - 1, Math.floor(seconds / (LENGTH / SHOTS.length)));
      scene.dataset.shot = String(shot);
      caption.textContent = SHOTS[shot];
      fill.style.width = `${(seconds / LENGTH) * 100}%`;
      time.textContent = `${fmt(seconds)} / ${fmt(LENGTH)}`;
    };
    const stop = () => { window.clearInterval(timer); timer = 0; };
    const run = () => {
      stop();
      toggle.textContent = 'Pause';
      timer = window.setInterval(() => {
        seconds += 1;
        if (seconds >= LENGTH) { seconds = LENGTH; stop(); toggle.textContent = 'Replay'; }
        draw();
      }, 1000);
    };

    if (poster) {
      poster.addEventListener('click', () => {
        poster.hidden = true;
        screen.hidden = false;
        video.dataset.state = 'playing';
        seconds = 0;
        draw();
        run();
        toggle.focus();
      });
      toggle.addEventListener('click', () => {
        if (timer) { stop(); toggle.textContent = 'Play'; return; }
        if (seconds >= LENGTH) { seconds = 0; draw(); }
        run();
      });
      close.addEventListener('click', () => {
        stop();
        screen.hidden = true;
        poster.hidden = false;
        video.dataset.state = 'idle';
        poster.focus();
      });
    }

    if (secret && note) {
      const lines = [
        'There is no hidden page. (There is.)',
        'You were not supposed to see that door.',
        'He saw you click. Hello, you.'
      ];
      let n = 0;
      secret.addEventListener('click', (e) => {
        e.preventDefault();
        note.textContent = lines[n % lines.length];
        n += 1;
      });
    }
  });
})();
