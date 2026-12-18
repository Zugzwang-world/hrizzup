(() => {
  'use strict';

  document.querySelectorAll('.ik-two-door-collection-links').forEach((root) => {
    const doors = [...root.querySelectorAll('.ik-two-door-collection-links__door')];
    const sign = root.querySelector('.ik-two-door-collection-links__sign');
    const names = { cast: 'Characters', lit: 'Literature' };

    // Touch and keyboard users have no hover: a first press opens the door, a second follows the link.
    doors.forEach((door) => {
      const link = door.querySelector('a');
      link.addEventListener('click', (ev) => {
        ev.preventDefault();
        const wasOpen = door.classList.contains('ik-two-door-collection-links__door--open');
        doors.forEach((d) => d.classList.remove('ik-two-door-collection-links__door--open'));
        if (!wasOpen) {
          door.classList.add('ik-two-door-collection-links__door--open');
          if (sign) sign.textContent = `The ${names[door.dataset.ikDoor] || 'collection'} door is open. Press again to close it.`;
        } else if (sign) {
          sign.textContent = 'Door closed. Tip: hover a door, or press Tab, to peek inside.';
        }
      });
    });
  });
})();
