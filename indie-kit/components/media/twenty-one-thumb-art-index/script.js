(() => {
  'use strict';

  document.querySelectorAll('.ik-twenty-one-thumb-art-index').forEach((root) => {
    const thumbs = [...root.querySelectorAll('.ik-twenty-one-thumb-art-index__thumb')];
    const viewer = root.querySelector('.ik-twenty-one-thumb-art-index__viewer');
    const big = root.querySelector('.ik-twenty-one-thumb-art-index__big');
    const bigTitle = root.querySelector('.ik-twenty-one-thumb-art-index__bigtitle');
    const bigMeta = root.querySelector('.ik-twenty-one-thumb-art-index__bigmeta');
    if (!viewer || !big || !thumbs.length) return;
    let at = 0;
    let opener = null;

    const show = (i) => {
      at = (i + thumbs.length) % thumbs.length;
      const t = thumbs[at];
      const art = t.querySelector('svg');
      big.textContent = '';
      if (art) big.appendChild(art.cloneNode(true));
      bigTitle.textContent = t.dataset.ikTitle || '';
      bigMeta.textContent = (t.dataset.ikMeta || '') + '  -  ' + (at + 1) + ' of ' + thumbs.length;
    };
    const open = (i, from) => {
      opener = from || thumbs[i];
      show(i);
      viewer.hidden = false;
      const close = viewer.querySelector('[data-ik-close]');
      if (close) close.focus();
    };
    const close = () => {
      viewer.hidden = true;
      if (opener) opener.focus();
    };

    thumbs.forEach((t, i) => t.addEventListener('click', () => open(i, t)));
    viewer.querySelectorAll('[data-ik-step]').forEach((b) => {
      b.addEventListener('click', () => show(at + (parseInt(b.dataset.ikStep, 10) || 1)));
    });
    viewer.querySelector('[data-ik-close]').addEventListener('click', close);
    viewer.addEventListener('click', (e) => { if (e.target === viewer) close(); });
    root.addEventListener('keydown', (e) => {
      if (viewer.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(at + 1);
      else if (e.key === 'ArrowLeft') show(at - 1);
      else if (e.key === 'Tab') {
        const f = [...viewer.querySelectorAll('button')];
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  });
})();
