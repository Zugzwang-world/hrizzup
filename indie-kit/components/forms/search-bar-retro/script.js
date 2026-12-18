(() => {
  'use strict';

  // A tiny made-up index so the demo works with no network at all.
  const PAGES = [
    ['Gertrude\'s Snail Appreciation Society', 'snails.example/club', 'Monthly slow-race results and shell care tips.'],
    ['How to make a webring in one afternoon', 'ringhouse.example/howto', 'Step by step, with only a little crying.'],
    ['My 1999 media player skin collection', 'skins.example/1999', 'Forty-two skins, three of them actually usable.'],
    ['Midi jukebox of a retired church organist', 'organ.example/midi', 'Eleven hymns and, inexplicably, a polka.'],
    ['Snail race results, spring league', 'snails.example/races', 'Sir Slimesalot wins by a whisker. Snails have no whiskers.'],
    ['Dial-up sounds, explained by a toaster', 'toaster.example/dialup', 'Why the modem screams and what it means.'],
    ['Guestbook of the Lonely Lighthouse', 'lighthouse.example/guests', 'Sign here. The keeper reads every one.'],
    ['Pixel cats: a field guide', 'catpix.example/guide', 'Sixty cats, sixteen pixels each.'],
    ['Learn HTML tables the hard way', 'tables.example/learn', 'Nested seven deep, just like grandma used to.'],
    ['Midi cover of the Fishsticks Theme', 'midi.example/fishsticks', 'Plays on page load. You were warned.'],
  ];
  const IDEAS = ['snail club', 'snail race results', 'webring howto', 'player skins', 'dial-up sound', 'lighthouse guestbook', 'pixel cats', 'html tables', 'midi songs'];

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  document.querySelectorAll('.ik-search-bar-retro').forEach((root, inst) => {
    const form = root.querySelector('.ik-search-bar-retro__form');
    const input = root.querySelector('.ik-search-bar-retro__input');
    const list = root.querySelector('.ik-search-bar-retro__suggest');
    const results = root.querySelector('.ik-search-bar-retro__results');
    const lucky = root.querySelector('.ik-search-bar-retro__lucky');
    if (!form || !input || !list || !results) return;
    const max = parseInt(root.dataset.ikResults, 10) || 5;
    let items = [];
    let sel = -1;

    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); sel = -1; input.removeAttribute('aria-activedescendant'); };
    const mark = () => items.forEach((li, i) => li.setAttribute('aria-selected', String(i === sel)));

    function suggest() {
      const q = input.value.trim().toLowerCase();
      if (!q) { close(); return; }
      const hits = IDEAS.filter((s) => s.includes(q)).slice(0, 5);
      if (!hits.length) { close(); return; }
      list.innerHTML = '';
      hits.forEach((s, i) => {
        const li = document.createElement('li');
        li.role = 'option';
        li.id = `ik-sbr-opt-${inst}-${i}`;
        const at = s.indexOf(q);
        li.innerHTML = `${esc(s.slice(0, at))}<b>${esc(s.slice(at, at + q.length))}</b>${esc(s.slice(at + q.length))}`;
        li.dataset.text = s;
        list.appendChild(li);
      });
      items = [...list.children];
      sel = -1;
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    function search(q) {
      const scope = (form.querySelector('input[type="radio"]:checked') || {}).value || 'the web';
      const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w));
      const hits = PAGES.filter(([t, , d]) => words.some((w) => (t + ' ' + d).toLowerCase().includes(w))).slice(0, max);
      results.innerHTML = '';
      const count = document.createElement('p');
      count.className = 'ik-search-bar-retro__count';
      count.textContent = hits.length ? `Fetched ${hits.length} result${hits.length > 1 ? 's' : ''} in ${scope} for "${q}" (0.4 seconds, mostly panting)` : `Nothing found in ${scope} for "${q}". The dog brought back a sock instead.`;
      results.appendChild(count);
      hits.forEach(([title, url, desc]) => {
        const p = document.createElement('p');
        p.className = 'ik-search-bar-retro__hit';
        p.innerHTML = `<a href="#">${esc(title)}</a><span>${esc(desc)}</span><i>${esc(url)}</i>`;
        results.appendChild(p);
      });
    }

    input.addEventListener('input', suggest);
    input.addEventListener('keydown', (e) => {
      if (list.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length + 1) % (items.length + 1);
        if (sel === items.length) sel = -1;
        mark();
        if (sel >= 0) input.setAttribute('aria-activedescendant', items[sel].id); else input.removeAttribute('aria-activedescendant');
      } else if (e.key === 'Enter' && sel >= 0) {
        input.value = items[sel].dataset.text;
        close();
      } else if (e.key === 'Escape') {
        close();
      }
    });
    list.addEventListener('mousedown', (e) => {
      const li = e.target.closest('li');
      if (!li) return;
      e.preventDefault();
      input.value = li.dataset.text;
      close();
      search(input.value);
    });
    input.addEventListener('blur', close);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      close();
      const q = input.value.trim();
      if (q) search(q);
    });
    root.querySelectorAll('.ik-search-bar-retro__topic').forEach((t) => {
      t.addEventListener('click', () => { input.value = t.textContent.trim(); close(); search(input.value); });
    });
    if (lucky) {
      lucky.addEventListener('click', () => {
        const pick = IDEAS[Math.floor(Math.random() * IDEAS.length)];
        input.value = pick;
        close();
        search(pick);
      });
    }
  });
})();
