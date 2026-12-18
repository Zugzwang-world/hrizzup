(() => {
  'use strict';

  document.querySelectorAll('.ik-tag-cloud-nav').forEach((root) => {
    const tags = [...root.querySelectorAll('.ik-tag-cloud-nav__tag')];
    const posts = [...root.querySelectorAll('.ik-tag-cloud-nav__post')];
    const status = root.querySelector('.ik-tag-cloud-nav__status');
    const clear = root.querySelector('.ik-tag-cloud-nav__clear');
    if (!tags.length) return;

    // weights -> sizes (0..1), and a count of how many posts use each tag
    const weights = tags.map((t) => parseFloat(t.dataset.ikWeight) || 1);
    const lo = Math.min(...weights);
    const hi = Math.max(...weights);
    tags.forEach((t, i) => {
      const w = hi === lo ? 0.5 : (weights[i] - lo) / (hi - lo);
      t.style.setProperty('--ik-w', w.toFixed(3));
      const name = t.textContent.trim();
      const n = posts.filter((p) => (p.dataset.ikTags || '').split(/\s+/).includes(name)).length;
      t.title = n + (n === 1 ? ' entry' : ' entries');
    });

    let active = '';
    const apply = () => {
      let shown = 0;
      posts.forEach((p) => {
        const has = !active || (p.dataset.ikTags || '').split(/\s+/).includes(active);
        p.hidden = !has;
        if (has) shown += 1;
      });
      tags.forEach((t) => t.setAttribute('aria-pressed', String(t.textContent.trim() === active)));
      if (status) {
        status.textContent = active
          ? 'Showing ' + shown + (shown === 1 ? ' entry' : ' entries') + ' tagged "' + active + '".'
          : 'Showing all ' + posts.length + ' entries.';
      }
      if (clear) clear.hidden = !active;
    };

    tags.forEach((t) => {
      t.addEventListener('click', () => {
        const name = t.textContent.trim();
        active = active === name ? '' : name;
        apply();
      });
    });
    if (clear) {
      clear.addEventListener('click', () => {
        active = '';
        apply();
        tags[0].focus();
      });
    }
    posts.forEach((p) => {
      const a = p.querySelector('a');
      if (a) a.addEventListener('click', (e) => e.preventDefault());
    });
    apply();
  });
})();
