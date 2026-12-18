(() => {
  'use strict';
  const KEY = 'ik:home-made-tools-links';
  const DTMF = { '1': [697, 1209], '2': [697, 1336], '3': [697, 1477], '4': [770, 1209], '5': [770, 1336], '6': [770, 1477], '7': [852, 1209], '8': [852, 1336], '9': [852, 1477], '*': [941, 1209], '0': [941, 1336], '#': [941, 1477] };

  document.querySelectorAll('.ik-home-made-tools-links').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const tags = [...root.querySelectorAll('[data-tool]')];
    const panels = [...root.querySelectorAll('[data-panel]')];
    const empty = q('[data-field="empty"]');

    const open = (name) => {
      tags.forEach((t) => {
        if (t.dataset.tool === name) t.setAttribute('aria-current', 'page');
        else t.removeAttribute('aria-current');
      });
      panels.forEach((p) => { p.hidden = p.dataset.panel !== name; });
      empty.hidden = true;
    };
    tags.forEach((t) => t.addEventListener('click', (e) => { e.preventDefault(); open(t.dataset.tool); }));

    // Notepad
    const pad = q('.ik-home-made-tools-links__pad');
    const info = q('[data-field="padinfo"]');
    try { pad.value = localStorage.getItem(KEY + ':note') || ''; } catch (err) { /* ignore */ }
    if (!pad.value) pad.value = 'to do:\n- fix the web phone ringtone\n- name the cat clock\n- finish the jumper';
    const count = () => {
      const w = pad.value.trim() ? pad.value.trim().split(/\s+/).length : 0;
      info.textContent = w + (w === 1 ? ' word' : ' words') + ' - saved on this device';
    };
    pad.addEventListener('input', () => {
      count();
      try { localStorage.setItem(KEY + ':note', pad.value); } catch (err) { /* ignore */ }
    });
    count();

    // Phone
    const screen = q('[data-field="screen"]');
    const keys = q('.ik-home-made-tools-links__keys');
    let number = '';
    let ctx = null;
    let ringTimer = 0;
    const tone = (pair, dur) => {
      if (!ctx) return;
      const t = ctx.currentTime;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(ctx.destination);
      pair.forEach((f) => {
        const o = ctx.createOscillator();
        o.frequency.value = f;
        o.connect(g);
        o.start(t);
        o.stop(t + dur + 0.02);
      });
    };
    const ensureAudio = () => {
      if (ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    };
    const show = (msg) => { screen.textContent = msg || number || 'dial a number'; };
    Object.keys(DTMF).sort((a, b) => ('123456789*0#'.indexOf(a) - '123456789*0#'.indexOf(b))).forEach((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-home-made-tools-links__key';
      b.textContent = k;
      b.addEventListener('click', () => {
        ensureAudio();
        tone(DTMF[k], 0.14);
        if (number.length < 14) number += k;
        show();
      });
      keys.appendChild(b);
    });
    const hang = () => { clearTimeout(ringTimer); ringTimer = 0; };
    q('[data-act="back"]').addEventListener('click', () => { number = number.slice(0, -1); show(); });
    q('[data-act="hang"]').addEventListener('click', () => { hang(); number = ''; show('line clear'); });
    q('[data-act="call"]').addEventListener('click', () => {
      if (!number) { show('type a number first'); return; }
      hang();
      ensureAudio();
      show('ringing ' + number + ' ...');
      let n = 0;
      const ring = () => {
        tone([440, 480], 0.5);
        n += 1;
        if (n < 3) ringTimer = setTimeout(ring, 1300);
        else ringTimer = setTimeout(() => { tone([480, 620], 0.3); show('sorry, the person you called is in the shed'); }, 1300);
      };
      ring();
    });

    // Webring builder
    const input = q('.ik-home-made-tools-links__input');
    const nameEl = q('[data-field="ringname"]');
    const code = q('[data-field="code"]');
    let idx = 0;
    const sites = () => input.value.split(',').map((s) => s.trim()).filter(Boolean);
    const ringRender = () => {
      const list = sites();
      if (!list.length) { nameEl.textContent = 'add some sites'; code.value = ''; return; }
      idx = ((idx % list.length) + list.length) % list.length;
      const prev = list[(idx - 1 + list.length) % list.length];
      const next = list[(idx + 1) % list.length];
      nameEl.textContent = list[idx] + '  (' + (idx + 1) + ' of ' + list.length + ')';
      code.value = '<nav class="ring">\n  <a href="#" title="' + prev + '">&laquo; prev</a>\n  <span>' + list[idx] + '</span>\n  <a href="#" title="' + next + '">next &raquo;</a>\n</nav>';
    };
    input.addEventListener('input', () => { idx = 0; ringRender(); });
    q('[data-act="prev"]').addEventListener('click', () => { idx -= 1; ringRender(); });
    q('[data-act="next"]').addEventListener('click', () => { idx += 1; ringRender(); });
    ringRender();
    open('notepad');
  });
})();
