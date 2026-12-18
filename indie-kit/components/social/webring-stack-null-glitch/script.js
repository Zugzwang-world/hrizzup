(() => {
  'use strict';
  const LINES = [
    'still null. the ring admin is "on a break" (since spring).',
    'it said its real name for one second, then went back to null.',
    'null again. honestly null is part of the family now.'
  ];
  document.querySelectorAll('.ik-webring-stack-null-glitch').forEach((root) => {
    const btn = root.querySelector('.ik-webring-stack-null-glitch__retry');
    const status = root.querySelector('.ik-webring-stack-null-glitch__status');
    const ring = root.querySelector('.ik-webring-stack-null-glitch__ring--null');
    if (!btn || !ring) return;
    const name = ring.querySelector('.ik-webring-stack-null-glitch__name');
    const real = ring.getAttribute('data-ik-real') || 'mystery ring';
    let tries = 0;
    let timer = 0;
    btn.addEventListener('click', () => {
      if (timer) return;
      ring.classList.add('ik-webring-stack-null-glitch__ring--loading');
      name.textContent = 'loading...';
      timer = window.setTimeout(() => {
        const peek = tries % 3 === 1;
        name.textContent = peek ? real : 'null';
        ring.classList.remove('ik-webring-stack-null-glitch__ring--loading');
        if (status) status.textContent = LINES[tries % LINES.length];
        tries += 1;
        timer = window.setTimeout(() => { name.textContent = 'null'; timer = 0; }, peek ? 1000 : 0);
      }, 900);
    });
  });
})();
