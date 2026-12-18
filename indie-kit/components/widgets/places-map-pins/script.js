(() => {
  'use strict';

  // Edit this list; the order matches the data-ik-place numbers in the HTML.
  const PLACES = [
    ['summer 2019', 'Saltwick Harbour', 'Ate chips on a bollard and was robbed by a gull. Would absolutely go again.'],
    ['spring 2017', 'Pickle Hill', 'Walked up for the view, stayed for the jar of pickled walnuts at the top shop.'],
    ['autumn 2021', 'Lamplight Pier', 'Every lamp on the pier is a different colour. I counted forty-one and lost track.'],
    ['winter 2018', 'Biscuit Bay', 'The sand really is biscuit-coloured. The wind really is cold. Bring a flask.'],
    ['summer 2022', 'Tiny Rock', 'One rock, one bench, one very serious heron. We shared sandwiches with none of them.'],
    ['spring 2023', 'Sleepy Dunes', 'Slept in the dunes for an hour and woke up with a sand moustache.']
  ];

  document.querySelectorAll('.ik-places-map-pins').forEach((root) => {
    const pins = [...root.querySelectorAll('[data-ik-place]')];
    const when = root.querySelector('.ik-places-map-pins__when');
    const place = root.querySelector('.ik-places-map-pins__place');
    const note = root.querySelector('.ik-places-map-pins__note');
    const count = root.querySelector('.ik-places-map-pins__count');
    let current = 0;

    root.querySelectorAll('.ik-places-map-pins__pin-wrap').forEach((w) => {
      w.style.setProperty('--ik-x', (w.dataset.ikX || 50) + '%');
      w.style.setProperty('--ik-y', (w.dataset.ikY || 50) + '%');
    });
    if (count) count.textContent = pins.length + ' pins';

    const show = (i) => {
      current = (i + pins.length) % pins.length;
      const p = PLACES[current] || ['', '', ''];
      pins.forEach((el, n) => {
        if (n === current) el.setAttribute('aria-current', 'true');
        else el.removeAttribute('aria-current');
      });
      when.textContent = 'pin ' + (current + 1) + ' \u00B7 ' + p[0];
      place.textContent = p[1];
      note.textContent = p[2];
    };

    pins.forEach((el) => el.addEventListener('click', () => show(Number(el.dataset.ikPlace))));
    root.querySelectorAll('[data-ik-step]').forEach((b) => {
      b.addEventListener('click', () => show(current + Number(b.dataset.ikStep)));
    });
    show(0);
  });
})();
