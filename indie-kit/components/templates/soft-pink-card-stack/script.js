(() => {
  'use strict';
  const KEY = 'ik:soft-pink-card-stack';
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY + ':' + k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-soft-pink-card-stack').forEach((root) => {
    const $ = (s) => root.querySelector(s);

    /* light / dark */
    const toggle = $('[data-toggle]');
    const saved = store.get('theme', null);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const setTheme = (t) => {
      root.dataset.theme = t;
      toggle.setAttribute('aria-pressed', String(t === 'dark'));
      toggle.textContent = t === 'dark' ? '\u2600\uFE0F Light theme' : '\uD83C\uDF19 Dark theme';
      store.set('theme', t);
    };
    setTheme(saved || (prefersDark ? 'dark' : 'light'));
    toggle.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

    /* avatar refresh */
    const avatars = [...root.querySelectorAll('[data-avatars] svg')];
    let cur = Math.min(avatars.length - 1, store.get('avatar', 0));
    const show = (i) => { avatars.forEach((a, j) => { a.hidden = j !== i; }); store.set('avatar', i); };
    show(cur);
    $('[data-refresh]').addEventListener('click', () => {
      let n = cur;
      while (n === cur) n = Math.floor(Math.random() * avatars.length);
      cur = n; show(cur);
    });

    /* local time in Fennel's zone */
    const t = $('[data-localtime]');
    const tick = () => {
      const d = new Date();
      let txt = pad(d.getHours()) + ':' + pad(d.getMinutes());
      try { txt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' }).format(d); } catch (e) { /* fall back to local */ }
      t.textContent = txt + ' (Lisbon)';
    };
    tick();
    let timer = setInterval(tick, 30000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, 30000); }
    });

    /* last played "ago" */
    const mins = 4 + (new Date().getMinutes() % 37);
    $('[data-ago]').textContent = '(' + mins + ' minutes ago)';

    /* webring random jumps */
    const say = $('[data-ringsay]');
    root.querySelectorAll('[data-rings] li').forEach((li) => {
      const name = li.querySelector('span').textContent;
      li.querySelector('[data-random]').addEventListener('click', (e) => {
        e.preventDefault();
        const sites = ['a lighthouse keeper in Cornwall', 'a very small bakery', 'a moth fan page', 'someone\'s tide tables', 'a tea review blog'];
        say.textContent = name + ': random hop to ' + sites[Math.floor(Math.random() * sites.length)] + '.';
      });
    });
  });
  void window.matchMedia('(prefers-reduced-motion: reduce)');
})();
