(() => {
  'use strict';
  const P = '.ik-bracketed-page-numbers';
  const CAPTIONS = [
    'Page 1. Biscuit, mid-sneeze. He was very proud of it.',
    'Page 2. A dachshund who has seen the vacuum cleaner and made peace with God.',
    'Page 3. Mrs. Pelham\'s terrier, guarding a single sock with total commitment.',
    'Page 4. Two puppies sharing one stick, which is a lie, nobody is sharing.',
    'Page 5. Old Ruffles asleep in a sunbeam. Do not disturb.',
    'Page 6. The last one: a dog-shaped cloud I saw from the bus.'
  ];

  document.querySelectorAll(P).forEach((root) => {
    const nums = [...root.querySelectorAll(P + '__num')];
    const steps = [...root.querySelectorAll(P + '__step')];
    const plate = root.querySelector(P + '__plate');
    const caption = root.querySelector(P + '__caption');
    const back = root.querySelector(P + '__button');
    if (!nums.length) return;
    const last = nums.length;
    let page = Math.min(last, Math.max(1, parseInt(root.dataset.ikPage, 10) || 1));

    function show(n) {
      page = n;
      nums.forEach((a) => {
        if (Number(a.dataset.ikN) === page) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      steps.forEach((b) => {
        const to = page + Number(b.dataset.ikStep);
        b.disabled = to < 1 || to > last;
      });
      if (plate) {
        plate.style.setProperty('--ik-hue', ((page - 1) * 55) + 'deg');
        plate.dataset.ikPose = String(((page - 1) % 6) + 1);
        plate.style.animation = 'none';
        void plate.offsetWidth;
        plate.style.animation = '';
      }
      if (caption) caption.textContent = CAPTIONS[(page - 1) % CAPTIONS.length];
    }

    nums.forEach((a) => a.addEventListener('click', (event) => {
      event.preventDefault();
      show(Number(a.dataset.ikN));
    }));
    steps.forEach((b) => b.addEventListener('click', () => {
      const to = page + Number(b.dataset.ikStep);
      if (to >= 1 && to <= last) show(to);
    }));
    if (back) back.addEventListener('click', (event) => { event.preventDefault(); show(1); });
    show(page);
  });
})();
