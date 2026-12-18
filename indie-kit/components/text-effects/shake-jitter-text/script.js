(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rnd = () => (Math.random() * 2 - 1).toFixed(2);

  // Split a text element into words and letters, each with its own random shiver.
  const split = (el) => {
    if (el.dataset.ikSplit) return;
    el.dataset.ikSplit = '1';
    const text = el.textContent.trim();
    el.textContent = '';

    const spoken = document.createElement('span');
    spoken.className = 'ik-shake-jitter-text__sr';
    spoken.textContent = text;
    el.appendChild(spoken);

    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    text.split(/(\s+)/).forEach((chunk) => {
      if (!chunk) return;
      if (/^\s+$/.test(chunk)) {
        visual.appendChild(document.createTextNode(' '));
        return;
      }
      const word = document.createElement('span');
      word.className = 'ik-shake-jitter-text__word';
      [...chunk].forEach((ch) => {
        const letter = document.createElement('span');
        letter.className = 'ik-shake-jitter-text__letter';
        letter.textContent = ch;
        letter.style.setProperty('--ik-a', rnd());
        letter.style.setProperty('--ik-b', rnd());
        letter.style.setProperty('--ik-c', rnd());
        letter.style.setProperty('--ik-d', rnd());
        letter.style.setProperty('--ik-delay', '-' + (Math.random() * 0.6).toFixed(2) + 's');
        word.appendChild(letter);
      });
      visual.appendChild(word);
    });
    el.appendChild(visual);
  };

  document.querySelectorAll('.ik-shake-jitter-text').forEach((root) => {
    root.querySelectorAll('.ik-shake-jitter-text__text').forEach(split);

    const slider = root.querySelector('.ik-shake-jitter-text__nerves');
    const button = root.querySelector('.ik-shake-jitter-text__breath');

    if (slider) {
      slider.addEventListener('input', () => {
        root.style.setProperty('--ik-nerves', slider.value);
      });
    }
    if (button) {
      const setCalm = (calm) => {
        root.classList.toggle('ik-shake-jitter-text--calm', calm);
        button.setAttribute('aria-pressed', String(calm));
        button.textContent = calm ? 'back to panicking' : 'take a deep breath';
      };
      button.addEventListener('click', () => {
        setCalm(!root.classList.contains('ik-shake-jitter-text--calm'));
      });
      if (reduce.matches) setCalm(true);
    }
  });
})();
