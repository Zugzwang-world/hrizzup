(() => {
  'use strict';
  const KEY = 'ik:tic-tac-toe';
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

  const winnerOf = (b) => {
    for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { who: b[l[0]], line: l };
    return null;
  };
  // Minimax: returns a score for the player 'O' (the bot) from the board.
  const minimax = (b, turn, depth) => {
    const w = winnerOf(b);
    if (w) return w.who === 'O' ? 10 - depth : depth - 10;
    if (b.every(Boolean)) return 0;
    let best = turn === 'O' ? -99 : 99;
    for (let i = 0; i < 9; i += 1) {
      if (b[i]) continue;
      b[i] = turn;
      const sc = minimax(b, turn === 'O' ? 'X' : 'O', depth + 1);
      b[i] = null;
      best = turn === 'O' ? Math.max(best, sc) : Math.min(best, sc);
    }
    return best;
  };
  const smartMove = (b) => {
    let bestSc = -99;
    let moves = [];
    for (let i = 0; i < 9; i += 1) {
      if (b[i]) continue;
      b[i] = 'O';
      const sc = minimax(b, 'X', 1);
      b[i] = null;
      if (sc > bestSc) { bestSc = sc; moves = [i]; } else if (sc === bestSc) moves.push(i);
    }
    return moves[Math.floor(Math.random() * moves.length)];
  };
  const sillyMove = (b) => {
    const free = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    return free[Math.floor(Math.random() * free.length)];
  };

  document.querySelectorAll('.ik-tic-tac-toe').forEach((root) => {
    const cells = [...root.querySelectorAll('.ik-tic-tac-toe__cell')];
    const status = root.querySelector('.ik-tic-tac-toe__status');
    const modeBtns = [...root.querySelectorAll('[data-mode]')];
    const tallyEls = { X: root.querySelector('.ik-tic-tac-toe__x'), O: root.querySelector('.ik-tic-tac-toe__o'), D: root.querySelector('.ik-tic-tac-toe__d') };
    let tally = { X: 0, O: 0, D: 0, mode: 'smart' };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved.X === 'number') tally = Object.assign(tally, saved);
    } catch (err) { /* ignore */ }
    let board;
    let turn;
    let over;
    let starter = 'X';
    let botTimer = 0;

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tally)); } catch (err) { /* ignore */ } };
    const showTally = () => { Object.keys(tallyEls).forEach((k) => { tallyEls[k].textContent = String(tally[k]); }); };
    const showModes = () => { modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === tally.mode))); };
    const name = (p) => (tally.mode === 'two' ? `Player ${p}` : p === 'X' ? 'You' : 'The bot');
    const cellLabel = (i) => `Row ${Math.floor(i / 3) + 1} column ${(i % 3) + 1}, ${board[i] ? board[i] : 'empty'}`;

    const render = () => {
      cells.forEach((c, i) => {
        if (board[i]) c.dataset.mark = board[i]; else delete c.dataset.mark;
        c.disabled = over || !!board[i];
        c.setAttribute('aria-label', cellLabel(i));
      });
    };
    const newGame = () => {
      clearTimeout(botTimer);
      board = Array(9).fill(null);
      over = false;
      starter = starter === 'X' ? 'O' : 'X';
      if (tally.mode !== 'two') starter = starter; // bot may open
      turn = starter;
      cells.forEach((c) => c.classList.remove('is-win'));
      render();
      status.textContent = turn === 'X' ? (tally.mode === 'two' ? 'Player X starts.' : 'Your move, X.') : (tally.mode === 'two' ? 'Player O starts.' : 'The bot opens.');
      maybeBot();
    };
    const finish = () => {
      const w = winnerOf(board);
      if (w) {
        over = true;
        tally[w.who] += 1;
        w.line.forEach((i) => cells[i].classList.add('is-win'));
        status.textContent = `${name(w.who)} ${w.who === 'X' && tally.mode !== 'two' ? 'win!' : 'wins!'}`;
      } else if (board.every(Boolean)) {
        over = true;
        tally.D += 1;
        status.textContent = 'A draw. Everybody wins (nobody wins).';
      } else {
        turn = turn === 'X' ? 'O' : 'X';
        status.textContent = tally.mode === 'two' ? `Player ${turn}'s move.` : (turn === 'X' ? 'Your move, X.' : 'The bot is thinking...');
      }
      showTally();
      save();
      render();
      if (!over) maybeBot();
    };
    function maybeBot() {
      if (over || tally.mode === 'two' || turn !== 'O') return;
      status.textContent = 'The bot is thinking...';
      botTimer = setTimeout(() => {
        const i = tally.mode === 'smart' ? smartMove(board) : sillyMove(board);
        board[i] = 'O';
        finish();
      }, 450);
    }

    cells.forEach((c, i) => c.addEventListener('click', () => {
      if (over || board[i] || (tally.mode !== 'two' && turn !== 'X')) return;
      board[i] = turn;
      finish();
    }));
    modeBtns.forEach((b) => b.addEventListener('click', () => {
      tally.mode = b.dataset.mode;
      showModes();
      starter = 'O';
      save();
      newGame();
    }));
    root.querySelector('.ik-tic-tac-toe__again').addEventListener('click', newGame);
    root.querySelector('.ik-tic-tac-toe__wipe').addEventListener('click', () => { tally.X = 0; tally.O = 0; tally.D = 0; showTally(); save(); });

    showTally();
    showModes();
    starter = 'O';
    newGame();
  });
})();
