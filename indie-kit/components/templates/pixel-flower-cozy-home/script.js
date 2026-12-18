(() => {
  'use strict';
  const ROOT = '.ik-pixel-flower-cozy-home';
  const KEY = 'ik:pixel-flower-cozy-home';

  document.querySelectorAll(ROOT).forEach((root) => {
    // Slimes
    const boops = root.querySelector(`${ROOT}__boops`);
    const LINES = ['blorp!', 'squish.', 'the slime is delighted', 'boop count: yes', 'it jiggled at you'];
    let n = 0;
    root.querySelectorAll(`${ROOT}__slimebtn`).forEach((b) => {
      b.addEventListener('click', () => {
        n += 1;
        b.removeAttribute('data-boop');
        void b.offsetWidth;
        b.setAttribute('data-boop', '1');
        if (boops) boops.textContent = `${LINES[n % LINES.length]} (${n})`;
      });
    });

    // Status feed
    const feed = root.querySelector('[data-ik-feed]');
    const form = root.querySelector('[data-ik-post]');
    const input = root.querySelector(`${ROOT}__row input`);
    const clear = root.querySelector('[data-ik-clear]');
    const mine = [];
    const draw = (text) => {
      const li = document.createElement('li');
      li.dataset.mine = '1';
      const who = document.createElement('b');
      who.textContent = 'you';
      const span = document.createElement('span');
      span.textContent = ` ${text} `;
      const time = document.createElement('time');
      time.textContent = 'just now';
      li.append(who, span, time);
      feed.prepend(li);
    };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) saved.slice(0, 4).reverse().forEach((t) => { mine.unshift(String(t)); draw(String(t)); });
    } catch (err) { /* ignore */ }
    const store = () => { try { localStorage.setItem(KEY, JSON.stringify(mine.slice(0, 4))); } catch (err) { /* ignore */ } };
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const t = input.value.trim().slice(0, 60);
        if (!t) return;
        mine.unshift(t);
        draw(t);
        store();
        input.value = '';
      });
    }
    if (clear) {
      clear.addEventListener('click', () => {
        mine.length = 0;
        feed.querySelectorAll('li[data-mine]').forEach((li) => li.remove());
        store();
      });
    }

    // Lightbox
    const shots = [...root.querySelectorAll(`${ROOT}__shot`)];
    const box = root.querySelector(`${ROOT}__lightbox`);
    if (!box || !shots.length) return;
    const stage = box.querySelector('[data-ik-stage]');
    const cap = box.querySelector('[data-ik-lbcap]');
    let at = 0;
    const show = (i) => {
      at = (i + shots.length) % shots.length;
      const svg = shots[at].querySelector('svg').cloneNode(true);
      stage.replaceChildren(svg);
      cap.textContent = `${shots[at].dataset.ikTitle} (${at + 1} of ${shots.length})`;
    };
    shots.forEach((s, i) => s.addEventListener('click', () => {
      show(i);
      if (typeof box.showModal === 'function') box.showModal(); else box.setAttribute('open', '');
    }));
    const close = () => { if (box.close) box.close(); else box.removeAttribute('open'); };
    box.querySelector('[data-ik-close]').addEventListener('click', close);
    box.querySelector('[data-ik-prev]').addEventListener('click', () => show(at - 1));
    box.querySelector('[data-ik-next]').addEventListener('click', () => show(at + 1));
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
  });
})();
