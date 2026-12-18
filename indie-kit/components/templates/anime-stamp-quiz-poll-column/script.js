(() => {
  'use strict';
  document.querySelectorAll('.ik-anime-stamp-quiz-poll-column').forEach((root) => {
    const P = '.ik-anime-stamp-quiz-poll-column__';

    // quiz
    const quiz = root.querySelector(P + 'quiz form');
    const result = root.querySelector(P + 'result');
    const names = { a: 'Pip the baker: warm, patient, always snacking.', b: 'Captain Rue: brave, loud and a bit lost.', c: 'Bolt the robot: curious and very tidy.' };
    quiz.addEventListener('submit', (e) => {
      e.preventDefault();
      const picks = Array.from(quiz.querySelectorAll('input:checked')).map((i) => i.value);
      if (picks.length < 2) { result.textContent = 'Answer both questions first!'; return; }
      const win = picks[0] === picks[1] ? picks[0] : picks[1];
      result.textContent = 'You are ' + names[win];
    });

    // poll
    const poll = root.querySelector(P + 'poll form');
    const bars = root.querySelector(P + 'bars');
    const labels = ['spring', 'summer', 'autumn', 'winter'];
    const key = 'ik:anime-stamp-quiz-poll-column:poll';
    let votes = [12, 9, 17, 6];
    try { const s = JSON.parse(localStorage.getItem(key) || 'null'); if (Array.isArray(s) && s.length === 4) votes = s; } catch (e) { /* ignore */ }
    const draw = () => {
      const total = votes.reduce((a, b) => a + b, 0);
      bars.textContent = '';
      votes.forEach((v, i) => {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = labels[i];
        const wrap = document.createElement('span');
        const em = document.createElement('em');
        em.style.setProperty('--w', Math.round((v / total) * 100) + '%');
        wrap.appendChild(em);
        const n = document.createElement('small');
        n.textContent = v;
        li.append(b, wrap, n);
        bars.appendChild(li);
      });
    };
    poll.addEventListener('submit', (e) => {
      e.preventDefault();
      const c = poll.querySelector('input:checked');
      if (!c) return;
      votes[Number(c.value)] += 1;
      try { localStorage.setItem(key, JSON.stringify(votes)); } catch (er) { /* ignore */ }
      draw();
    });
    draw();

    // parrot facts
    const facts = [
      'Parrots can learn to say whole phrases, so mind what you tell yours.',
      'Many parrots live for decades and can outlast their first owners.',
      'A parrot puts its feet to work like hands to hold snacks.',
      'Some parrots sleep with their heads tucked into their back feathers.'
    ];
    const fact = root.querySelector(P + 'fact');
    let k = 0;
    root.querySelector(P + 'parrot button').addEventListener('click', () => { k = (k + 1) % facts.length; fact.textContent = facts[k]; });
  });
})();
