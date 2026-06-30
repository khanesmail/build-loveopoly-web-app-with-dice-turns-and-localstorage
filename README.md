# Loveopoly board expansion plan (no-op in this repo)

## The situation and the change
This repository contains only Git metadata (e.g., `.git/HEAD`) and no application code, assets, or build configuration. There is no Loveopoly web app here to modify.

Requested change: expand the Loveopoly board from 12 tiles to 36 tiles. Per guidance, we will not scaffold a new app in this repository; instead we will apply the change in the correct repository that already contains the Loveopoly code. Therefore, no code changes will be made in this repository — this document records the no-op here and outlines the scoped work we will perform once we are in the correct codebase.

Assumption (explicit): We will switch to the correct Loveopoly repository and apply the change there. In that codebase, the change will include updating the board data/model (from 12 to 36), adjusting the board layout/grid rendering, and updating any logic that depends on tile count (movement wrap-around, property indexing/ownership, rent/action spaces), plus tests and UI.

## Risks and things to watch
- Hidden assumptions hard-coded for 12 tiles: array lengths, index math, modulo logic, or UI loops that expect 12.
- Off-by-one errors on wrap-around (e.g., passing Start/Go, collecting bonuses, landing on the correct tile after large dice rolls).
- Layout/performance: rendering 36 tiles may require grid adjustments and responsive behavior to avoid overflow/crowding on small screens.
- Game state persistence/migrations (if any): saved games or localStorage/state may assume 12 tiles; bumping to 36 could require migration logic.
- Tests and fixtures that depend on 12 tiles will need updates to avoid false negatives.

## Design flow diagram
```mermaid
flowchart TD
    A["GameController"] --> B["BoardModel (tiles: 36)"]
    A --> C["MovementSystem.movePlayer(steps)"]
    C --> D{"wrap around?"}
    D -->|Yes| E["index = (current + steps) % 36"]
    D -->|No| F["index = current + steps"]
    E --> G["applyTileEffect(tile)"]
    F --> G
    B --> H["BoardRenderer.render(36 tiles)"]
    G --> I["PropertyManager (ownership/rent)"]
    G --> J["ActionTiles (chance, tax, jail, etc.)"]
    I --> K["UI: property cards / purchase buttons"]
    H --> L["UI: board grid / tile components"]
```

## Manual setup
- Precondition: Provide access to the correct Loveopoly web app repository (or point this agent to it). Work will proceed there; this repository remains unchanged.

## The code changes (to be applied in the correct repo)
1. Update the board data/model to define 36 tiles (constants or data array). Ensure each tile has a type (property, start, action, jail, etc.) and metadata.
2. Update movement logic to use modulo 36 for wrap-around and to trigger “pass start” effects appropriately.
3. Update the board renderer/UI to display 36 tiles in the intended layout (grid or perimeter ring). Ensure responsive styles and click/hover behaviors still work.
4. Update property/ownership logic to align with the expanded set (indexes, sets/groups, rents, and purchase flows).
5. Update tests and fixtures that currently assume 12 tiles to the new 36-tile structure; add new tests for wrap-around and landing on key tiles.
6. Verify any persistence (localStorage or backend) either migrates existing saves or safely resets incompatible state.

## How we'll know it works
- Unit tests in the correct repo cover:
  - Movement wrap-around: from index 34 with a roll of 4 lands on (34+4) % 36 = 2 and triggers “pass start” effect exactly once.
  - Rendering count: board UI renders exactly 36 tile components.
  - Property indexing: purchasing and rent retrieval map to correct tiles; no out-of-bounds access.
  - Action tiles: landing on special tiles triggers intended effects.
- Manual acceptance: Start a new game, roll through at least 40 moves, observe correct wrap-around behavior and consistent UI spacing. The board visually shows 36 tiles without overflow on common breakpoints.
