(() => {
  'use strict';
  const KEY = 'ik:unicode-fancy-site-title';

  const range = (base) => (ch) => String.fromCodePoint(base + ch.charCodeAt(0) - 97);
  const SMALL = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ';
  // Each style turns one lowercase letter a-z into its decorated twin.
  const STYLES = {
    script: range(0x1d4ea),
    fraktur: range(0x1d586),
    double: range(0x1d552),
    circled: range(0x24d0),
    wide: range(0xff41),
    smallcaps: (ch) => SMALL[ch.charCodeAt(0) - 97]
  };

  const convert = (text, style) => {
    const fn = STYLES[style] || STYLES.script;
    return [...text.toLowerCase()].map((ch) => (ch >= 'a' && ch <= 'z' ? fn(ch) : ch)).join('');
  };

  document.querySelectorAll('.ik-unicode-fancy-site-title').forEach((root) => {
    const target = root.querySelector('[data-ik-fancy]');
    const chips = [...root.querySelectorAll('[data-ik-pick]')];
    if (!target) return;
    const name = root.dataset.ikName || target.textContent;
    let style = root.dataset.ikStyle || 'script';
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && STYLES[saved]) style = saved;
    } catch (err) { /* storage unavailable */ }

    const show = () => {
      target.textContent = convert(name, style);
      chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.ikPick === style)));
    };
    chips.forEach((chip) => chip.addEventListener('click', () => {
      style = chip.dataset.ikPick;
      show();
      try { localStorage.setItem(KEY, style); } catch (err) { /* ignore */ }
    }));
    show();
  });
})();
