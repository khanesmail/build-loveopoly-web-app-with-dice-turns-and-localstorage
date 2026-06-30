// Configuration
const TILE_COUNT = 36;
const GRID_COLS = 6; // columns; grid will auto-flow rows

function initGrid() {
  const grid = document.getElementById('grid');
  if (!grid) return;

  // Set columns via CSS var for flexibility
  grid.style.setProperty('--grid-cols', String(GRID_COLS));

  // Clear any previous content
  while (grid.firstChild) grid.removeChild(grid.firstChild);

  // Create tiles
  const frag = document.createDocumentFragment();
  for (let i = 1; i <= TILE_COUNT; i++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.setAttribute('role', 'gridcell');
    tile.setAttribute('aria-label', `Tile ${i}`);

    const label = document.createElement('span');
    label.className = 'tile__label';
    label.textContent = String(i);

    tile.appendChild(label);
    frag.appendChild(tile);
  }

  grid.appendChild(frag);
}

document.addEventListener('DOMContentLoaded', initGrid);
