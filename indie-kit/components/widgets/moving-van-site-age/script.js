(() => {
  'use strict';
  const KEY = 'ik:moving-van-site-age';
  const ERAS = [
    { t: '2004: a one-room page at Sandbox Acres', b: 'It began as a free page with a tiled background, a rainbow divider and exactly one picture of my dog. Updated whenever my mum let me use the phone line.', m: 'Pages: 6. Banner ads: far too many.' },
    { t: '2009: tidied up at PageBlocks', b: 'I moved to a drag-and-drop site builder and tried to look professional. Lost the rainbow divider, kept the dog. Lots of grey and a tasteful drop shadow.', m: 'Pages: 14. Mood: a bit corporate, honestly.' },
    { t: '2021: a proper burrow at Pixelburrow', b: 'Back to hand-written pages. Everything I wrote is mine again, the guestbook is back, and the rainbow divider has made a full comeback.', m: 'Pages: 38. Mood: home.' }
  ];

  document.querySelectorAll('.ik-moving-van-site-age').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const born = new Date((root.dataset.ikBorn || '2004-03-09') + 'T00:00:00');
    const now = new Date();
    let y = now.getFullYear() - born.getFullYear();
    let m = now.getMonth() - born.getMonth();
    if (now.getDate() < born.getDate()) m -= 1;
    if (m < 0) { y -= 1; m += 12; }
    q('[data-ik-age]').textContent = y + ' year' + (y === 1 ? '' : 's') + ', ' + m + ' month' + (m === 1 ? '' : 's');

    let views = parseInt(root.dataset.ikViews, 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) views = saved;
      views += 1;
      localStorage.setItem(KEY, String(views));
    } catch (err) { views += 1; }
    q('[data-ik-viewsout]').textContent = String(views).padStart(6, '0');

    const card = q('[data-ik-card]');
    let timer = 0;
    const go = (i) => {
      root.querySelectorAll('[data-ik-stop]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.ikStop) === i)));
      root.style.setProperty('--ik-pos', String(i));
      if (!reduce.matches) {
        root.dataset.ikDriving = '1';
        clearTimeout(timer);
        timer = setTimeout(() => { root.dataset.ikDriving = '0'; }, 950);
      }
      card.dataset.ikEra = String(i);
      q('[data-ik-ctitle]').textContent = ERAS[i].t;
      q('[data-ik-cbody]').textContent = ERAS[i].b;
      q('[data-ik-cmeta]').textContent = ERAS[i].m;
    };
    root.querySelectorAll('[data-ik-stop]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.ikStop))));
    root.style.setProperty('--ik-pos', '0');
    go(0);
  });
})();
