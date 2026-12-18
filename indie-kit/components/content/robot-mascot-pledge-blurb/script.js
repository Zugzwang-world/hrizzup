(() => {
  'use strict';
  const TIPS = [
    '\u201CBeep boop! I have no hands to wash, but YOU do. Scrub the backs, scrub between the fingers, and sing the whole chorus of your favourite song while you do it.\u201D',
    '\u201CMy sensors say you have been staring at this screen for a while. Stand up, stretch your arms to the ceiling, and look at something far away.\u201D',
    '\u201CWarm water, soap, twenty seconds. That is a cheap upgrade and no firmware flash required.\u201D',
    '\u201CIf you are feeling sniffly, I recommend a blanket, a mug of something hot, and a day off from being impressive.\u201D'
  ];

  document.querySelectorAll('.ik-robot-mascot-pledge-blurb').forEach((root) => {
    const text = root.querySelector('[data-ik-tip]');
    const btn = root.querySelector('[data-ik-next]');
    if (!text || !btn) return;
    let i = 0;
    btn.addEventListener('click', () => {
      i = (i + 1) % TIPS.length;
      text.textContent = TIPS[i];
    });
  });
})();
