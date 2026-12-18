(() => {
  'use strict';
  document.querySelectorAll('.ik-lost-and-found-box-grid').forEach((root) => {
    const items = Array.from(root.querySelectorAll('.ik-lost-and-found-box-grid__item'));
    const msg = root.querySelector('.ik-lost-and-found-box-grid__msg');
    const claim = root.querySelector('.ik-lost-and-found-box-grid__claim');
    const claimedCls = 'ik-lost-and-found-box-grid__item--claimed';
    let cur = null;
    const text = (b) => {
      const gone = b.classList.contains(claimedCls);
      return b.dataset.name + ': ' + b.dataset.where + (gone ? ' (already claimed)' : '.');
    };
    items.forEach((b) => b.addEventListener('click', () => {
      cur = b;
      items.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      msg.textContent = text(b);
      claim.hidden = false;
      claim.textContent = b.classList.contains(claimedCls) ? 'Put it back' : 'Claim it';
    }));
    claim.addEventListener('click', () => {
      if (!cur) return;
      cur.classList.toggle(claimedCls);
      msg.textContent = text(cur);
      claim.textContent = cur.classList.contains(claimedCls) ? 'Put it back' : 'Claim it';
    });
  });
})();
