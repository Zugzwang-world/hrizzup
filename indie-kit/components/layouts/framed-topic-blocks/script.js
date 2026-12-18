(() => {
  'use strict';

  document.querySelectorAll('.ik-framed-topic-blocks').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-framed-topic-blocks__link')];
    const roll = root.querySelector('.ik-framed-topic-blocks__roll');
    const foot = root.querySelector('.ik-framed-topic-blocks__foot');
    let last = -1;

    // "Surprise me" lights a random room and moves keyboard focus to it.
    roll.addEventListener('click', () => {
      let n;
      do { n = Math.floor(Math.random() * links.length); } while (n === last && links.length > 1);
      last = n;
      links.forEach((l) => l.classList.remove('ik-framed-topic-blocks__link--pick'));
      links[n].classList.add('ik-framed-topic-blocks__link--pick');
      links[n].focus();
      foot.textContent = `tonight's room: ${links[n].querySelector('.ik-framed-topic-blocks__label').textContent}.`;
    });

    links.forEach((l) => l.addEventListener('blur', () => l.classList.remove('ik-framed-topic-blocks__link--pick')));
    root.addEventListener('click', (ev) => {
      if (ev.target.closest('.ik-framed-topic-blocks__link')) ev.preventDefault();
    });
  });
})();
