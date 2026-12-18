(() => {
  'use strict';
  const LINES = {
    feed: 'subscribe in your reader. no algorithm, only fridge hum.',
    mail: 'the inbox is open. subject lines with puns get answered first.',
    shop: 'cassettes, hand-numbered, lightly warped.',
    audio: 'rough demos and half-songs, uploaded at 2am.',
    sky: 'short posts, mostly about cables.',
    video: 'garage sessions, one take, one fridge.',
    photo: 'snapshots of pedals, cats and soldering mishaps.',
  };

  document.querySelectorAll('.ik-follow-icon-footer-strip').forEach((root) => {
    const tip = root.querySelector('.ik-follow-icon-footer-strip__tip');
    if (!tip) return;
    const idle = tip.textContent;
    root.querySelectorAll('.ik-follow-icon-footer-strip__btn').forEach((btn) => {
      const key = [...btn.classList].map((c) => c.match(/__btn--(.+)$/)).filter(Boolean).map((m) => m[1])[0];
      const show = () => { tip.textContent = LINES[key] || idle; };
      const hide = () => { tip.textContent = idle; };
      btn.addEventListener('mouseenter', show);
      btn.addEventListener('focus', show);
      btn.addEventListener('mouseleave', hide);
      btn.addEventListener('blur', hide);
    });
  });
})();
