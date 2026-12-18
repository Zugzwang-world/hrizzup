(() => {
  'use strict';
  const KEY = 'ik:y2k-table-homepage';
  const SEASONS = ['winter', 'spring', 'summer', 'autumn'];

  document.querySelectorAll('.ik-y2k-table-homepage').forEach((root) => {
    const read = (n) => { try { return localStorage.getItem(KEY + ':' + n); } catch (err) { return null; } };
    const write = (n, v) => { try { localStorage.setItem(KEY + ':' + n, v); } catch (err) { /* private mode */ } };
    const status = root.querySelector('[data-ik-status]');
    const say = (text) => { if (status) status.textContent = text; };

    // LED hit counter: the demo counts your own visits on top of the starting number.
    const led = root.querySelector('[data-ik-led-digits]');
    const ledSr = root.querySelector('[data-ik-led-sr]');
    if (led) {
      const visits = (parseInt(read('visits'), 10) || 0) + 1;
      write('visits', String(visits));
      const total = (parseInt(root.dataset.ikHits, 10) || 0) + visits;
      const text = String(total).padStart(6, '0').slice(-6);
      led.textContent = text;
      if (ledSr) ledSr.textContent = String(total);
    }

    // Seasonal header
    const nameOut = root.querySelector('[data-ik-season-name]');
    const banner = root.querySelector('[data-ik-banner]');
    const setSeason = (s) => {
      root.dataset.ikSeason = s;
      if (nameOut) nameOut.textContent = s;
      if (banner) banner.setAttribute('aria-label', "Gus's Gadget Garage, home. " + s.charAt(0).toUpperCase() + s.slice(1) + ' edition.');
      write('season', s);
    };
    const saved = read('season');
    if (saved && SEASONS.includes(saved)) setSeason(saved);
    const seasonBtn = root.querySelector('[data-ik-season-btn]');
    if (seasonBtn) {
      seasonBtn.addEventListener('click', () => {
        const next = SEASONS[(SEASONS.indexOf(root.dataset.ikSeason) + 1) % SEASONS.length];
        setSeason(next);
        say('Season changed to ' + next + '.');
      });
    }

    // Image-button nav: mark the current page and talk like a status bar
    const links = [...root.querySelectorAll('[data-ik-page]')];
    links.forEach((a) => {
      a.addEventListener('mouseover', () => say('Opening ' + a.dataset.ikPage + '...'));
      a.addEventListener('focus', () => say('Opening ' + a.dataset.ikPage + '...'));
      a.addEventListener('mouseout', () => say('Done'));
      a.addEventListener('blur', () => say('Done'));
      a.addEventListener('click', (e) => {
        e.preventDefault();
        links.forEach((l) => {
          l.classList.toggle('is-current', l === a);
          if (l === a) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
        });
        say(a.dataset.ikPage + ' is just a demo page. Done');
      });
    });

    // Old homes gallery
    const homes = [...root.querySelectorAll('[data-ik-home]')];
    const archive = root.querySelector('[data-ik-archive]');
    homes.forEach((b) => {
      b.addEventListener('click', () => {
        homes.forEach((h) => h.setAttribute('aria-pressed', String(h === b)));
        if (archive) archive.textContent = b.dataset.ikHome;
      });
    });
  });
})();
