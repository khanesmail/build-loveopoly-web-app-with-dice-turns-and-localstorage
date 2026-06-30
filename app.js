// Loveopoly MVP - All in-browser logic
(function() {
  'use strict';

  // ----- Static board model -----
  const BOARD = [
    { id: 0, type: 'start', name: 'Start' },
    { id: 1, type: 'property', name: 'Rose Lane', price: 60, color: '#e11d48' },
    { id: 2, type: 'property', name: 'Heart Avenue', price: 60, color: '#ec4899' },
    { id: 3, type: 'property', name: "Cupid's Corner", price: 100, color: '#8b5cf6' },
    { id: 4, type: 'property', name: 'Honeymoon Way', price: 100, color: '#06b6d4' },
    { id: 5, type: 'property', name: 'Bliss Boulevard', price: 120, color: '#16a34a' },
    { id: 6, type: 'property', name: 'Serenade Street', price: 140, color: '#22c55e' },
    { id: 7, type: 'property', name: 'Harmony Heights', price: 140, color: '#84cc16' },
    { id: 8, type: 'property', name: 'Affection Alley', price: 160, color: '#f59e0b' },
    { id: 9, type: 'property', name: 'Devotion Drive', price: 180, color: '#f97316' },
    { id: 10, type: 'property', name: 'Passion Place', price: 200, color: '#ef4444' },
    { id: 11, type: 'property', name: 'Eternity Estate', price: 220, color: '#f43f5e' }
  ];

  const STORAGE_KEY = 'loveopoly.state.v1';

  // ----- Game state (dynamic) -----
  let state = {
    players: [
      { id: 0, name: 'Player 1', color: '#e74c3c', position: 0 },
      { id: 1, name: 'Player 2', color: '#3498db', position: 0 }
    ],
    currentPlayerIndex: 0,
    owners: {}, // property index -> playerId
    lastRoll: null, // [d1, d2]
    message: ''
  };

  // ----- Utility helpers -----
  function clampPosition(pos) {
    if (typeof pos !== 'number' || !isFinite(pos)) return 0;
    pos = Math.floor(pos);
    const len = BOARD.length;
    while (pos < 0) pos += len;
    return pos % len;
  }

  function safeWriteStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn('Failed to save game state:', e);
      state.message = 'Save failed (storage quota?). Progress may not persist.';
      return false;
    }
  }

  function safeReadStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      console.warn('Failed to load game state:', e);
      return null;
    }
  }

  // ----- Persistence -----
  function saveGameState() {
    const payload = {
      players: state.players.map(p => ({ id: p.id, name: p.name, color: p.color, position: clampPosition(p.position) })),
      currentPlayerIndex: Math.max(0, Math.min(state.currentPlayerIndex, state.players.length - 1)),
      owners: state.owners,
      lastRoll: Array.isArray(state.lastRoll) && state.lastRoll.length === 2 ? [state.lastRoll[0], state.lastRoll[1]] : null
    };
    safeWriteStorage(STORAGE_KEY, payload);
  }

  function loadGameState() {
    const saved = safeReadStorage(STORAGE_KEY);
    if (!saved) return null;
    // Shape validation
    if (!Array.isArray(saved.players) || typeof saved.currentPlayerIndex !== 'number' || typeof saved.owners !== 'object') {
      return null;
    }
    const players = saved.players
      .filter(p => p && typeof p.id === 'number' && typeof p.name === 'string' && typeof p.color === 'string')
      .map(p => ({ id: p.id, name: p.name, color: p.color, position: clampPosition(p.position || 0) }));
    if (players.length !== 2) return null; // MVP strictly two players

    const owners = {};
    for (let i = 1; i < BOARD.length; i++) {
      const v = saved.owners[i];
      owners[i] = (v === 0 || v === 1) ? v : null;
    }

    let lastRoll = null;
    if (Array.isArray(saved.lastRoll) && saved.lastRoll.length === 2) {
      const a = Math.floor(+saved.lastRoll[0]);
      const b = Math.floor(+saved.lastRoll[1]);
      if (a >= 1 && a <= 6 && b >= 1 && b <= 6) lastRoll = [a, b];
    }

    return {
      players,
      currentPlayerIndex: Math.max(0, Math.min(saved.currentPlayerIndex, players.length - 1)),
      owners,
      lastRoll
    };
  }

  function hydrateFromState(saved) {
    if (!saved) return false;
    state.players = saved.players;
    state.currentPlayerIndex = saved.currentPlayerIndex;
    state.owners = saved.owners || {};
    state.lastRoll = saved.lastRoll || null;
    state.message = '';
    return true;
  }

  function initNewGame() {
    state.players = [
      { id: 0, name: 'Player 1', color: '#e74c3c', position: 0 },
      { id: 1, name: 'Player 2', color: '#3498db', position: 0 }
    ];
    state.currentPlayerIndex = 0;
    state.owners = {};
    for (let i = 1; i < BOARD.length; i++) state.owners[i] = null;
    state.lastRoll = null;
    state.message = '';
  }

  // ----- Core actions -----
  function rollDice() {
    if (state.lastRoll !== null) return; // one roll per turn
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    state.lastRoll = [d1, d2];
    moveCurrentPlayer(d1 + d2);
    render();
    saveGameState();
  }

  function moveCurrentPlayer(steps) {
    const p = state.players[state.currentPlayerIndex];
    p.position = clampPosition((p.position || 0) + Math.floor(steps));
  }

  function buyProperty() {
    const p = state.players[state.currentPlayerIndex];
    const tile = BOARD[p.position];
    if (!tile || tile.type !== 'property') return;
    const idx = tile.id;
    if (state.owners[idx] != null) return; // already owned
    state.owners[idx] = p.id;
    render();
    saveGameState();
  }

  function passTurn() {
    state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    state.lastRoll = null;
    render();
    saveGameState();
  }

  function resetGame() {
    const ok = window.confirm('Reset game? This will clear local progress.');
    if (!ok) return;
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    initNewGame();
    render();
    saveGameState();
  }

  // ----- Rendering -----
  function ownedCounts() {
    const counts = { 0: 0, 1: 0 };
    for (let i = 1; i < BOARD.length; i++) {
      const o = state.owners[i];
      if (o === 0 || o === 1) counts[o]++;
    }
    return counts;
  }

  function renderBoard() {
    const boardEl = document.getElementById('board');
    if (!boardEl) return;
    boardEl.innerHTML = '';

    BOARD.forEach(tile => {
      const el = document.createElement('div');
      el.className = `tile ${tile.type}`;
      el.dataset.id = tile.id;

      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = tile.name;
      el.appendChild(name);

      if (tile.type === 'property') {
        const price = document.createElement('div');
        price.className = 'price';
        price.textContent = `$${tile.price}`;
        el.appendChild(price);

        const ownerId = state.owners[tile.id];
        const owner = document.createElement('div');
        owner.className = 'owner-badge';
        if (ownerId === 0 || ownerId === 1) {
          const ownerPlayer = state.players.find(p => p.id === ownerId);
          owner.style.borderColor = ownerPlayer.color;
          owner.style.background = 'rgba(255,255,255,0.08)';
          owner.textContent = ownerPlayer ? `${ownerPlayer.name}` : 'Owned';
        } else {
          owner.textContent = 'Unowned';
        }
        el.appendChild(owner);

        // color stripe for property
        const stripe = document.createElement('div');
        stripe.style.position = 'absolute';
        stripe.style.left = '8px';
        stripe.style.right = '8px';
        stripe.style.bottom = '34px';
        stripe.style.height = '6px';
        stripe.style.borderRadius = '6px';
        stripe.style.background = tile.color;
        stripe.style.opacity = '0.65';
        el.appendChild(stripe);
      }

      const tokens = document.createElement('div');
      tokens.className = 'tokens';
      state.players.forEach(pl => {
        if (clampPosition(pl.position) === tile.id) {
          const t = document.createElement('div');
          t.className = 'token';
          t.style.background = pl.color;
          const i = document.createElement('span');
          i.className = 'initial';
          i.textContent = pl.id === 0 ? '1' : '2';
          t.appendChild(i);
          tokens.appendChild(t);
        }
      });
      el.appendChild(tokens);

      boardEl.appendChild(el);
    });
  }

  function renderStatus() {
    const current = state.players[state.currentPlayerIndex];
    const counts = ownedCounts();

    const curEl = document.getElementById('current-player');
    curEl.innerHTML = `<span class="badge" style="background:${current.color}"></span>${current.name}`;

    const last = document.getElementById('last-roll');
    if (Array.isArray(state.lastRoll)) {
      const [a, b] = state.lastRoll;
      last.textContent = `${a} + ${b} = ${a + b}`;
    } else {
      last.textContent = '—';
    }

    const p0 = document.getElementById('player-0-summary');
    const p1 = document.getElementById('player-1-summary');

    const p0data = state.players[0];
    const p1data = state.players[1];

    p0.innerHTML = `<div class="player-name"><span class="badge" style="background:${p0data.color}"></span>${p0data.name}</div>
      <div>Position: ${p0data.position}</div>
      <div>Owned: ${counts[0]}</div>`;

    p1.innerHTML = `<div class="player-name"><span class="badge" style="background:${p1data.color}"></span>${p1data.name}</div>
      <div>Position: ${p1data.position}</div>
      <div>Owned: ${counts[1]}</div>`;

    const msg = document.getElementById('message');
    msg.textContent = state.message || '';
  }

  function canBuyHere() {
    const p = state.players[state.currentPlayerIndex];
    const tile = BOARD[p.position];
    if (!tile || tile.type !== 'property') return false;
    if (state.owners[tile.id] != null) return false;
    return true;
  }

  function updateControls() {
    const roll = document.getElementById('btn-roll');
    const buy = document.getElementById('btn-buy');
    const pass = document.getElementById('btn-pass');
    roll.disabled = state.lastRoll !== null; // only before rolling
    buy.disabled = !(state.lastRoll !== null && canBuyHere());
    pass.disabled = false;
  }

  function render() {
    renderBoard();
    renderStatus();
    updateControls();
  }

  // ----- Init & events -----
  function wireEvents() {
    document.getElementById('btn-roll').addEventListener('click', rollDice);
    document.getElementById('btn-buy').addEventListener('click', buyProperty);
    document.getElementById('btn-pass').addEventListener('click', passTurn);
    document.getElementById('btn-reset').addEventListener('click', resetGame);
  }

  document.addEventListener('DOMContentLoaded', () => {
    // init owners default
    for (let i = 1; i < BOARD.length; i++) state.owners[i] = null;

    const saved = loadGameState();
    if (!hydrateFromState(saved)) {
      initNewGame();
      saveGameState();
    }

    wireEvents();
    render();
  });
})();
