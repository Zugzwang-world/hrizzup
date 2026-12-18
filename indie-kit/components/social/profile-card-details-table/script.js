(() => {
  'use strict';
  const CLS = 'ik-profile-card-details-table';
  const SCENES = ['sunset', 'peaks', 'rain', 'cup', 'city', 'garden'];

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    const q = (s) => root.querySelector(`.${CLS}__${s}`);
    const more = q('more');
    const pics = q('pics');
    const photo = q('photo');
    const toast = q('toast');
    const status = q('status');
    let timer = 0;

    if (more && pics) {
      more.addEventListener('click', () => {
        const open = more.getAttribute('aria-expanded') === 'true';
        more.setAttribute('aria-expanded', String(!open));
        more.textContent = open ? 'view more pics' : 'hide pics';
        pics.hidden = open;
      });
    }

    root.querySelectorAll(`.${CLS}__thumb`).forEach((thumb) => {
      thumb.addEventListener('click', () => {
        SCENES.forEach((s) => photo.classList.remove(`${CLS}__photo--${s}`));
        photo.classList.add(`${CLS}__photo--${thumb.dataset.ikScene}`);
        photo.setAttribute('aria-label', `Main photo: ${thumb.getAttribute('aria-label').toLowerCase()}`);
      });
    });

    root.querySelectorAll(`.${CLS}__act`).forEach((btn) => {
      btn.addEventListener('click', () => {
        toast.textContent = btn.dataset.ikAct;
        clearTimeout(timer);
        timer = setTimeout(() => { toast.textContent = ''; }, 3500);
      });
    });

    const mood = q('mood');
    if (status && mood) {
      const moods = ['sleepy', 'thoughtful', 'giddy', 'dramatic'];
      status.addEventListener('change', () => { mood.textContent = moods[status.selectedIndex] || 'sleepy'; });
    }
  });
})();
