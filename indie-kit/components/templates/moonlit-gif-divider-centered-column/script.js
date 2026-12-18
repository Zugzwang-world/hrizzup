(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ik-moonlit-gif-divider-centered-column').forEach((root) => {
    const more = root.querySelector('.ik-moonlit-gif-divider-centered-column__more');
    const archive = root.querySelector('.ik-moonlit-gif-divider-centered-column__archive');
    if (more && archive) {
      more.addEventListener('click', () => {
        const open = archive.hidden;
        archive.hidden = !open;
        more.setAttribute('aria-expanded', String(open));
        more.textContent = open ? 'hide older updates' : 'show older updates';
      });
    }
    const scene = root.querySelector('.ik-moonlit-gif-divider-centered-column__scene');
    const play = root.querySelector('.ik-moonlit-gif-divider-centered-column__play');
    if (scene && play) {
      play.addEventListener('click', () => {
        const on = scene.dataset.playing !== 'true';
        scene.dataset.playing = String(on);
        play.classList.toggle('is-playing', on);
        play.innerHTML = on ? '&#10074;&#10074;' : '&#9654;';
        play.setAttribute('aria-label', on ? 'Pause the featured video' : 'Play the featured video: Owl on the hill, 1 minute');
      });
    }
    // Moon phase: days since a known new moon, modulo the synodic month.
    const days = ((Date.now() / 86400000) - 10.62) % 29.53;
    const age = (days + 29.53) % 29.53;
    const names = ['new moon', 'crescent', 'quarter', 'gibbous', 'full moon'];
    const idx = Math.min(4, Math.round(Math.abs(age - 14.77) < 14.77 ? 4 - Math.abs(age - 14.77) / 14.77 * 4 : 0));
    const cells = root.querySelectorAll('.ik-moonlit-gif-divider-centered-column__phases td');
    if (cells[idx]) cells[idx].classList.add('is-tonight');
    const label = root.querySelector('.ik-moonlit-gif-divider-centered-column__tonight');
    if (label) label.textContent = names[idx] + (reduce ? '' : ' (twinkling)');
  });
})();
