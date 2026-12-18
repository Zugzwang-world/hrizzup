(() => {
  'use strict';
  document.querySelectorAll('.ik-muffin-anchor-tabs').forEach((root) => {
    const page = root.querySelector('.ik-muffin-anchor-tabs__page');
    const tabs = [...root.querySelectorAll('.ik-muffin-anchor-tabs__tab')];
    if (!page || !tabs.length) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pairs = tabs
      .map((tab) => [tab, document.getElementById(tab.getAttribute('href').slice(1))])
      .filter((p) => p[1]);

    const mark = (tab) => {
      tabs.forEach((t) => t.removeAttribute('aria-current'));
      tab.setAttribute('aria-current', 'true');
    };

    // Jump inside the scrolling page only, so the whole window does not move.
    pairs.forEach(([tab, sec]) => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        mark(tab);
        const top = sec.offsetTop - page.offsetTop;
        page.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
      });
    });

    // Scroll-spy: the last section whose top has passed the upper third wins.
    let waiting = false;
    page.addEventListener('scroll', () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => {
        waiting = false;
        const line = page.scrollTop + page.clientHeight * 0.33;
        const atEnd = page.scrollTop + page.clientHeight >= page.scrollHeight - 4;
        let best = pairs[0];
        pairs.forEach((p) => { if (p[1].offsetTop - page.offsetTop <= line) best = p; });
        if (atEnd) best = pairs[pairs.length - 1];
        if (best && best[0].getAttribute('aria-current') !== 'true') mark(best[0]);
      });
    }, { passive: true });
  });
})();
