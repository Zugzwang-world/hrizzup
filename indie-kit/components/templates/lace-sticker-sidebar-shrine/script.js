(() => {
  'use strict';
  const P = 'ik-lace-sticker-sidebar-shrine';
  const KEY = 'ik:lace-sticker-sidebar-shrine';
  const BASE = [14, 9, 6];
  const NAMES = ['rose milk', 'jasmine pearl', 'toasted barley'];

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);

    // Poll (votes are kept on this device only)
    let votes = BASE.slice(), voted = false;
    try {
      const s = JSON.parse(localStorage.getItem(KEY + ':poll'));
      if (s && Array.isArray(s.votes) && s.votes.length === 3) { votes = s.votes.map(Number); voted = !!s.voted; }
    } catch (err) { /* private mode */ }
    const out = $('results');
    const save = () => { try { localStorage.setItem(KEY + ':poll', JSON.stringify({ votes, voted })); } catch (err) { /* ignore */ } };
    const draw = () => {
      out.textContent = '';
      const total = votes.reduce((a, b) => a + b, 0) || 1;
      votes.forEach((v, i) => {
        const row = document.createElement('div'); row.className = P + '__bar';
        const a = document.createElement('span'); a.textContent = NAMES[i];
        const b = document.createElement('span'); const bar = document.createElement('i'); b.appendChild(bar);
        const c = document.createElement('span'); c.textContent = Math.round(v * 100 / total) + '%';
        row.append(a, b, c); out.appendChild(row);
        requestAnimationFrame(() => { bar.style.width = (v * 100 / total) + '%'; });
      });
      const note = document.createElement('p');
      note.textContent = voted ? 'thank you for voting! (' + total + ' votes)' : total + ' votes so far';
      out.appendChild(note);
    };
    const form = $('pollform');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (voted) { out.querySelector('p').textContent = 'you already voted, sweet one. use reset to try again.'; return; }
      const pick = form.querySelector('input:checked');
      votes[Number(pick.value)] += 1; voted = true; save(); draw();
    });
    $('reset').addEventListener('click', () => { votes = BASE.slice(); voted = false; save(); draw(); });
    draw();

    // Copy banner code
    const copy = $('copy'), code = $('code');
    copy.addEventListener('click', () => {
      const done = () => { copy.textContent = 'copied!'; setTimeout(() => { copy.textContent = 'copy'; }, 1500); };
      try { navigator.clipboard.writeText(code.textContent).then(done, () => { copy.textContent = 'select it by hand'; }); }
      catch (err) { copy.textContent = 'select it by hand'; }
    });

    // Notes
    const notes = $('notes'), nf = $('noteform');
    nf.addEventListener('submit', (e) => {
      e.preventDefault();
      const [n, m] = nf.querySelectorAll('input');
      const li = document.createElement('li');
      const b = document.createElement('b'); b.textContent = n.value.trim() + ': ';
      li.append(b, document.createTextNode(m.value.trim()));
      notes.appendChild(li);
      nf.reset();
    });
  });
})();
