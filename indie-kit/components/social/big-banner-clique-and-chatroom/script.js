(() => {
  'use strict';

  document.querySelectorAll('.ik-big-banner-clique-and-chatroom').forEach((root) => {
    const hint = root.querySelector('.ik-big-banner-clique-and-chatroom__hint');
    if (!hint) return;
    const idle = hint.textContent;
    // Hovering or focusing a banner tells the visitor where it goes.
    root.querySelectorAll('.ik-big-banner-clique-and-chatroom__banner').forEach((banner) => {
      const cap = root.querySelector(`#${banner.getAttribute('aria-describedby')} b`);
      const on = () => { hint.textContent = `-> ${cap ? cap.textContent : 'somewhere nice'} (opens its own page)`; };
      const off = () => { hint.textContent = idle; };
      banner.addEventListener('mouseenter', on);
      banner.addEventListener('focus', on);
      banner.addEventListener('mouseleave', off);
      banner.addEventListener('blur', off);
    });
  });
})();
