(() => {
  'use strict';
  const KEY = 'ik:tarot-daily-draw:seen';
  const NS = 'http://www.w3.org/2000/svg';
  const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const STARS = '<circle class="b" cx="14" cy="18" r="1.4"/><circle class="b" cx="86" cy="26" r="1.2"/><circle class="b" cx="80" cy="12" r="1"/>';

  // Twelve invented cards. Art is plain SVG shapes; classes a, b, c, s are coloured by CSS.
  const CARDS = [
    { name: 'The Moth', hue: 28, up: 'Follow the small light. Something bright is near, and you are allowed to be curious.', rev: 'You are circling a lamp that only burns. Try the dark, gentle window instead.',
      art: '<circle class="b" cx="50" cy="34" r="14"/><path class="a" d="M50 74C20 48 10 90 30 108C40 114 48 100 50 92C52 100 60 114 70 108C90 90 80 48 50 74Z"/><circle class="b" cx="33" cy="92" r="5"/><circle class="b" cx="67" cy="92" r="5"/><rect class="c" x="48" y="70" width="4" height="34" rx="2"/><path class="s" d="M49 70C44 60 38 58 36 54M51 70C56 60 62 58 64 54"/>' },
    { name: 'The Teapot', hue: 12, up: 'Slow down and pour. Comfort is the plan, not the detour.', rev: 'The kettle has boiled over. Rest before you fix the thing.',
      art: '<path class="a" d="M26 92C26 64 74 64 74 92C74 110 26 110 26 92Z"/><ellipse class="c" cx="50" cy="68" rx="11" ry="4"/><circle class="b" cx="50" cy="62" r="3"/><path class="a" d="M72 86L90 72L93 78L74 96Z"/><path class="c" fill="none" stroke-width="5" d="M27 82C8 80 8 102 28 100"/><path class="s" d="M44 52C38 44 52 40 46 30M56 52C50 44 64 40 58 30"/>' },
    { name: 'The Lighthouse', hue: 200, up: 'You are the steady one today. Others will steer by you.', rev: 'You are tired of being the lamp. Hand someone a torch.',
      art: '<path class="a" d="M39 118L45 54H55L61 118Z"/><rect class="c" x="42" y="74" width="16" height="9"/><rect class="c" x="40.5" y="98" width="19" height="9"/><rect class="b" x="43" y="44" width="14" height="10"/><path class="c" d="M41 44L50 33L59 44Z"/><path class="b" opacity=".5" d="M57 49L98 32V66Z"/><path class="s" d="M4 126q6-6 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0"/>' },
    { name: 'The Key', hue: 45, up: 'A door you have ignored is not locked. Try the handle.', rev: 'You are holding the wrong key on purpose. Why?',
      art: '<circle class="a" cx="50" cy="40" r="17"/><circle class="c" cx="50" cy="40" r="7"/><rect class="a" x="47" y="56" width="6" height="58"/><rect class="a" x="53" y="94" width="14" height="6"/><rect class="a" x="53" y="106" width="9" height="6"/>' },
    { name: 'The Ladder', hue: 150, up: 'One rung at a time. The moon is not as far as it looks.', rev: 'You are staring at the top. Look at your hands instead.',
      art: '<rect class="a" x="32" y="30" width="6" height="94"/><rect class="a" x="62" y="30" width="6" height="94"/><rect class="a" x="38" y="42" width="24" height="4"/><rect class="a" x="38" y="60" width="24" height="4"/><rect class="a" x="38" y="78" width="24" height="4"/><rect class="a" x="38" y="96" width="24" height="4"/><rect class="a" x="38" y="114" width="24" height="4"/><path class="b" d="M82 18a14 14 0 1 0 6 26a11 11 0 0 1-6-26z"/>' },
    { name: 'The Kite', hue: 330, up: 'Let out a little string. Wind is on your side.', rev: 'You are holding on too tightly. Slack is not failure.',
      art: '<path class="a" d="M50 22L76 54L50 92L24 54Z"/><path class="c" fill="none" d="M50 22V92M24 54H76"/><path class="s" d="M50 92C38 102 62 108 50 118C44 124 56 130 52 136"/><circle class="b" cx="46" cy="112" r="3"/><circle class="b" cx="55" cy="126" r="3"/>' },
    { name: 'The Mushroom', hue: 8, up: 'Growth is happening where you cannot see it. Wait for rain.', rev: 'Do not eat the shiny idea. Check it first.',
      art: '<path class="a" d="M16 76C16 34 84 34 84 76Z"/><circle class="b" cx="34" cy="62" r="6"/><circle class="b" cx="58" cy="52" r="5"/><circle class="b" cx="68" cy="68" r="4"/><path class="b" d="M40 76H60L62 112H38Z"/><rect class="c" x="14" y="112" width="72" height="6"/>' },
    { name: 'The Hourglass', hue: 38, up: 'There is exactly enough time. Spend it on one thing.', rev: 'The sand is not rushing; you are. Breathe.',
      art: '<rect class="c" x="26" y="26" width="48" height="6"/><rect class="c" x="26" y="108" width="48" height="6"/><path class="b" opacity=".35" d="M30 32H70C70 56 54 62 54 70C54 78 70 84 70 108H30C30 84 46 78 46 70C46 62 30 56 30 32Z"/><path class="a" d="M34 106H66C64 94 56 88 52 82H48C44 88 36 94 34 106Z"/><path class="a" d="M42 42H58C56 50 52 54 50 58C48 54 44 50 42 42Z"/>' },
    { name: 'The Bridge', hue: 175, up: 'Cross it. Both banks will make sense from the middle.', rev: 'You are waiting for a better bridge. This one holds.',
      art: '<circle class="b" cx="74" cy="34" r="12"/><rect class="a" x="4" y="76" width="92" height="8"/><path class="a" d="M16 84C16 112 84 112 84 84Z"/><path class="s" d="M4 124q6-6 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0"/>' },
    { name: 'The Umbrella', hue: 265, up: 'A little preparation is a kind of magic. Pack the spare thing.', rev: 'You are carrying rain that has not come yet. Put it down.',
      art: '<path class="a" d="M12 70C12 28 88 28 88 70C80 62 72 62 66 70C60 62 54 62 50 70C46 62 40 62 34 70C28 62 20 62 12 70Z"/><rect class="c" x="48" y="30" width="4" height="82"/><path class="s" d="M50 112C50 126 34 126 34 114"/><path class="s" d="M24 100v8M82 94v8M70 112v8"/>' },
    { name: 'The Cat on the Wall', hue: 15, up: 'Sit above the argument. Watch. Decide later.', rev: 'You have been on the fence long enough. Jump down.',
      art: '<rect class="c" x="6" y="98" width="88" height="22"/><path class="a" d="M30 98C28 70 44 60 56 62C66 56 76 62 74 98Z"/><path class="a" d="M54 66L52 50L60 58L68 50L68 66Z"/><circle class="b" cx="58" cy="62" r="1.6"/><circle class="b" cx="66" cy="62" r="1.6"/><path class="s" d="M74 98C94 98 94 78 84 76"/><circle class="b" cx="16" cy="26" r="9"/>' },
    { name: 'The Open Window', hue: 215, up: 'Air in, mess out. Let something new come through.', rev: 'A draught is blowing your papers about. Close one thing.',
      art: '<rect class="c" x="22" y="22" width="56" height="86"/><rect class="b" opacity=".6" x="28" y="28" width="44" height="74"/><path class="a" d="M22 22L44 26L44 104L22 108Z"/><path class="a" d="M78 22L56 26L56 104L78 108Z"/><path class="b" d="M70 40a10 10 0 1 0 4 18a8 8 0 0 1-4-18z"/>' }
  ];

  const keyFor = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  document.querySelectorAll('.ik-tarot-daily-draw').forEach((root) => {
    const card = root.querySelector('.ik-tarot-daily-draw__card');
    const art = root.querySelector('.ik-tarot-daily-draw__art');
    const num = root.querySelector('.ik-tarot-daily-draw__num');
    const nameEl = root.querySelector('.ik-tarot-daily-draw__name');
    const orient = root.querySelector('.ik-tarot-daily-draw__orient');
    const meaning = root.querySelector('.ik-tarot-daily-draw__meaning');
    const dateEl = root.querySelector('.ik-tarot-daily-draw__date');
    const bonus = root.querySelector('.ik-tarot-daily-draw__bonus');
    if (!card || !art) return;

    const today = new Date();
    const dayKey = keyFor(today);
    if (dateEl) dateEl.textContent = today.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    let current = { idx: hash(dayKey) % CARDS.length, rev: hash(`${dayKey}r`) % 3 === 0 };

    const fill = ({ idx, rev }) => {
      const c = CARDS[idx];
      art.innerHTML = STARS + c.art;
      art.style.setProperty('--ik-art-a', `hsl(${c.hue} 75% 58%)`);
      if (num) num.textContent = ROMAN[idx];
      if (nameEl) nameEl.textContent = c.name;
      root.classList.toggle('ik-tarot-daily-draw--reversed', rev);
      if (orient) orient.textContent = `${c.name}${rev ? ', reversed' : ''}`;
      if (meaning) meaning.textContent = rev ? c.rev : c.up;
      card.setAttribute('aria-label', `${c.name}${rev ? ', reversed' : ''}. Press to turn it face-down.`);
    };

    let seen = false;
    try { seen = localStorage.getItem(KEY) === dayKey; } catch (e) { /* ignore */ }

    const reveal = () => {
      fill(current);
      root.classList.add('ik-tarot-daily-draw--shown');
      if (bonus) bonus.hidden = false;
      try { localStorage.setItem(KEY, dayKey); } catch (e) { /* ignore */ }
    };
    const hide = () => {
      root.classList.remove('ik-tarot-daily-draw--shown');
      card.setAttribute('aria-label', 'Face-down card. Press to turn it over');
      if (orient) orient.textContent = 'Turned face-down again. Press to peek.';
      if (meaning) meaning.textContent = '';
    };
    card.addEventListener('click', () => {
      if (root.classList.contains('ik-tarot-daily-draw--shown')) hide(); else reveal();
    });
    if (bonus) {
      bonus.addEventListener('click', () => {
        current = { idx: Math.floor(Math.random() * CARDS.length), rev: Math.random() < 0.33 };
        root.classList.remove('ik-tarot-daily-draw--shown');
        setTimeout(reveal, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450);
      });
    }
    if (seen) reveal();
  });
})();
