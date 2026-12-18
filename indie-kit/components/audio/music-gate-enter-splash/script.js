(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const KEY = 'ik:music-gate-enter-splash';
  // Slow cellar-organ phrase in D minor, semitones above D3. null = rest.
  const LINE = [0, null, 3, 7, 5, null, 3, null, 0, null, 3, 5, 7, null, 10, null, 12, null, 10, 7, 5, null, 3, 2, 0, null, null, null, null, null, null, null];
  const BASS = [0, 0, -5, -5, -2, -2, -7, -7];
  const BEAT = 0.42;

  document.querySelectorAll('.ik-music-gate-enter-splash').forEach((root) => {
    const gate = root.querySelector('[data-ik-role="gate"]');
    const site = root.querySelector('.ik-music-gate-enter-splash__site');
    const yes = root.querySelector('[data-ik-role="yes"]');
    const no = root.querySelector('[data-ik-role="no"]');
    const toggle = root.querySelector('[data-ik-role="toggle"]');
    const toggleText = root.querySelector('[data-ik-role="toggle-text"]');
    const again = root.querySelector('[data-ik-role="again"]');
    if (!gate || !site || !yes || !no) return;

    const volume = Math.min(1, Math.max(0, parseFloat(root.dataset.ikVolume) || 0.6));
    let ctx = null, master = null, timer = 0, step = 0, next = 0, playing = false;

    const hz = (n) => 146.83 * Math.pow(2, n / 12);
    const note = (n, t, len, type, gain) => {
      const o = ctx.createOscillator();
      const e = ctx.createGain();
      o.type = type;
      o.frequency.value = hz(n);
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(gain, t + 0.04);
      e.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(e);
      e.connect(master);
      o.start(t);
      o.stop(t + len + 0.05);
    };
    const schedule = () => {
      while (next < ctx.currentTime + 0.25) {
        const k = step % LINE.length;
        if (LINE[k] !== null) {
          note(LINE[k], next, BEAT * 2.2, 'triangle', 0.16);
          note(LINE[k] + 12, next, BEAT * 1.2, 'sine', 0.05);
        }
        if (k % 4 === 0) note(BASS[(k / 4) % BASS.length] - 12, next, BEAT * 3.6, 'sine', 0.2);
        next += BEAT;
        step += 1;
      }
    };
    const setUi = (on) => {
      if (!toggle) return;
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (toggleText) toggleText.textContent = on ? 'Music on' : 'Music off';
    };
    const play = () => {
      if (!AC) return;
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = volume * 0.8;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      if (!playing) {
        playing = true;
        step = 0;
        next = ctx.currentTime + 0.1;
        schedule();
        timer = setInterval(schedule, 100);
      }
      setUi(true);
    };
    const stop = () => {
      playing = false;
      clearInterval(timer);
      if (ctx && ctx.state === 'running') ctx.suspend();
      setUi(false);
    };
    const remember = (v) => { try { localStorage.setItem(KEY, v); } catch (err) { /* private mode */ } };

    const open = () => {
      stop();
      root.classList.add('is-gated');
      site.setAttribute('inert', '');
      gate.removeAttribute('aria-hidden');
      let last = null;
      try { last = localStorage.getItem(KEY); } catch (err) { /* ignore */ }
      (last === 'silent' ? no : yes).focus({ preventScroll: true });
    };
    const close = (withMusic) => {
      root.classList.remove('is-gated');
      site.removeAttribute('inert');
      gate.setAttribute('aria-hidden', 'true');
      remember(withMusic ? 'music' : 'silent');
      if (withMusic) play(); else stop();
      if (toggle) toggle.focus({ preventScroll: true });
    };

    yes.addEventListener('click', () => close(true));
    no.addEventListener('click', () => close(false));
    if (toggle) toggle.addEventListener('click', () => { if (playing) stop(); else play(); });
    if (again) again.addEventListener('click', open);
    gate.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Tab') return;
      const btns = [yes, no];
      const i = btns.indexOf(document.activeElement);
      ev.preventDefault();
      btns[(i + (ev.shiftKey ? btns.length - 1 : 1)) % btns.length].focus();
    });
    document.addEventListener('visibilitychange', () => {
      if (!ctx || !playing) return;
      if (document.hidden) ctx.suspend(); else ctx.resume();
    });

    root.classList.add('is-gated');
    gate.removeAttribute('aria-hidden');
    let last = null;
    try { last = localStorage.getItem(KEY); } catch (err) { /* ignore */ }
    (last === 'silent' ? no : yes).focus({ preventScroll: true });
  });
})();
