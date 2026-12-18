(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-webmaster-says-box').forEach((root) => {
    const tips = [...root.querySelectorAll('.ik-webmaster-says-box__tips li')].map((li) => li.textContent.trim());
    const speech = root.querySelector('.ik-webmaster-says-box__speech');
    const count = root.querySelector('.ik-webmaster-says-box__count');
    const button = root.querySelector('[data-action="next"]');
    const speed = Math.max(8, parseInt(root.dataset.ikSpeed, 10) || 22);
    if (!tips.length) return;
    let index = 0;
    let timer = 0;

    const say = (text) => {
      window.clearTimeout(timer);
      count.textContent = `tip ${index + 1} of ${tips.length}`;
      if (reduce.matches) {
        speech.textContent = text;
        return;
      }
      root.classList.add('ik-webmaster-says-box--talking');
      let n = 0;
      const tick = () => {
        n += 1;
        speech.textContent = text.slice(0, n);
        if (n < text.length) timer = window.setTimeout(tick, speed);
        else root.classList.remove('ik-webmaster-says-box--talking');
      };
      tick();
    };

    button.addEventListener('click', () => {
      index = (index + 1) % tips.length;
      say(tips[index]);
    });
    // Speak the first tip once on load, then wait for the visitor.
    say(tips[0]);
  });
})();
