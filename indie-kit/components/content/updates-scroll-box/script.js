(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-updates-scroll-box').forEach((root) => {
    const list = root.querySelector('.ik-updates-scroll-box__list');
    const toggle = root.querySelector('.ik-updates-scroll-box__toggle');
    if (!list) return;

    // Without motion the box is just a normal scrollable list.
    if (reduce) {
      if (toggle) toggle.hidden = true;
      return;
    }

    const speed = parseFloat(root.dataset.ikSpeed);
    if (speed > 0) root.style.setProperty('--ik-speed', `${speed}s`);

    // A second copy makes the loop seamless. Hidden from readers and from Tab.
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
    [...copy.children].forEach((li) => list.appendChild(li));
    root.classList.add('ik-updates-scroll-box--auto');

    // Only the first half is for screen readers.
    const half = list.children.length / 2;
    [...list.children].forEach((li, i) => { if (i >= half) li.setAttribute('aria-hidden', 'true'); });

    if (toggle) {
      toggle.addEventListener('click', () => {
        const paused = root.classList.toggle('ik-updates-scroll-box--paused');
        toggle.setAttribute('aria-pressed', String(paused));
        toggle.textContent = paused ? 'play' : 'pause';
      });
    }

    // Stop the loop while the tab is hidden.
    document.addEventListener('visibilitychange', () => {
      list.style.animationPlayState = document.hidden ? 'paused' : '';
    });
  });
})();
