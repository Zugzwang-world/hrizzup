(() => {
  'use strict';

  // Mouse users get the swap from CSS :hover and keyboard users from :focus-visible.
  // Touch screens have no hover, so a tap flips the picture and a second tap flips it back.
  const noHover = window.matchMedia('(hover: none)');

  document.querySelectorAll('.ik-image-hover-swap').forEach((root) => {
    const photo = root.querySelector('.ik-image-hover-swap__photo');
    if (!photo) return;

    photo.addEventListener('click', () => {
      if (!noHover.matches) return;
      const on = photo.getAttribute('aria-pressed') !== 'true';
      photo.setAttribute('aria-pressed', String(on));
    });

    // Enter and Space on a hover device: let the key toggle too, so the choice sticks after blur.
    photo.addEventListener('keydown', (e) => {
      if (noHover.matches || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      const on = photo.getAttribute('aria-pressed') !== 'true';
      photo.setAttribute('aria-pressed', String(on));
    });
  });
})();
