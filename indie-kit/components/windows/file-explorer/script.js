(() => {
  'use strict';

  // The demo folder tree. A real site would list its own pages and downloads.
  const TREE = {
    name: 'Fernwick',
    kids: [
      { name: 'Pictures', kids: [
        { name: 'Beach trip 2002', kids: [
          { name: 'sandcastle.jpg', kind: 'img', size: '84 KB', date: '14 Jul 2002' },
          { name: 'seagull-attack.jpg', kind: 'img', size: '61 KB', date: '14 Jul 2002' }
        ] },
        { name: 'cat-in-box.jpg', kind: 'img', size: '120 KB', date: '2 Feb 2003' },
        { name: 'me-with-new-haircut.jpg', kind: 'img', size: '97 KB', date: '9 Sep 2003' },
        { name: 'sunset-from-roof.jpg', kind: 'img', size: '210 KB', date: '1 Oct 2003' }
      ] },
      { name: 'Music', kids: [
        { name: 'rainy-bus-ride.mid', kind: 'snd', size: '12 KB', date: '3 Mar 2003' },
        { name: 'tiny-waltz.mid', kind: 'snd', size: '9 KB', date: '4 Mar 2003' },
        { name: 'mixtape-notes.txt', kind: 'txt', size: '2 KB', date: '5 Mar 2003' }
      ] },
      { name: 'Homepage', kids: [
        { name: 'index.html', kind: 'web', size: '6 KB', date: '11 Nov 2003' },
        { name: 'guestbook.html', kind: 'web', size: '4 KB', date: '2 Nov 2003' },
        { name: 'links.html', kind: 'web', size: '5 KB', date: '30 Oct 2003' },
        { name: 'under-construction.gif', kind: 'img', size: '18 KB', date: '1 Jan 2003' }
      ] },
      { name: 'Diary', kids: [
        { name: 'april.txt', kind: 'txt', size: '3 KB', date: '30 Apr 2003' },
        { name: 'may.txt', kind: 'txt', size: '5 KB', date: '31 May 2003' },
        { name: 'do-not-read.txt', kind: 'txt', size: '1 KB', date: '1 Jun 2003' }
      ] },
      { name: 'readme-first.txt', kind: 'txt', size: '1 KB', date: '1 Jan 2003' },
      { name: 'todo-list.txt', kind: 'txt', size: '1 KB', date: '8 Nov 2003' },
      { name: 'webring-badge.gif', kind: 'img', size: '6 KB', date: '3 Oct 2003' }
    ]
  };

  document.querySelectorAll('.ik-file-explorer').forEach((root) => {
    const q = (s) => root.querySelector('.ik-file-explorer__' + s);
    const treeEl = q('tree');
    const pane = q('pane');
    const addr = q('address');
    const count = q('count');
    const info = q('info');
    const backBtn = root.querySelector('[data-ik-nav="back"]');
    const upBtn = root.querySelector('[data-ik-nav="up"]');
    const viewBtns = [...root.querySelectorAll('[data-ik-view-btn]')];
    if (!treeEl || !pane) return;

    const walk = (node, parent, path) => {
      node.parent = parent;
      node.path = path;
      (node.kids || []).forEach((k) => walk(k, node, path + '/' + k.name));
    };
    walk(TREE, null, '/' + TREE.name);

    let view = root.dataset.ikView === 'list' ? 'list' : 'icons';
    let current = TREE;
    let selected = null;
    const history = [];
    const isDir = (n) => !!n.kids;
    const make = (tag, cls, text) => {
      const el = document.createElement(tag);
      el.className = 'ik-file-explorer__' + cls;
      if (text) el.textContent = text;
      return el;
    };
    const icon = (n) => make('span', isDir(n) ? 'ico' : 'ico ik-file-explorer__ico--file ik-file-explorer__ico--' + n.kind);

    const drawTree = () => {
      treeEl.textContent = '';
      const add = (node, depth) => {
        const b = make('button', 'node');
        b.type = 'button';
        b.style.paddingLeft = 4 + depth * 12 + 'px';
        b.appendChild(icon(node));
        b.appendChild(document.createTextNode(node.name));
        if (node === current) { b.classList.add('ik-file-explorer__node--on'); b.setAttribute('aria-current', 'true'); }
        b.addEventListener('click', () => open(node, true));
        treeEl.appendChild(b);
        if (isAncestor(node, current)) (node.kids || []).filter(isDir).forEach((k) => add(k, depth + 1));
      };
      add(TREE, 0);
    };
    const isAncestor = (a, b) => { for (let n = b; n; n = n.parent) if (n === a) return true; return false; };

    const select = (n, el) => {
      selected = n;
      pane.querySelectorAll('.ik-file-explorer__item').forEach((i) => i.setAttribute('aria-selected', String(i === el)));
      info.textContent = isDir(n) ? n.name + ' - folder, ' + n.kids.length + ' items' : n.name + ' - ' + n.size + ', ' + n.date;
    };

    const drawPane = () => {
      pane.textContent = '';
      pane.className = 'ik-file-explorer__pane ik-file-explorer__pane--' + view;
      const kids = [...current.kids].sort((a, b) => (isDir(b) - isDir(a)) || a.name.localeCompare(b.name));
      kids.forEach((n) => {
        const b = make('button', 'item');
        b.type = 'button';
        b.setAttribute('role', 'option');
        b.setAttribute('aria-selected', 'false');
        b.appendChild(icon(n));
        b.appendChild(make('span', 'label', n.name));
        b.appendChild(make('span', 'meta', isDir(n) ? 'Folder' : n.size));
        b.appendChild(make('span', 'meta', n.date || ''));
        b.addEventListener('click', () => select(n, b));
        b.addEventListener('dblclick', () => { if (isDir(n)) open(n, true); else info.textContent = n.name + ' would open here. This is only a demo.'; });
        b.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); if (isDir(n)) open(n, true); else select(n, b); }
        });
        pane.appendChild(b);
      });
      count.textContent = kids.length + ' items';
    };

    const open = (node, push) => {
      if (push && node !== current) history.push(current);
      current = node;
      selected = null;
      addr.textContent = node.path;
      info.textContent = 'Double-click a folder to open it.';
      backBtn.disabled = history.length === 0;
      upBtn.disabled = !node.parent;
      drawTree();
      drawPane();
    };
    const setView = (v) => {
      view = v;
      viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikViewBtn === v)));
      drawPane();
    };

    backBtn.addEventListener('click', () => { if (history.length) open(history.pop(), false); });
    upBtn.addEventListener('click', () => { if (current.parent) open(current.parent, true); });
    viewBtns.forEach((b) => b.addEventListener('click', () => setView(b.dataset.ikViewBtn)));
    setView(view);
    open(TREE, false);
  });
})();
