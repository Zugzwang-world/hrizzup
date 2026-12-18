(() => {
  'use strict';

  const SLUG = 'pixel-figurine-adopt-shelf';
  const ROOT = '.ik-' + SLUG;
  const KEY = 'ik:' + SLUG + ':chosen';

  // Pixel parts, 10 columns each. Letters map to colour tokens; '.' is empty.
  const HATS = {
    mitre: ['....gg....', '...gwwg...', '..gwwwwg..'],
    antennae: ['.k......k.', '..k....k..', '..kkkkkk..'],
    pointy: ['....nn....', '...nnnn...', '.nnnnnnnn.'],
    halo: ['.gggggggg.', 'g........g', '..kkkkkk..'],
    crown: ['..g.gg.g..', '..gggggg..', '..gwggwg..'],
    buns: ['.gg....gg.', '.gggggggg.', '..gggggg..']
  };
  const FACE = ['..pppppp..', '..pkppkp..', '..pppwpp..'];
  const BODIES = {
    robe: ['...pwwp...', '..wwggww..', '.wwwggwww.', '.wwwggwww.', '..wwwwww..', '..kk..kk..'],
    wings: ['gg.pwwp.gg', 'gggwwwwggg', '.ggwwwwgg.', '..gwwwwg..', '...wwww...', '...k..k...'],
    dress: ['...pmmp...', '..mmmmmm..', '.mmmmmmmm.', 'mmmmmmmmmm', '..p....p..', '..k....k..'],
    cloak: ['...pnnp...', '..nnnnnn..', '.nnnggnnn.', '.nnnggnnn.', '..nnnnnn..', '..kk..kk..']
  };
  const TOKENS = { k: '--ik-ink', p: '--ik-paper', w: '--ik-wine', g: '--ik-gold', m: '--ik-moss', n: '--ik-cloak' };

  const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const load = () => {
    try { return window.localStorage.getItem(KEY) || ''; } catch (err) { return ''; }
  };
  const save = (value) => {
    try { window.localStorage.setItem(KEY, value); } catch (err) { /* storage blocked: keep going */ }
  };

  document.querySelectorAll(ROOT).forEach((root) => {
    const styles = window.getComputedStyle(root);
    const colours = {};
    Object.keys(TOKENS).forEach((letter) => {
      colours[letter] = styles.getPropertyValue(TOKENS[letter]).trim();
    });

    const cards = Array.from(root.querySelectorAll(ROOT + '__card'));
    const chosenLine = root.querySelector(ROOT + '__chosen');
    const field = root.querySelector(ROOT + '__code');
    const copy = root.querySelector(ROOT + '__copy');
    const site = root.getAttribute('data-ik-site') || 'my site';
    const path = root.getAttribute('data-ik-path') || '/adopts/';

    cards.forEach((card) => {
      const canvas = card.querySelector(ROOT + '__art');
      const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
      if (!ctx) return;
      const rows = (HATS[card.getAttribute('data-ik-hat')] || HATS.halo)
        .concat(FACE, BODIES[card.getAttribute('data-ik-body')] || BODIES.robe);
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x += 1) {
          const colour = colours[row[x]];
          if (!colour) continue;
          ctx.fillStyle = colour;
          ctx.fillRect(x, y, 1, 1);
        }
      });
    });

    const choose = (card, remember) => {
      cards.forEach((other) => {
        const on = other === card;
        other.classList.toggle('ik-' + SLUG + '__card--chosen', on);
        const btn = other.querySelector(ROOT + '__adopt');
        if (btn) {
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
          btn.textContent = on ? 'Adopted \u2713' : 'Adopt me';
        }
      });
      if (!card) return;
      const name = card.querySelector(ROOT + '__name').textContent.trim();
      const file = slugify(name);
      field.value = '<img src="' + path + file + '.png" alt="' + name + ', adopted from ' + site + '" width="40" height="48">';
      chosenLine.textContent = name + ' is coming home with you. Copy the code below.';
      copy.disabled = false;
      if (remember) save(file);
    };

    cards.forEach((card) => {
      const btn = card.querySelector(ROOT + '__adopt');
      if (btn) btn.addEventListener('click', () => choose(card, true));
    });

    const saved = load();
    if (saved) {
      const match = cards.find((card) => slugify(card.querySelector(ROOT + '__name').textContent) === saved);
      if (match) choose(match, false);
    }

    copy.addEventListener('click', () => {
      const done = () => { copy.textContent = 'Copied!'; window.setTimeout(() => { copy.textContent = 'Copy the code'; }, 2500); };
      const fallback = () => {
        field.focus();
        field.select();
        try { if (document.execCommand('copy')) done(); } catch (err) { /* text stays selected for manual copy */ }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(field.value).then(done, fallback);
      } else {
        fallback();
      }
    });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('ik-' + SLUG + '--still');
    }
  });
})();
