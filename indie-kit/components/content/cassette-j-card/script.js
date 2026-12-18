(() => {
  'use strict';

  document.querySelectorAll('.ik-cassette-j-card').forEach((root) => {
    const sideBtns = [...root.querySelectorAll('.ik-cassette-j-card__side-btn')];
    const lists = [...root.querySelectorAll('.ik-cassette-j-card__tracks')];
    const labelSide = root.querySelector('.ik-cassette-j-card__label-side');
    const labelTrack = root.querySelector('.ik-cassette-j-card__label-track');
    const play = root.querySelector('.ik-cassette-j-card__play');
    if (!sideBtns.length || !lists.length) return;
    let playing = false;

    const nameOf = (btn) => btn.querySelector('span').textContent.trim();

    const setPlaying = (on) => {
      playing = on;
      root.classList.toggle('ik-cassette-j-card--playing', on);
      if (play) {
        play.setAttribute('aria-pressed', String(on));
        play.textContent = on ? '\u25a0 stop tape' : '\u25b6 play tape';
      }
    };

    const showSide = (side) => {
      root.dataset.side = side;
      sideBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
      lists.forEach((l) => { l.hidden = l.dataset.side !== side; });
      if (labelSide) labelSide.textContent = side.toUpperCase();
      root.querySelectorAll('.ik-cassette-j-card__track').forEach((t) => t.setAttribute('aria-pressed', 'false'));
      if (labelTrack) labelTrack.textContent = 'press a title on the card...';
      setPlaying(false);
    };

    sideBtns.forEach((b) => b.addEventListener('click', () => showSide(b.dataset.side)));

    root.addEventListener('click', (e) => {
      const t = e.target.closest('.ik-cassette-j-card__track');
      if (!t || !root.contains(t)) return;
      root.querySelectorAll('.ik-cassette-j-card__track').forEach((o) => o.setAttribute('aria-pressed', String(o === t)));
      if (labelTrack) labelTrack.textContent = nameOf(t);
      setPlaying(true);
    });

    if (play) play.addEventListener('click', () => setPlaying(!playing));
    showSide(root.dataset.side === 'b' ? 'b' : 'a');
  });
})();
