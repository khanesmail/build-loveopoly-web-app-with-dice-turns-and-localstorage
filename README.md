Loveopoly (MVP)
================

A tiny, single‑page, two‑player Loveopoly‑style board game that runs entirely in the browser using plain HTML, CSS, and JavaScript. No backend. No build step.

Quick start
----------

- Open `index.html` in a modern browser.
- Click "Roll Dice" to move the current player.
- If you land on an unowned property, "Buy Property" becomes available. Click to claim it.
- Click "Pass Turn" to hand play to the other player. You can always pass (even if you choose not to buy).
- Progress persists automatically to your browser's localStorage. Close/reopen the tab or refresh: the game resumes where you left off.

Board and rules
---------------

- 12 tiles arranged in a 4×3 grid.
  - Index 0 is `Start`.
  - Indexes 1–11 are properties with a name, color band, and price.
- Two players alternate turns.
- On your turn:
  - Roll two six‑sided dice.
  - Move forward by the sum (wraps around the board).
  - If you land on an unowned property, you may buy it.
  - Click "Pass Turn" to end your turn. You can pass any time after rolling.
- MVP simplifications:
  - No rent, auctions, mortgaging, houses/hotels, trades, or chance/tax tiles.
  - Ownership is tracked but has no financial impact yet.

Persistence
-----------

- Saves to localStorage under key: `loveopoly.state.v1`.
- Saved data includes: players' positions, current player, last dice roll (cleared on pass), and property ownership.
- If the saved state is missing or invalid, a fresh game is started.

Limitations
-----------

- Single device / single tab. If multiple tabs are open, the most recent save wins and may cause confusing behavior.
- Clearing site data or using private browsing may erase your progress.

Reset
-----

- Click "Reset Game" to clear progress and start fresh.
- You'll be asked to confirm before resetting.

Development notes
-----------------

- All UI is derived from in‑memory state during `render()`; the DOM is not the source of truth.
- We defensively load state; any parse or shape issues fall back to a new game.
- Future schema changes should use a new versioned storage key to avoid breaking old saves.

License
-------

MIT
