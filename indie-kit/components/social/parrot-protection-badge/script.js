(() => {
  'use strict';
  const FACTS = [
    'This parrot has memorised the phrase "who goes there" and will say it at every visitor, including you.',
    'Parrots can live for sixty years, so this guard will outlast your current layout, the next three, and the fridge.',
    'Fact: no site protected by a parrot has ever been stolen. Statistics are small but proud.',
    'The parrot accepts payment in sunflower seeds. Anything else is a bribe and will be reported loudly.'
  ];
  document.querySelectorAll('.ik-parrot-protection-badge').forEach((root) => {
    const text = root.querySelector('.ik-parrot-protection-badge__text');
    const n = root.querySelector('.ik-parrot-protection-badge__n');
    let i = 0;
    root.querySelector('.ik-parrot-protection-badge__next').addEventListener('click', () => {
      i = (i + 1) % FACTS.length;
      text.textContent = FACTS[i];
      n.textContent = (i + 1) + ' of ' + FACTS.length;
    });
    root.querySelector('.ik-parrot-protection-badge__link').addEventListener('click', (e) => e.preventDefault());
  });
})();
