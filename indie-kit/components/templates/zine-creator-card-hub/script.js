(() => {
  'use strict';
  const P = 'ik-zine-creator-card-hub';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    // fundraiser: chip in to nudge the meter (demo only, nothing is sent)
    const fill = root.querySelector('[data-ik-fill]');
    const raised = root.querySelector('[data-ik-raised]');
    const meter = root.querySelector(`.${P}__meter`);
    const chip = root.querySelector('[data-ik-chip]');
    const goal = 2000;
    let sum = 1240;
    const paint = () => {
      if (fill) fill.style.width = `${Math.min(100, (sum / goal) * 100)}%`;
      if (raised) raised.textContent = `$${sum.toLocaleString('en-US')}`;
      if (meter) meter.setAttribute('aria-valuenow', String(sum));
      if (chip) chip.textContent = sum >= goal ? 'goal reached! reset' : 'chip in $20';
    };
    if (chip) {
      chip.addEventListener('click', () => {
        sum = sum >= goal ? 1240 : Math.min(goal, sum + 20);
        paint();
      });
    }
    paint();

    // mailing list: check the address, then thank (a real site would post it)
    const form = root.querySelector(`.${P}__form`);
    const note = root.querySelector('[data-ik-note]');
    if (form && note) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        note.classList.toggle('is-error', !ok);
        note.textContent = ok
          ? 'Got it! Watch your post-box for the next Staple. (Demo: nothing was sent.)'
          : 'That does not look like an email yet. Try name@place.tld?';
        if (!ok) input.focus();
      });
    }

    // button builder: live 88x31 badge and its copyable code
    const badge = root.querySelector('[data-ik-badge]');
    const text = root.querySelector('[data-ik-text]');
    const bg = root.querySelector('[data-ik-bg]');
    const ink = root.querySelector('[data-ik-ink]');
    const edge = root.querySelector('[data-ik-edge]');
    const code = root.querySelector('[data-ik-code]');
    const copy = root.querySelector('[data-ik-copy]');
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const build = () => {
      if (!badge || !text || !bg || !ink || !edge) return;
      const label = text.value.trim() || 'my site';
      badge.textContent = label;
      badge.style.setProperty('--ik-badge-bg', bg.value);
      badge.style.setProperty('--ik-badge-ink', ink.value);
      badge.style.setProperty('--ik-badge-edge', edge.value);
      if (code) {
        code.value = `<a href="#" style="display:grid;place-items:center;width:88px;height:31px;`
          + `background:${bg.value};color:${ink.value};border:3px ${edge.value} ${ink.value};`
          + `font:bold 11px monospace;text-decoration:none;text-transform:uppercase">${esc(label)}</a>`;
      }
    };
    [text, bg, ink, edge].forEach((input) => { if (input) input.addEventListener('input', build); });
    build();
    if (copy && code) {
      copy.addEventListener('click', () => {
        code.select();
        let done = false;
        try { done = document.execCommand('copy'); } catch (err) { done = false; }
        if (!done && navigator.clipboard) navigator.clipboard.writeText(code.value).then(() => {}, () => {});
        copy.textContent = 'Copied!';
        setTimeout(() => { copy.textContent = 'Copy code'; }, 1500);
      });
    }
  });
})();
