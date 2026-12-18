(() => {
  'use strict';

  const VERDICTS = [
    'Tick a few boxes to see how well we\'d get on.',
    'One thing in common. A fine place to start a letter.',
    'Two in common! That is a whole paragraph already.',
    'Three! We could fill a postcard and a half.',
    'Four! Reserve the good stationery.',
    'Five out of five. We were clearly separated at birth.',
  ];

  document.querySelectorAll('.ik-pen-pal-ad').forEach((root) => {
    const P = 'ik-pen-pal-ad__';
    const theirs = (root.dataset.ikTheirs || '').split(',').map((s) => s.trim()).filter(Boolean);
    const boxes = [...root.querySelectorAll('.' + P + 'chip input')];
    const cells = [...root.querySelectorAll('.' + P + 'meter span')];
    const verdict = root.querySelector('.' + P + 'verdict');
    const openBtn = root.querySelector('.' + P + 'btn');
    const form = root.querySelector('.' + P + 'form');
    const status = root.querySelector('.' + P + 'status');
    if (!verdict || !openBtn || !form) return;

    const update = () => {
      const ticked = boxes.filter((b) => b.checked).map((b) => b.value);
      const shared = ticked.filter((v) => theirs.indexOf(v) > -1).length;
      cells.forEach((c, i) => {
        const was = c.classList.contains(P + 'lit');
        const on = i < shared;
        c.classList.toggle(P + 'lit', on);
        if (on && !was) { c.style.animationName = ''; }
      });
      let text = VERDICTS[Math.min(shared, VERDICTS.length - 1)];
      if (ticked.length > 0 && shared === 0) text = 'Nothing in common yet, which makes for a very interesting first letter.';
      verdict.textContent = text;
    };
    boxes.forEach((b) => b.addEventListener('change', update));
    update();

    openBtn.addEventListener('click', () => {
      const show = form.hidden;
      form.hidden = !show;
      openBtn.setAttribute('aria-expanded', String(show));
      if (show) form.querySelector('input').focus();
    });
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (form.hidden) return;
      const empty = [...form.querySelectorAll('input[required]')].find((f) => !f.value.trim());
      if (empty) {
        status.textContent = empty.name === 'who'
          ? 'Juniper needs a name to write back to. A nickname is fine.'
          : 'Every letter needs a first line. Even just "Dear Juniper," will do.';
        empty.focus();
        return;
      }
      const who = String(new FormData(form).get('who') || '').trim();
      form.reset();
      form.hidden = true;
      openBtn.setAttribute('aria-expanded', 'false');
      status.textContent = `Thank you, ${who}. Your letter is sealed and on its way (3 to 5 working days, longer if the gulls get it).`;
    });
  });
})();
