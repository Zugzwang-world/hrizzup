(() => {
  'use strict';
  const ANSWERS = [
    ['Yes, obviously', 'The orb nods with great confidence.'],
    ['The stars lean yes', 'Even the candle flame agrees.'],
    ['Count on it', 'Put it in writing, in glitter pen.'],
    ['Looks good', 'The tea leaves are doing a thumbs up.'],
    ['Absolutely', 'Do not even look back.'],
    ['Probably', 'The orb has seen worse odds.'],
    ['Try again after tea', 'The orb is on a snack break.'],
    ['Foggy in here, try again', 'Fog inside the orb. Rude.'],
    ['Not telling yet', 'The orb is not allowed to comment.'],
    ['Ask it more nicely', 'The orb likes a clearer question.'],
    ['Sworn to secrecy', 'Some answers wear a sad hat.'],
    ['I would not bet the biscuits', 'The orb winces politely.'],
    ['The orb says no', 'Firm, but fair.'],
    ['Doubtful, frankly', 'The orb has a feeling.'],
    ['Forecast: drizzle', 'Maybe take an umbrella anyway.']
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DELAY = 900;

  document.querySelectorAll('.ik-magic-8-ball').forEach((root) => {
    const form = root.querySelector('.ik-magic-8-ball__form');
    const input = root.querySelector('.ik-magic-8-ball__input');
    const ball = root.querySelector('.ik-magic-8-ball__ball');
    const answer = root.querySelector('.ik-magic-8-ball__answer');
    const result = root.querySelector('.ik-magic-8-ball__result');
    if (!ball || !answer) return;
    let busy = false;
    let last = -1;

    const ask = () => {
      if (busy) return;
      busy = true;
      const q = input ? input.value.trim() : '';
      root.classList.remove('ik-magic-8-ball--answered');
      root.classList.add('ik-magic-8-ball--shaking');
      if (result) result.textContent = 'Shaking the orb...';
      setTimeout(() => {
        let i;
        do { i = Math.floor(Math.random() * ANSWERS.length); } while (i === last);
        last = i;
        const [text, aside] = ANSWERS[i];
        answer.textContent = text;
        root.classList.remove('ik-magic-8-ball--shaking');
        root.classList.add('ik-magic-8-ball--answered');
        if (result) result.textContent = `${q ? `"${q}" - ` : ''}${text}. ${aside}`;
        busy = false;
      }, reduce.matches ? 50 : DELAY);
    };
    if (form) form.addEventListener('submit', (e) => { e.preventDefault(); ask(); });
    ball.addEventListener('click', ask);
  });
})();
