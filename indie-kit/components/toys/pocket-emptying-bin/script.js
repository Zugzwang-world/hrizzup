(() => {
  'use strict';
  const START = ['crumpled receipt', 'loose button', 'gum wrapper', 'bus ticket (used)', 'smooth pebble', 'half a biro', 'mystery key', 'fluffy lint', 'sticker, peeled'];
  const QUIPS = ['Gone. You feel three grams lighter.', 'It did not even complain.', 'The bin accepts your offering.', 'Somewhere, a raccoon takes notes.', 'Clean pockets, clear head.', 'That one had sentimental value. Had.'];

  document.querySelectorAll('.ik-pocket-emptying-bin').forEach((root) => {
    const list = root.querySelector('.ik-pocket-emptying-bin__items');
    const form = root.querySelector('.ik-pocket-emptying-bin__add');
    const input = root.querySelector('.ik-pocket-emptying-bin__input');
    const fill = root.querySelector('.ik-pocket-emptying-bin__fill');
    const count = root.querySelector('.ik-pocket-emptying-bin__count');
    const bin = root.querySelector('.ik-pocket-emptying-bin__can');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const capacity = parseInt(root.dataset.ikCapacity, 10) || 12;
    let pocket = START.slice();
    let binned = 0;

    const render = () => {
      list.textContent = '';
      if (!pocket.length) {
        const p = document.createElement('li');
        p.className = 'ik-pocket-emptying-bin__nothing';
        p.textContent = 'Nothing left but a faint smell of mints.';
        list.appendChild(p);
      }
      pocket.forEach((text, i) => {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-pocket-emptying-bin__item';
        b.textContent = text;
        b.setAttribute('aria-label', `Throw out: ${text}`);
        b.addEventListener('click', () => throwOut(i, b));
        li.appendChild(b);
        list.appendChild(li);
      });
      fill.style.height = `${Math.min(100, (binned / capacity) * 100)}%`;
    };

    const say = (msg) => { count.textContent = msg; };

    const land = () => {
      root.classList.remove('ik-pocket-emptying-bin--wobble');
      void root.offsetWidth;
      root.classList.add('ik-pocket-emptying-bin--wobble');
    };

    function throwOut(index, button) {
      const text = pocket[index];
      const from = button.getBoundingClientRect();
      const to = bin.getBoundingClientRect();
      pocket.splice(index, 1);
      binned += 1;
      const full = binned >= capacity;
      const msg = full ? `${binned} things in. The bin is FULL. Please empty it.` : `${binned} thing${binned === 1 ? '' : 's'} binned. ${QUIPS[binned % QUIPS.length]}`;
      if (!reduce.matches) {
        const fly = document.createElement('span');
        fly.className = 'ik-pocket-emptying-bin__flyer';
        fly.textContent = text;
        fly.style.left = `${from.left}px`;
        fly.style.top = `${from.top}px`;
        document.body.appendChild(fly);
        const dx = to.left + to.width / 2 - from.left - from.width / 2;
        const dy = to.top - from.top;
        const anim = fly.animate([
          { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
          { transform: `translate(${dx * 0.6}px, ${dy - 70}px) rotate(180deg)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy + 20}px) rotate(360deg) scale(0.4)`, opacity: 0.2 },
        ], { duration: 520, easing: 'ease-in' });
        anim.onfinish = () => { fly.remove(); land(); };
      }
      render();
      say(msg);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) return;
      pocket.push(v);
      input.value = '';
      render();
      say(`You found "${v}" in there. It goes in the pile.`);
    });

    root.querySelector('.ik-pocket-emptying-bin__all').addEventListener('click', () => {
      if (!pocket.length) { say('There is nothing left to throw.'); return; }
      binned += pocket.length;
      pocket = [];
      render();
      land();
      say(`The lot! ${binned} things binned and not one regret.`);
    });
    root.querySelector('.ik-pocket-emptying-bin__refill').addEventListener('click', () => {
      pocket = START.slice();
      render();
      say('Your pockets have mysteriously refilled.');
    });
    root.querySelector('.ik-pocket-emptying-bin__empty').addEventListener('click', () => {
      binned = 0;
      render();
      say('The bin truck came by. The bin is empty. Suspiciously clean.');
    });

    render();
  });
})();
