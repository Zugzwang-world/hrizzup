(() => {
  'use strict';

  document.querySelectorAll('.ik-quilt-square-buttons').forEach((root) => {
    const patches = [...root.querySelectorAll('.ik-quilt-square-buttons__patch')];
    const filters = [...root.querySelectorAll('.ik-quilt-square-buttons__filter')];
    const status = root.querySelector('.ik-quilt-square-buttons__status');

    // Demo only: a real site would simply follow each link.
    patches.forEach((patch) => patch.addEventListener('click', (ev) => {
      ev.preventDefault();
      patches.forEach((p) => p.removeAttribute('aria-current'));
      patch.setAttribute('aria-current', 'page');
      const name = patch.querySelector('.ik-quilt-square-buttons__name').textContent;
      status.textContent = `Opening the ${name} page (${patch.dataset.ikSeason})...`;
    }));

    filters.forEach((btn) => btn.addEventListener('click', () => {
      const season = btn.dataset.ikSeason;
      filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      let n = 0;
      patches.forEach((p) => {
        const hit = season === 'all' || p.dataset.ikSeason === season;
        p.classList.toggle('ik-quilt-square-buttons__patch--dim', !hit);
        if (hit) n += 1;
      });
      status.textContent = season === 'all' ? 'All fifteen patches lit.' : `${n} ${season} patches lit.`;
    }));
  });
})();
