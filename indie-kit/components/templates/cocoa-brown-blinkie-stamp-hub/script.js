(() => {
  'use strict';
  const KEY = 'ik:cocoa-brown-blinkie-stamp-hub';
  const load = (name) => {
    try { return localStorage.getItem(KEY + ':' + name); } catch (err) { return null; }
  };
  const save = (name, value) => {
    try { localStorage.setItem(KEY + ':' + name, String(value)); } catch (err) { /* private mode */ }
  };

  const TRACKS = [
    ['Porch Light Lullaby', 'The Tin Lanterns'],
    ['Biscuit Tin Blues', 'Moss Parade'],
    ['Night Bus Home', 'Little Ferris'],
    ['Warm Spoon', 'Dot & Dash Pie'],
    ['Thimble Tango', 'The Tin Lanterns']
  ];

  document.querySelectorAll('.ik-cocoa-brown-blinkie-stamp-hub').forEach((root) => {
    // Recent tracks: skip button cycles the "now playing" line.
    const title = root.querySelector('.ik-cocoa-brown-blinkie-stamp-hub__now-title');
    const by = root.querySelector('.ik-cocoa-brown-blinkie-stamp-hub__now-by');
    const skip = root.querySelector('[data-ik-action="next-track"]');
    let i = 0;
    if (skip && title && by) {
      skip.addEventListener('click', () => {
        i = (i + 1) % TRACKS.length;
        title.textContent = TRACKS[i][0];
        by.textContent = 'by ' + TRACKS[i][1];
      });
    }

    // Status cafe: post a status, remember it.
    const form = root.querySelector('.ik-cocoa-brown-blinkie-stamp-hub__status-form');
    const input = root.querySelector('.ik-cocoa-brown-blinkie-stamp-hub__input');
    const text = root.querySelector('.ik-cocoa-brown-blinkie-stamp-hub__bubble-text');
    const time = root.querySelector('.ik-cocoa-brown-blinkie-stamp-hub__bubble-time');
    if (form && input && text && time) {
      const saved = load('status');
      if (saved) { text.textContent = saved; time.textContent = 'posted earlier'; }
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = input.value.trim();
        if (!v) return;
        text.textContent = v;
        time.textContent = 'posted just now';
        save('status', v);
        input.value = '';
      });
    }
  });
})();
