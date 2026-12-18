(() => {
  'use strict';
  document.querySelectorAll('.ik-word-of-the-day-textfile').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const rows = q('.ik-word-of-the-day-textfile__source').textContent.split('\n')
      .map((l) => l.trim()).filter(Boolean).map((l) => l.split('|').map((p) => p.trim()));
    const word = q('.ik-word-of-the-day-textfile__word');
    const mean = q('.ik-word-of-the-day-textfile__mean');
    const date = q('.ik-word-of-the-day-textfile__date');
    const status = q('.ik-word-of-the-day-textfile__status');
    const btns = root.querySelectorAll('.ik-word-of-the-day-textfile__btn');
    const day = Math.floor((Date.now() - new Date(2024, 0, 1).getTime()) / 86400000);
    let off = 0;
    const draw = () => {
      const i = (((day + off) % rows.length) + rows.length) % rows.length;
      word.textContent = rows[i][0];
      mean.textContent = rows[i][1] || '';
      date.textContent = off === 0 ? 'today' : off < 0 ? Math.abs(off) + ' day(s) ago' : 'in ' + off + ' day(s)';
      status.textContent = 'line ' + (i + 1) + ' of ' + rows.length + ' | utf-8 | words live in the hidden list above';
      btns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.step) === 0 ? off === 0 : false)));
    };
    btns.forEach((b) => b.addEventListener('click', () => {
      const s = Number(b.dataset.step);
      off = s === 0 ? 0 : off + s;
      draw();
    }));
    draw();
  });
})();
