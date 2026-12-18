(() => {
  'use strict';
  const B = 'ik-webring-glass-dialog';
  const KEY = 'ik:webring-glass-dialog';
  const MEMBERS = [
    ['Lantern Notes', 'lantern-notes', 'paper lanterns, night walks and small poems', 'Welcome, wanderer. This page has no cookies banner, no newsletter and exactly one very loud cat. Sign the guestbook on your way out.', 200],
    ['Fig & Thistle', 'fig-and-thistle', 'a garden diary kept in pencil', 'Today: the fig tree has opinions. Seed swaps on Saturdays, snail updates daily, gossip about the neighbours strictly off the record.', 120],
    ['Static Garden', 'static-garden', 'radio noise and ambient loops', 'Eleven hours of rain, crackle and distant trains, all recorded on a kitchen table. Best enjoyed with the lights off.', 270],
    ['Little Lobster Club', 'little-lobster-club', 'a fan page for very small crustaceans', 'Members only (there are four of us). Join for the newsletter, stay for the pinch-sized pixel art gallery.', 8],
    ['Midnight Library', 'midnight-library', 'reviews of books I read at 2 a.m.', 'Star ratings are decided by how many times I cried. Spoilers are hidden behind a click, as is proper.', 245],
    ['Soup Weather', 'soup-weather', 'recipes for when it is grey outside', 'Every recipe ends with "and then eat it on the sofa". Lentil section is under construction, forever.', 28],
    ['Pocket Orchard', 'pocket-orchard', 'tiny trees and tinier jam jars', 'Balcony farming for people with no balcony. Includes a quince chart that is mostly vibes.', 90],
    ['Tin Can Telephone', 'tin-can-telephone', 'a pen-pal board for people who miss letters', 'Write a note, pin it up, get one back eventually. Please do not write about the weather, we have a page for that.', 175],
    ['Orbit Cafe', 'orbit-cafe', 'a space-themed hangout with a very slow chat', 'Open 24 hours, staffed by one sleepy robot. The coffee is imaginary and the biscuits are not.', 310]
  ];

  document.querySelectorAll('.' + B).forEach((root) => {
    const q = (n) => root.querySelector('.' + B + '__' + n);
    const dialog = q('dialog');
    const title = q('titlebar');
    const closeBtn = q('close');
    const task = q('task');
    const status = q('status');
    const ring = root.dataset.ikRing || 'The Pond Ring';
    const total = MEMBERS.length;
    let idx = 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (saved >= 0 && saved < total) idx = saved;
    } catch (err) { /* ignore */ }

    const show = () => {
      const m = MEMBERS[idx];
      q('site').textContent = m[0];
      q('slug').textContent = m[1];
      q('tag').textContent = m[2];
      q('blurb').textContent = m[3];
      q('now').textContent = m[0];
      q('n').textContent = String(idx + 1);
      q('pos').textContent = (idx + 1) + ' of ' + total;
      q('page').style.setProperty('--ik-hue', String(m[4]));
      root.style.setProperty('--ik-hue', String(m[4]));
      if (status) status.textContent = 'Now visiting ' + m[0] + ', site ' + (idx + 1) + ' of ' + total + ' in ' + ring + '.';
      try { localStorage.setItem(KEY, String(idx)); } catch (err) { /* ignore */ }
    };
    const move = (kind) => {
      if (kind === 'next') idx = (idx + 1) % total;
      else if (kind === 'prev') idx = (idx - 1 + total) % total;
      else {
        let n = idx;
        while (n === idx) n = Math.floor(Math.random() * total);
        idx = n;
      }
      show();
    };
    root.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => move(b.dataset.act)));
    const help = q('help');
    if (help) help.querySelector('a').addEventListener('click', (e) => e.preventDefault());

    const setOpen = (open) => {
      dialog.hidden = !open;
      task.setAttribute('aria-pressed', String(open));
      if (open) dialog.focus();
      else task.focus();
    };
    closeBtn.addEventListener('click', () => setOpen(false));
    task.addEventListener('click', () => setOpen(dialog.hidden));
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
      else if (e.key === 'ArrowRight' && e.target === dialog) move('next');
      else if (e.key === 'ArrowLeft' && e.target === dialog) move('prev');
    });

    // Drag by the title bar
    let drag = null;
    let dx = 0;
    let dy = 0;
    title.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      drag = { x: e.clientX - dx, y: e.clientY - dy };
      title.setPointerCapture(e.pointerId);
    });
    title.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const rr = root.getBoundingClientRect();
      const dr = dialog.getBoundingClientRect();
      const nx = e.clientX - drag.x;
      const ny = e.clientY - drag.y;
      // keep the dialog inside the desktop
      const minX = dx - (dr.left - rr.left);
      const maxX = dx + (rr.right - dr.right);
      const minY = dy - (dr.top - rr.top);
      const maxY = dy + (rr.bottom - dr.bottom);
      dx = Math.min(Math.max(nx, minX), maxX);
      dy = Math.min(Math.max(ny, minY), maxY);
      dialog.style.setProperty('--ik-dx', dx + 'px');
      dialog.style.setProperty('--ik-dy', dy + 'px');
    });
    const end = () => { drag = null; };
    title.addEventListener('pointerup', end);
    title.addEventListener('pointercancel', end);

    show();
  });
})();
