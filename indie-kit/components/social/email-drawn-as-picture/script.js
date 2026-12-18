(() => {
  'use strict';

  document.querySelectorAll('.ik-email-drawn-as-picture').forEach((root) => {
    const canvas = root.querySelector('.ik-email-drawn-as-picture__canvas');
    const status = root.querySelector('[data-ik-status]');
    const copyBtn = root.querySelector('[data-ik-copy]');
    const openBtn = root.querySelector('[data-ik-open]');
    if (!canvas || !canvas.getContext) return;

    // The address only exists here in two pieces and is joined on demand,
    // so it never appears as one string in the page source.
    const user = root.dataset.ikUser || 'hello';
    const host = root.dataset.ikHost || 'example.example';
    const address = () => `${user}@${host}`;
    const style = getComputedStyle(root);
    const ink = style.getPropertyValue('--ik-ink').trim() || '#1d2b4a';
    const accent = style.getPropertyValue('--ik-stamp').trim() || '#b53a2c';

    // Small deterministic wobble so every letter sits a little differently.
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = 560;
      const h = 110;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      seed = 7;

      const text = address();
      let size = 46;
      ctx.font = `bold ${size}px "Courier New", Courier, monospace`;
      while (ctx.measureText(text).width > w - 60 && size > 18) {
        size -= 2;
        ctx.font = `bold ${size}px "Courier New", Courier, monospace`;
      }
      const step = ctx.measureText('m').width;
      const startX = (w - step * text.length) / 2;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = ink;
      [...text].forEach((ch, i) => {
        ctx.save();
        ctx.translate(startX + i * step + step / 2, h / 2 + (rnd() - 0.5) * 5);
        ctx.rotate((rnd() - 0.5) * 0.12);
        ctx.textAlign = 'center';
        ctx.globalAlpha = 0.82 + rnd() * 0.18;
        ctx.fillText(ch, 0, 0);
        ctx.restore();
      });
      // a crooked underline and a few ink specks, like a rubber stamp
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(startX, h - 22);
      for (let x = startX; x <= w - startX; x += 12) ctx.lineTo(x, h - 22 + Math.sin(x / 9) * 2);
      ctx.stroke();
      ctx.fillStyle = ink;
      for (let i = 0; i < 40; i += 1) ctx.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
      ctx.globalAlpha = 1;
    };

    const say = (msg) => { if (status) status.textContent = msg; };

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const done = () => say('Copied. Paste it into your mail app and say hi.');
        const fail = () => say('Could not copy here. Use "Open mail app" instead.');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(address()).then(done, fail);
        } else {
          fail();
        }
      });
    }
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        say('Opening your mail app (demo address, nothing will arrive).');
        window.location.href = `mailto:${address()}`;
      });
    }
    draw();
  });
})();
