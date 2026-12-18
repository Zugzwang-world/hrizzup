(() => {
  'use strict';
  const P = 'ik-explorer-folders-log-profile-home';
  const KEY = 'ik:explorer-folders-log-profile-home';
  const FILES = {
    pictures: ['map_of_little_brine.png', 'radio_guts_01.jpg', 'radio_guts_02.jpg', 'my_cat_on_a_book.jpg'],
    music: ['rain_on_the_tin_roof.mp3', 'kettle_song_demo.mp3', 'tracker_fragments.xm'],
    junk: ['do_not_open.txt', 'untitled(7).doc', 'a_single_sock.bmp', 'passwords_JUST_KIDDING.txt']
  };
  const NAMES = { pictures: 'pictures', music: 'music', junk: 'junk_drawer' };

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (s) => root.querySelector(s);
    const listing = q('[data-listing]');
    const icons = [...root.querySelectorAll('[data-folder]')];

    icons.forEach((btn) => btn.addEventListener('click', () => {
      icons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const key = btn.dataset.folder;
      listing.textContent = '';
      const head = document.createElement('div');
      head.textContent = 'C:\\HOME\\my_stuff\\' + NAMES[key] + '  (' + FILES[key].length + ' files)';
      const ul = document.createElement('ul');
      FILES[key].forEach((f) => {
        const li = document.createElement('li');
        li.textContent = f;
        ul.appendChild(li);
      });
      listing.append(head, ul);
    }));

    // Tabs with arrow-key movement.
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        root.querySelector('#' + t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        let n = -1;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (n >= 0) { e.preventDefault(); select(tabs[n]); tabs[n].focus(); }
      });
    });

    // Visitor counter: counts this browser's own visits, like a demo should.
    const led = q('[data-led]');
    let hits = 1337;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) hits = saved;
      hits += 1;
      localStorage.setItem(KEY, String(hits));
    } catch (err) { hits += 1; }
    led.textContent = String(hits).padStart(6, '0');
    led.parentNode.setAttribute('aria-label', 'Visitor counter: ' + hits);

    // Clock and uptime tick once a second; both pause when the tab is hidden.
    const clock = q('[data-clock]');
    const up = q('[data-uptime]');
    const t0 = Date.now();
    const tick = () => {
      const d = new Date();
      clock.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      const s = Math.floor((Date.now() - t0) / 1000);
      up.textContent = Math.floor(s / 60) + 'm ' + (s % 60) + 's';
    };
    tick();
    let timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  });
})();
