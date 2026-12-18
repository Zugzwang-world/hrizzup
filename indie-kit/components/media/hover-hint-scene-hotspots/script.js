(() => {
  'use strict';

  document.querySelectorAll('.ik-hover-hint-scene-hotspots').forEach((root) => {
    const spots = [...root.querySelectorAll('.ik-hover-hint-scene-hotspots__spot')];
    const words = [...root.querySelectorAll('.ik-hover-hint-scene-hotspots__word')];
    const title = root.querySelector('.ik-hover-hint-scene-hotspots__cardtitle');
    const text = root.querySelector('.ik-hover-hint-scene-hotspots__cardtext');
    if (!title || !text) return;

    const info = {};
    spots.forEach((s) => { info[s.dataset.ikId] = { title: s.dataset.ikTitle, text: s.dataset.ikText }; });
    const idle = { title: title.textContent, text: text.textContent };
    const seenEl = root.querySelector('.ik-hover-hint-scene-hotspots__seen');
    const totalEl = root.querySelector('.ik-hover-hint-scene-hotspots__total');
    const seen = new Set();
    if (totalEl) totalEl.textContent = String(Object.keys(info).length);
    let pinned = '';

    const light = (id) => {
      [...spots, ...words].forEach((el) => el.classList.toggle('is-on', !!id && el.dataset.ikId === id));
    };
    const show = (id) => {
      const d = id && info[id] ? info[id] : idle;
      title.textContent = d.title;
      text.textContent = d.text;
      light(id);
      if (id && info[id] && !seen.has(id)) { seen.add(id); if (seenEl) seenEl.textContent = String(seen.size); }
    };

    [...spots, ...words].forEach((el) => {
      const id = el.dataset.ikId;
      el.addEventListener('mouseenter', () => show(id));
      el.addEventListener('focus', () => show(id));
      el.addEventListener('mouseleave', () => show(pinned));
      el.addEventListener('blur', () => show(pinned));
      el.addEventListener('click', () => { pinned = pinned === id ? '' : id; show(pinned || id); });
      el.addEventListener('keydown', (e) => {
        if (el.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); }
        if (e.key === 'Escape') { pinned = ''; show(''); }
      });
    });
  });
})();
