# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a browser-based, turn-based dungeon crawler game written in vanilla JavaScript, inspired by classic Ultima games. The game features procedurally generated dungeons, combat, inventory management, and a progression system across 5 floors.

## Running the Game

Open `index.html` directly in a web browser. No build process or dependencies required.

## Code Architecture

### Class Structure

The codebase follows an object-oriented architecture with six main classes:

**Game** (`js/game.js`) - Main controller that orchestrates all game systems
- Manages game state (`gameRunning`, `currentFloor`, `turnMode`)
- Coordinates between Player, Dungeon, Monsters, Items, and Renderer
- Handles input processing and turn resolution
- Controls game flow (start, game over, victory)
- Entry point: instantiated on DOM load

**Player** (`js/player.js`) - Player entity with stats and inventory
- Stats: HP, ATK, DEF, level, XP, gold
- Movement validation via `move(dx, dy, dungeon)`
- Combat via `attack(monster)` and `takeDamage(damage)`
- Inventory system and item usage
- XP/leveling system with stat progression

**Dungeon** (`js/dungeon.js`) - Procedural level generator
- Generates rooms and corridors using BSP-style algorithm
- Stores tile data in 2D array (`this.tiles[y][x]`)
- Tile types: `#` (wall), `.` (floor), `>` (stairs down), `<` (stairs up)
- Provides walkability checks and random spawn positions

**Monster** (`js/monster.js`) - Enemy entities with AI
- Five types: slime, goblin, orc, dragon, boss (defined in `Monster.MONSTER_TYPES`)
- Simple AI: moves toward player within 5-tile radius
- Stats scale with type
- `MonsterSpawner` utility handles floor-appropriate spawning

**Item** (`js/item.js`) - Collectible items with effects
- Three categories: potions (consumable), equipment (permanent), treasure (auto-use)
- Item effects defined as functions in `Item.ITEM_TYPES`
- Equipment auto-equips when picked up
- `ItemSpawner` utility controls floor-based item distribution

**Renderer** (`js/renderer.js`) - Display and UI management
- Renders dungeon grid as HTML with CSS classes for styling
- Updates status bar (HP, level, XP, ATK, DEF, gold)
- Manages message log with color-coded messages
- Handles inventory panel display
- Controls screen transitions (title, game, game over, victory)

### Load Order

Scripts must load in dependency order (see `index.html` lines 82-87):
1. `player.js` - no dependencies
2. `monster.js` - no dependencies
3. `item.js` - no dependencies
4. `dungeon.js` - no dependencies
5. `renderer.js` - no dependencies
6. `game.js` - depends on all above classes

### Game Loop

Turn-based system:
1. Player input → movement or attack
2. If player acted: monster turn executes for all living monsters
3. Re-render game state
4. Check win/lose conditions

Key flow in `Game.handleInput()`: player action → `monsterTurn()` → `render()`

### Data Flow

- **Global state**: Game instance stored in `window.game` for debugging access
- **Renderer callbacks**: Inventory items use `window.game.useInventoryItem()` for click handlers
- **Position tracking**: Each entity stores `x, y` coordinates, validated against `Dungeon.tiles`
- **Entity lookups**: Monsters and items stored in arrays, filtered by `alive`/`pickedUp` flags

## Common Modifications

**Adding a new monster type**:
1. Add entry to `Monster.MONSTER_TYPES` in `js/monster.js:22`
2. Add CSS styling for `.tile-monster-{type}` in `css/style.css`
3. Update `MonsterSpawner.getSpawnableTypes()` to include in floor spawns

**Adding a new item**:
1. Add entry to `Item.ITEM_TYPES` in `js/item.js:19` with effect function
2. Add CSS styling for `.tile-item-{type}` in `css/style.css`
3. Update `ItemSpawner.getSpawnableTypes()` to include in floor spawns

**Modifying dungeon generation**:
- Room count: `js/dungeon.js:28` (currently 8-12 rooms)
- Room size: `js/dungeon.js:31-32`
- Corridor algorithm: `js/dungeon.js:123-149`

**Balancing combat**:
- Damage formula: `Math.max(1, atk - def)` in `player.js:49` and `monster.js:85`
- Level up stats: `player.js:76-79`
- Monster stats: `monster.js:22-68`
