(() => {
  'use strict';
  const KEY = 'ik:rating-stars';
  const WORDS = ['', 'Oof. Noted.', 'Could be sweeter.', 'Pretty good!', 'Really lovely!', 'Perfect, frame it!'];
  // Starting votes per star count (index 1..5), so the demo has a believable crowd.
  const BASE = [0, 1, 2, 4, 6, 8];
  let uid = 0;

  document.querySelectorAll('.ik-rating-stars').forEach((root) => {
    const input = root.querySelector('[data-ik-input]');
    const bars = root.querySelector('[data-ik-bars]');
    const avgEl = root.querySelector('[data-ik-avg]');
    const front = root.querySelector('[data-ik-front]');
    const show = root.querySelector('[data-ik-show]');
    const votesEl = root.querySelector('[data-ik-votes]');
    const word = root.querySelector('[data-ik-word]');
    const group = 'ik-rating-' + (uid += 1);
    let mine = 0;
    try { mine = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { /* ignore */ }

    const radios = [];
    for (let v = 5; v >= 1; v -= 1) {
      const id = group + '-' + v;
      const r = document.createElement('input');
      r.type = 'radio';
      r.name = group;
      r.id = id;
      r.value = String(v);
      r.className = 'ik-rating-stars__radio';
      const l = document.createElement('label');
      l.htmlFor = id;
      l.className = 'ik-rating-stars__star';
      l.textContent = '\u2605';
      l.title = v + (v === 1 ? ' star' : ' stars');
      l.setAttribute('aria-label', v + (v === 1 ? ' star' : ' stars'));
      input.append(r, l);
      radios.push(r);
      r.addEventListener('change', () => { mine = v; try { localStorage.setItem(KEY, String(v)); } catch (err) { /* ignore */ } update(); });
    }

    const barEls = [];
    for (let v = 5; v >= 1; v -= 1) {
      const li = document.createElement('li');
      li.className = 'ik-rating-stars__bar';
      li.innerHTML = '<span>' + v + ' \u2605</span><span class="ik-rating-stars__track"><span class="ik-rating-stars__fill"></span></span><span class="ik-rating-stars__n"></span>';
      bars.appendChild(li);
      barEls[v] = li;
    }

    function update() {
      const counts = BASE.slice();
      if (mine) counts[mine] += 1;
      const total = counts.reduce((a, c, v) => a + c * v, 0);
      const votes = counts.reduce((a, c) => a + c, 0);
      const avg = total / votes;
      avgEl.textContent = avg.toFixed(1);
      front.style.width = (avg / 5 * 100) + '%';
      show.setAttribute('aria-label', 'Average ' + avg.toFixed(1) + ' out of 5 stars');
      votesEl.textContent = votes + ' votes';
      const top = Math.max.apply(null, counts.slice(1));
      for (let v = 1; v <= 5; v += 1) {
        barEls[v].querySelector('.ik-rating-stars__fill').style.width = (counts[v] / top * 100) + '%';
        barEls[v].querySelector('.ik-rating-stars__n').textContent = counts[v];
      }
      radios.forEach((r) => { r.checked = Number(r.value) === mine; });
      word.textContent = mine ? WORDS[mine] + ' (your vote: ' + mine + ')' : 'Tap a star (or use the arrow keys).';
    }

    root.querySelector('[data-ik-reset]').addEventListener('click', () => {
      mine = 0;
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      update();
    });
    update();
  });
})();
