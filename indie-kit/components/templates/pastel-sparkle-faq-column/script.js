(() => {
  'use strict';
  const SPLASH = [
    'today is a good day for a snack and a nap.',
    'you will find a coin in an old coat. it is a very small coin.',
    'a friendly cloud is thinking about you.',
    'draw the thing you were scared to draw.',
    'someone saved your last post to look at later.',
    'your tea is exactly the right temperature. enjoy it.',
    'the moon says hi and also please drink water.',
    'sticker luck: three stars, one rabbit.',
    'be soft, be silly, be on time for nothing.',
    'a very round creature believes in you.',
    'you are the main character of a quiet little show.',
    'tomorrow: sprinkles.',
  ];
  document.querySelectorAll('.ik-pastel-sparkle-faq-column').forEach((root) => {
    const body = root.querySelector('[data-headbody]');
    const gone = root.querySelector('[data-gone]');
    const bar = root.querySelector('.ik-pastel-sparkle-faq-column__titlebar');
    const close = root.querySelector('[data-close]');
    const open = root.querySelector('[data-open]');
    close.addEventListener('click', () => { body.hidden = true; bar.hidden = true; gone.hidden = false; open.focus(); });
    open.addEventListener('click', () => { body.hidden = false; bar.hidden = false; gone.hidden = true; close.focus(); });

    const out = root.querySelector('[data-splash]');
    let last = -1;
    root.querySelector('[data-random]').addEventListener('click', () => {
      let i = last;
      while (i === last) i = Math.floor(Math.random() * SPLASH.length);
      last = i;
      out.textContent = SPLASH[i];
    });
  });
})();
