(() => {
  'use strict';
  const SYM = { '+': '+', '-': '-', '*': '*', '/': '/' };
  const KEYMAP = { Enter: '=', '=': '=', Backspace: 'back', Escape: 'ac', Delete: 'ac', c: 'ac', C: 'ac', ',': '.', 'x': '*', 'X': '*', '%': 'pct' };

  document.querySelectorAll('.ik-calculator-retro').forEach((root) => {
    const out = root.querySelector('.ik-calculator-retro__out');
    const flag = root.querySelector('.ik-calculator-retro__flag');
    const maxDigits = Math.max(4, parseInt(root.dataset.ikDigits, 10) || 10);

    let entry = '0';        // what is being typed
    let acc = null;         // left operand
    let op = null;          // pending operator
    let fresh = true;       // next digit starts a new entry
    let memory = 0;
    let error = false;

    const clean = (n) => parseFloat(Number(n).toPrecision(12));

    const show = (text) => {
      let s = String(text);
      const digits = (t) => t.replace(/[^0-9]/g, '').length;
      if (digits(s) > maxDigits) {
        const n = Number(s);
        if (Math.abs(n) >= Math.pow(10, maxDigits)) { error = true; s = 'E'; }
        else {
          const intLen = String(Math.trunc(Math.abs(n))).length;
          s = String(clean(Number(n.toFixed(Math.max(0, maxDigits - intLen)))));
        }
      }
      out.textContent = s;
      flag.textContent = (error ? 'ERR ' : '') + (memory !== 0 ? 'M ' : '') + (op ? SYM[op].replace('*', 'x') : '');
    };

    const compute = (a, b, o) => {
      if (o === '+') return a + b;
      if (o === '-') return a - b;
      if (o === '*') return a * b;
      if (o === '/') return b === 0 ? NaN : a / b;
      return b;
    };

    const current = () => (error ? 0 : Number(entry));

    const press = (k) => {
      if (error && k !== 'ac') return;
      if (/^[0-9]$/.test(k)) {
        if (fresh) { entry = k; fresh = false; }
        else if (entry.replace(/[^0-9]/g, '').length < maxDigits) entry = entry === '0' ? k : entry + k;
        show(entry);
      } else if (k === '.') {
        if (fresh) { entry = '0.'; fresh = false; }
        else if (!entry.includes('.')) entry += '.';
        show(entry);
      } else if (k === 'back') {
        if (!fresh) entry = entry.length > 1 && entry !== '-0' ? entry.slice(0, -1) : '0';
        if (entry === '-') entry = '0';
        show(entry);
      } else if (k === 'ac') {
        entry = '0'; acc = null; op = null; fresh = true; error = false;
        show(entry);
      } else if (k === 'sign') {
        if (entry !== '0') entry = entry.startsWith('-') ? entry.slice(1) : '-' + entry;
        show(entry);
      } else if (k === 'pct') {
        const v = acc !== null && (op === '+' || op === '-') ? acc * current() / 100 : current() / 100;
        entry = String(clean(v)); fresh = true;
        show(entry);
      } else if (k === 'mc') { memory = 0; show(entry); }
      else if (k === 'mr') { entry = String(memory); fresh = true; show(entry); }
      else if (k === 'm+' || k === 'm-') {
        memory = clean(memory + (k === 'm+' ? 1 : -1) * current());
        fresh = true;
        show(entry);
      } else if (SYM[k] || k === '=') {
        if (op && !fresh) {
          const r = compute(acc, current(), op);
          if (!Number.isFinite(r)) { error = true; show('E'); return; }
          acc = clean(r);
          entry = String(acc);
        } else if (!op) {
          acc = current();
        }
        fresh = true;
        op = k === '=' ? null : k;
        show(entry);
      }
    };

    root.querySelectorAll('[data-ik-key]').forEach((b) => b.addEventListener('click', () => press(b.dataset.ikKey)));

    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!(root.contains(document.activeElement) || root.matches(':hover'))) return;
      const t = e.target;
      if (t && t.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
      const k = KEYMAP[e.key] || e.key;
      if (/^[0-9]$/.test(k) || ['.', '+', '-', '*', '/', '=', 'back', 'ac', 'pct'].includes(k)) {
        e.preventDefault();
        press(k);
        const btn = root.querySelector('[data-ik-key="' + k + '"]');
        if (btn) {
          btn.classList.add('ik-calculator-retro__key--active');
          setTimeout(() => btn.classList.remove('ik-calculator-retro__key--active'), 120);
        }
      }
    });
    show(entry);
  });
})();
