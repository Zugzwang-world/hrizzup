(() => {
  'use strict';
  const P = 'ik-cosy-graphics-diary-button-home';
  const KEY = 'ik:cosy-graphics-diary-button-home';
  const SITES = ['Pocket Parlour', 'Biscuit Tin Dreams', 'Lantern Moth', 'Mossy Mugs', 'Cardigan Club', 'Tiny Orchard', 'Quilted Moon'];

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (s) => root.querySelector(s);
    const qa = (s) => [...root.querySelectorAll(s)];

    // Button scroller pause.
    const shelf = q('.' + P + '__buttons');
    const pause = q('[data-pause]');
    pause.addEventListener('click', () => {
      const on = shelf.toggleAttribute('data-paused');
      pause.setAttribute('aria-pressed', String(on));
      pause.textContent = on ? 'Play' : 'Pause';
    });

    // Webring: previous, next, random.
    let ring = 3;
    const ringSite = q('[data-ringsite]');
    const showRing = () => {
      ringSite.textContent = '';
      const b = document.createElement('b');
      b.textContent = SITES[ring];
      const small = document.createElement('small');
      small.textContent = 'site ' + (ring + 1) + ' of ' + SITES.length;
      ringSite.append(b, document.createElement('br'), small);
    };
    qa('[data-ring]').forEach((btn) => btn.addEventListener('click', () => {
      const d = Number(btn.dataset.ring);
      if (d === 0) {
        let n = ring;
        while (n === ring) n = Math.floor(Math.random() * SITES.length);
        ring = n;
      } else {
        ring = (ring + d + SITES.length) % SITES.length;
      }
      showRing();
    }));

    // Diary pages and per-entry comments (kept in memory and, if allowed, localStorage).
    const entries = qa('[data-entry]');
    const pages = qa('[data-page]');
    const clist = q('[data-clist]');
    const ccount = q('[data-ccount]');
    const form = q('[data-cform]');
    let current = 0;
    let comments = [
      [{ n: 'Moss', t: 'bad art 2026 is going to be a great year' }, { n: 'Pim', t: 'the buttons are SO neat' }],
      [{ n: 'Wren', t: 'an orange loaf?? recipe please' }],
      [{ n: 'Ash', t: 'welcome to the ring!!' }]
    ];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved) && saved.length === entries.length) comments = saved;
    } catch (err) { /* keep defaults */ }

    const renderComments = () => {
      clist.textContent = '';
      comments[current].forEach((c) => {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = c.n + ': ';
        li.append(b, document.createTextNode(c.t));
        clist.appendChild(li);
      });
      ccount.textContent = '(' + comments[current].length + ')';
    };
    const goto = (i) => {
      current = i;
      entries.forEach((e, n) => { e.hidden = n !== i; });
      pages.forEach((p, n) => {
        p.textContent = n === i ? '[' + (n + 1) + ']' : String(n + 1);
        if (n === i) p.setAttribute('aria-current', 'page'); else p.removeAttribute('aria-current');
      });
      renderComments();
    };
    pages.forEach((p, i) => p.addEventListener('click', () => goto(i)));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const [nameEl, textEl] = form.querySelectorAll('input');
      const n = nameEl.value.trim() || 'anon';
      const t = textEl.value.trim();
      if (!t) { textEl.focus(); return; }
      comments[current].push({ n, t });
      try { localStorage.setItem(KEY, JSON.stringify(comments)); } catch (err) { /* shown anyway */ }
      form.reset();
      renderComments();
    });

    // Sticker sheet.
    const stickers = qa('[data-stk]');
    const count = q('[data-stickcount]');
    const tally = () => { count.textContent = stickers.filter((s) => s.getAttribute('aria-pressed') === 'true').length + ' of ' + stickers.length + ' collected.'; };
    stickers.forEach((s) => s.addEventListener('click', () => { s.setAttribute('aria-pressed', String(s.getAttribute('aria-pressed') !== 'true')); tally(); }));
    q('[data-stickreset]').addEventListener('click', () => { stickers.forEach((s) => s.setAttribute('aria-pressed', 'false')); tally(); });

    goto(0);
    showRing();
    tally();
  });
})();
