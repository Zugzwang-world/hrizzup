(() => {
  'use strict';
  const KEY = 'ik:start-here-signposts';
  const P = 'ik-start-here-signposts';
  const SAY = {
    intro: 'Welcome! The first door is the gentle one. Everything makes sense after it.',
    faq: 'Questions are good. The second door answers the usual ones, and some unusual ones.',
    magic: 'Straight to the tricks, then. The third door is where the cards come out.'
  };

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const doors = [...root.querySelectorAll(`.${P}__door`)];
    const radios = [...root.querySelectorAll('input[type="radio"]')];
    const say = root.querySelector(`.${P}__say`);
    const count = root.querySelector(`.${P}__count`);
    const reset = root.querySelector(`.${P}__reset`);

    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (err) { seen = []; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (err) { /* ignore */ } };

    const paintSeen = () => {
      doors.forEach((d) => d.classList.toggle(`${P}__door--seen`, seen.includes(d.dataset.door)));
      count.textContent = `${seen.length} of ${doors.length} doors opened`;
    };
    const pick = (value) => {
      doors.forEach((d) => d.classList.toggle(`${P}__door--pick`, d.dataset.door === value));
      say.textContent = SAY[value] || '';
    };

    radios.forEach((r) => r.addEventListener('change', () => { if (r.checked) pick(r.value); }));
    doors.forEach((d) => {
      d.querySelector('a').addEventListener('click', (e) => {
        e.preventDefault(); // demo links go nowhere; a real site would navigate
        if (!seen.includes(d.dataset.door)) { seen.push(d.dataset.door); save(); }
        paintSeen();
      });
    });
    reset.addEventListener('click', () => { seen = []; save(); paintSeen(); });

    const checked = radios.find((r) => r.checked);
    pick(checked ? checked.value : 'intro');
    paintSeen();
  });
})();
