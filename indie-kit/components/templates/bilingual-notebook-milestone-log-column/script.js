(() => {
  'use strict';
  const KEY = 'ik:bilingual-notebook-milestone-log-column';
  document.querySelectorAll('.ik-bilingual-notebook-milestone-log-column').forEach((root) => {
    const q = (s) => root.querySelector(s);
    // daily word: one entry from the owner-edited list, chosen by day
    const list = (q('[data-ik-words]').textContent || '').split('|').map((s) => s.trim()).filter(Boolean);
    const day = Math.floor(Date.now() / 86400000);
    q('[data-ik-word]').textContent = list.length ? list[day % list.length] : '…';

    // view counter and milestone log
    const views = q('[data-ik-views]');
    const body = q('[data-ik-ms]');
    let n = 10482;
    try { const s = parseInt(localStorage.getItem(KEY), 10); if (!Number.isNaN(s)) n = s; } catch (e) { /* ignore */ }
    const fmt = (v) => v.toLocaleString('en-US');
    const render = () => { views.textContent = fmt(n); };
    q('[data-ik-bump]').addEventListener('click', () => {
      n += 1;
      render();
      try { localStorage.setItem(KEY, String(n)); } catch (e) { /* ignore */ }
      if (n % 500 === 0 || n % 1000 === 0) {
        const d = new Date();
        const stamp = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
        const tr = document.createElement('tr');
        [fmt(n), stamp].forEach((t) => { const td = document.createElement('td'); td.textContent = t; tr.appendChild(td); });
        body.appendChild(tr);
      }
    });
    render();

    // quiz
    const form = q('[data-ik-quiz]');
    const out = q('[data-ik-result]');
    const results = {
      aa: 'あなたは「朝いちばんの郵便屋さん」タイプ!',
      ab: 'あなたは「こしかけ名人のおばあちゃん」タイプ!',
      ba: 'あなたは「屋台の焼きいも屋さん」タイプ!',
      bb: 'あなたは「昼寝する猫」タイプ。町の宝です。'
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const a = form.querySelector('input[name=q1]:checked');
      const b = form.querySelector('input[name=q2]:checked');
      out.textContent = a && b ? results[a.value + b.value] : 'ぜんぶ選んでね。';
    });
    const hint = out.innerHTML;
    form.addEventListener('reset', () => { out.innerHTML = hint; });

    // webring
    const ring = ['雲のはしっこ', 'ねこ島ノート', '駅前メモ帳', 'よもぎノート', '星くずの郵便局'];
    let i = 0;
    const name = q('[data-ik-ringname]');
    const show = (k) => { i = (k + ring.length) % ring.length; name.textContent = ring[i]; };
    q('[data-ik-rprev]').addEventListener('click', () => show(i - 1));
    q('[data-ik-rnext]').addEventListener('click', () => show(i + 1));
    q('[data-ik-rrand]').addEventListener('click', () => show(Math.floor(Math.random() * ring.length)));
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });
})();
