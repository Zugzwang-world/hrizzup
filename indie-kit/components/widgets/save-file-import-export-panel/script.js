(() => {
  'use strict';
  const KEY = 'ik:save-file-import-export-panel';
  const MAX_LEN = 120;

  const clean = (lines, max) => {
    const seen = new Set();
    const out = [];
    lines.forEach((raw) => {
      const line = String(raw).trim().slice(0, MAX_LEN);
      if (line && !seen.has(line)) { seen.add(line); out.push(line); }
    });
    return out.slice(0, max);
  };
  const toBase64 = (text) => {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  };
  const fromBase64 = (b64) => {
    const bin = atob(b64.trim());
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  };
  // Accepts our JSON, a bare JSON array, or plain text with one address per line.
  const parse = (text) => {
    const t = text.trim();
    if (t.startsWith('{') || t.startsWith('[')) {
      const data = JSON.parse(t);
      const list = Array.isArray(data) ? data : data.links;
      if (!Array.isArray(list)) throw new Error('no list inside');
      return list.map(String);
    }
    return t.split(/\r?\n/);
  };

  document.querySelectorAll('.ik-save-file-import-export-panel').forEach((root) => {
    const max = parseInt(root.dataset.ikMax, 10) || 200;
    const area = root.querySelector('[data-ik-area]');
    const msg = root.querySelector('[data-ik-msg]');
    const count = root.querySelector('[data-ik-count]');
    const file = root.querySelector('input[type="file"]');
    const str = root.querySelector('[data-ik-string]');
    const merge = root.querySelector('[data-ik-merge]');
    const delBtn = root.querySelector('[data-ik-act="delete"]');
    const delLabel = root.querySelector('[data-ik-delete-label]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let saved = null;
    let armTimer = 0;

    try { saved = localStorage.getItem(KEY); } catch (err) { saved = null; }
    if (saved !== null) area.value = saved;
    let savedList = clean(area.value.split('\n'), max);

    const buffer = () => clean(area.value.split('\n'), max);
    const plural = (n) => `${n} link${n === 1 ? '' : 's'}`;
    const refresh = () => {
      const list = buffer();
      count.textContent = plural(list.length);
      root.dataset.ikDirty = String(list.join('\n') !== savedList.join('\n'));
    };
    const say = (text) => {
      msg.textContent = text.toUpperCase();
      if (!reduce.matches) {
        root.dataset.ikFlash = 'false';
        void root.offsetWidth;
        root.dataset.ikFlash = 'true';
      }
    };
    const put = (list) => { area.value = list.join('\n'); };
    const persist = () => {
      savedList = buffer();
      try { localStorage.setItem(KEY, savedList.join('\n')); } catch (err) { /* private mode: still works this visit */ }
      refresh();
    };
    const take = (incoming, label) => {
      const list = merge.checked ? clean([...buffer(), ...incoming], max) : clean(incoming, max);
      put(list);
      persist();
      say(`${label}: ${plural(list.length)} now saved.`);
    };
    const disarm = () => {
      clearTimeout(armTimer);
      delBtn.dataset.ikArmed = 'false';
      delLabel.textContent = 'Delete';
    };

    area.addEventListener('input', refresh);

    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (!f) return;
      if (f.size > 200000) { say('That file is too big (200 KB limit).'); file.value = ''; return; }
      f.text().then((text) => {
        try { take(parse(text), `Imported ${f.name.slice(0, 24)}`); } catch (err) { say('Could not read that file. Try a .txt with one address per line.'); }
      }).catch(() => say('The file could not be opened.'));
      file.value = '';
    });

    const actions = {
      import: () => { disarm(); file.click(); },
      export: () => {
        disarm();
        const list = buffer();
        const body = JSON.stringify({ kit: 'link-pocket', version: 1, links: list }, null, 2);
        const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = url; a.download = 'link-pocket.json';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        say(`Exported ${plural(list.length)} to link-pocket.json.`);
      },
      select: () => { disarm(); area.focus(); area.select(); say('Whole list selected. Copy it with ctrl+c.'); },
      delete: () => {
        if (delBtn.dataset.ikArmed !== 'true') {
          delBtn.dataset.ikArmed = 'true';
          delLabel.textContent = 'Sure?';
          say('Press Delete again within 4 seconds to wipe the list.');
          armTimer = setTimeout(disarm, 4000);
          return;
        }
        disarm(); put([]); persist(); say('Memory unit wiped. Nothing left.');
      },
      save: () => { disarm(); persist(); say(`Saved ${plural(savedList.length)} to this browser.`); },
      'make-string': () => {
        disarm();
        const s = toBase64(JSON.stringify({ links: buffer() }));
        str.value = s; str.select();
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).catch(() => {});
        say('Save string made. Keep it somewhere safe.');
      },
      'load-string': () => {
        disarm();
        if (!str.value.trim()) { say('Paste a save string first.'); return; }
        try { take(parse(fromBase64(str.value)), 'Loaded string'); } catch (err) { say('That string did not decode. Was it cut off?'); }
      }
    };
    root.querySelectorAll('[data-ik-act]').forEach((btn) => {
      btn.addEventListener('click', () => actions[btn.dataset.ikAct]());
    });

    refresh();
    say(`Ready. ${plural(buffer().length)} in buffer.`);
  });
})();
