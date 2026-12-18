(() => {
  'use strict';
  const KEY = 'ik:tag-chip-input';
  const SUGGESTIONS = ['night bus', 'rain', 'chips', 'mixtapes', 'window seat', 'sleepy', 'bus driver bob', 'top deck', 'neon', 'late reply', 'rainy day', 'snacks', 'sunrise'];
  const START = ['night bus', 'sleepy', 'window seat', 'top deck', 'sunrise'];

  document.querySelectorAll('.ik-tag-chip-input').forEach((root, inst) => {
    const box = root.querySelector('.ik-tag-chip-input__box');
    const chips = root.querySelector('.ik-tag-chip-input__chips');
    const field = root.querySelector('.ik-tag-chip-input__field');
    const suggest = root.querySelector('.ik-tag-chip-input__suggest');
    const help = root.querySelector('.ik-tag-chip-input__help');
    const max = parseInt(root.dataset.ikMax, 10) || 8;
    const HELP = help ? help.textContent : '';
    const sid = `${field.id || 'tci'}-${inst}-list`;
    suggest.id = sid;
    field.setAttribute('aria-controls', sid);
    field.setAttribute('aria-autocomplete', 'list');
    let tags = [];
    let active = -1;

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      tags = Array.isArray(saved) ? saved.filter((t) => typeof t === 'string').slice(0, max) : START.slice();
    } catch (err) { tags = START.slice(); }

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tags)); } catch (err) { /* ignore */ } };
    const say = (msg, warn) => {
      help.textContent = msg || HELP;
      help.classList.toggle('is-warn', Boolean(warn));
    };

    const render = () => {
      chips.textContent = '';
      tags.forEach((t) => {
        const li = document.createElement('li');
        li.className = 'ik-tag-chip-input__chip';
        li.dataset.tag = t;
        li.appendChild(document.createTextNode(t));
        const x = document.createElement('button');
        x.type = 'button';
        x.className = 'ik-tag-chip-input__x';
        x.textContent = 'x';
        x.setAttribute('aria-label', `Remove tag ${t}`);
        x.addEventListener('click', (e) => { e.stopPropagation(); remove(t); field.focus(); });
        li.appendChild(x);
        chips.appendChild(li);
      });
    };

    const remove = (t) => {
      tags = tags.filter((x) => x !== t);
      render(); save(); say(`Removed "${t}".`);
    };

    const add = (raw) => {
      const t = raw.trim().replace(/\s+/g, ' ').replace(/^#/, '').toLowerCase().slice(0, 24);
      if (!t) return false;
      if (tags.includes(t)) {
        const chip = [...chips.children].find((c) => c.dataset.tag === t);
        if (chip) { chip.classList.remove('is-shake'); void chip.offsetWidth; chip.classList.add('is-shake'); }
        say(`"${t}" is already there.`, true);
        return false;
      }
      if (tags.length >= max) { say(`That's ${max} tags. Remove one first.`, true); return false; }
      tags.push(t);
      render(); save(); say(`Added "${t}". ${max - tags.length} left.`);
      return true;
    };

    const hide = () => { suggest.hidden = true; active = -1; field.removeAttribute('aria-activedescendant'); field.setAttribute('aria-expanded', 'false'); };
    const showSuggest = () => {
      const q = field.value.trim().toLowerCase();
      const hits = SUGGESTIONS.filter((s) => !tags.includes(s) && (!q || s.includes(q))).slice(0, 5);
      suggest.textContent = '';
      if (!q || !hits.length) { hide(); return; }
      hits.forEach((s, i) => {
        const li = document.createElement('li');
        li.className = 'ik-tag-chip-input__option';
        li.id = `${sid}-${i}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', 'false');
        li.textContent = s;
        li.addEventListener('mousedown', (e) => { e.preventDefault(); add(s); field.value = ''; hide(); });
        suggest.appendChild(li);
      });
      suggest.hidden = false;
      active = -1;
      field.setAttribute('aria-expanded', 'true');
    };
    const mark = (i) => {
      const opts = [...suggest.children];
      active = (i + opts.length) % opts.length;
      opts.forEach((o, n) => o.setAttribute('aria-selected', n === active ? 'true' : 'false'));
      field.setAttribute('aria-activedescendant', opts[active].id);
    };

    field.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' && !suggest.hidden) { e.preventDefault(); mark(active + 1); return; }
      if (e.key === 'ArrowUp' && !suggest.hidden) { e.preventDefault(); mark(active - 1); return; }
      if (e.key === 'Escape') { hide(); return; }
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const opt = !suggest.hidden && active >= 0 ? suggest.children[active].textContent : field.value;
        if (add(opt) || !opt.trim()) field.value = '';
        hide();
      } else if (e.key === 'Backspace' && !field.value && tags.length) {
        remove(tags[tags.length - 1]);
      }
    });
    field.addEventListener('input', () => {
      if (field.value.includes(',')) {
        field.value.split(',').slice(0, -1).forEach(add);
        field.value = field.value.split(',').pop();
      }
      showSuggest();
    });
    field.addEventListener('blur', () => { if (field.value.trim() && add(field.value)) field.value = ''; hide(); });
    box.addEventListener('click', () => field.focus());
    root.querySelectorAll('.ik-tag-chip-input__pop').forEach((b) => b.addEventListener('click', () => add(b.textContent)));

    render();
    hide();
  });
})();
