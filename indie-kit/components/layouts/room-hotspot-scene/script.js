(() => {
  'use strict';

  document.querySelectorAll('.ik-room-hotspot-scene').forEach((root) => {
    const caption = root.querySelector('.ik-room-hotspot-scene__caption');
    if (!caption) return;
    const idle = caption.innerHTML;

    const show = (spot) => {
      caption.textContent = '';
      const b = document.createElement('b');
      b.textContent = spot.dataset.ikLabel + '. ';
      caption.append(b, spot.dataset.ikNote || '');
    };
    const clear = () => { caption.innerHTML = idle; };

    root.querySelectorAll('.ik-room-hotspot-scene__spot').forEach((spot) => {
      spot.setAttribute('aria-label', spot.dataset.ikLabel + ': ' + (spot.dataset.ikNote || ''));
      spot.addEventListener('mouseenter', () => show(spot));
      spot.addEventListener('focus', () => show(spot));
      spot.addEventListener('mouseleave', clear);
      spot.addEventListener('blur', clear);
    });
  });
})();
