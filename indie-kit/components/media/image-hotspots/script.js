(() => {
  'use strict';
  const P = 'ik-image-hotspots';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const dots = [...root.querySelectorAll(`.${P}__dot`)];
    const tip = root.querySelector(`.${P}__tip`);
    const pic = root.querySelector(`.${P}__picture`);
    if (!dots.length || !tip || !pic) return;
    let current = null;

    const close = () => {
      if (current) current.setAttribute('aria-expanded', 'false');
      root.querySelectorAll(`.${P}__notes li.is-active`).forEach((li) => li.classList.remove('is-active'));
      current = null;
      tip.hidden = true;
    };
    const open = (dot) => {
      close();
      current = dot;
      dot.setAttribute('aria-expanded', 'true');
      const note = root.querySelector('#' + CSS.escape(dot.getAttribute('aria-controls')));
      if (!note) return;
      note.classList.add('is-active');
      const clone = note.cloneNode(true);
      tip.replaceChildren(...clone.childNodes);
      const x = parseFloat(dot.dataset.ikX);
      const y = parseFloat(dot.dataset.ikY);
      tip.style.setProperty('--ik-tx', `${x}%`);
      tip.style.setProperty('--ik-ty', `${y}%`);
      // keep the card inside the picture: shift sideways near the edges
      tip.style.setProperty('--ik-shift', x < 30 ? '-12%' : x > 70 ? '-88%' : '-50%');
      tip.hidden = false;
      // flip above the dot if it would drop off the bottom
      const flip = y > 62;
      tip.style.transform = flip
        ? `translate(var(--ik-shift), calc(-100% - 22px))`
        : '';
    };

    dots.forEach((dot) => {
      dot.style.setProperty('--ik-x', `${parseFloat(dot.dataset.ikX)}%`);
      dot.style.setProperty('--ik-y', `${parseFloat(dot.dataset.ikY)}%`);
      dot.addEventListener('click', () => (current === dot ? close() : open(dot)));
    });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const d = current; close(); if (d) d.focus(); } });
    document.addEventListener('click', (e) => { if (!root.contains(e.target)) close(); });
    pic.addEventListener('click', (e) => { if (e.target === pic || e.target.closest(`.${P}__art`)) close(); });
  });
})();
