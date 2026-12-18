(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-version-status-line').forEach((root) => {
    const part = (p) => root.querySelector(`[data-part="${p}"]`);
    const server = part('server'), client = part('client'), uptime = part('uptime');
    const btn = root.querySelector('.ik-version-status-line__btn');
    const msg = root.querySelector('.ik-version-status-line__msg');
    const clientLed = client.closest('.ik-version-status-line__cell').querySelector('.ik-version-status-line__led');
    const bump = (v) => {
      const bits = v.replace('v', '').split('.').map(Number);
      bits[2] += 1;
      return `v${bits.join('.')}`;
    };
    let pending = false, seconds = 4 * 3600 + 17 * 60 + 9;

    const draw = () => {
      uptime.textContent = `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
    };
    draw();
    // the counter ticks once a second; with reduced motion it updates once a minute instead
    setInterval(() => { seconds += reduce ? 60 : 1; draw(); }, reduce ? 60000 : 1000);

    btn.addEventListener('click', () => {
      if (pending) {
        client.textContent = bump(client.textContent);
        clientLed.classList.remove('ik-version-status-line__led--warn');
        clientLed.classList.add('ik-version-status-line__led--ok');
        btn.textContent = 'check for updates';
        msg.textContent = `client updated to ${client.textContent}. all systems humming.`;
        pending = false;
        return;
      }
      btn.disabled = true;
      msg.textContent = 'asking the server...';
      setTimeout(() => {
        btn.disabled = false;
        pending = true;
        clientLed.classList.remove('ik-version-status-line__led--ok');
        clientLed.classList.add('ik-version-status-line__led--warn');
        btn.textContent = `install ${bump(client.textContent)}`;
        msg.textContent = `a newer client is ready (${bump(client.textContent)}). server ${server.textContent} is current.`;
      }, 900);
    });
  });
})();
