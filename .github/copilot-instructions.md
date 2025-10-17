# Space Invaders - AI Agent Instructions

## Architecture Overview

This is a vanilla JavaScript canvas-based Space Invaders game with a component-oriented architecture. The game runs at 60 FPS using `setInterval(game, 1000 / 60)` in `index.js`.

### Core Components & Data Flow

- **index.js**: Main game loop orchestrator that manages collision detection, rendering, and game state
- **Player.js**: Handles player movement (velocity-based) and keyboard input via event listeners
- **EnemyController.js**: Manages enemy grid formation, movement patterns, and bullet firing timers
- **BulletController.js**: Manages bullet pools with max limits, collision detection, and sound effects
- **Enemy.js/Bullet.js**: Simple entity classes with position, dimensions, and collision methods

### Key Patterns

**Controller Pattern**: Controllers (`EnemyController`, `BulletController`) manage collections of entities and handle their lifecycle, not individual entities themselves.

**Shared Collision System**: All sprites use the same AABB collision method:
```javascript
return (
  this.x + this.width > sprite.x &&
  this.x < sprite.x + sprite.width &&
  this.y + this.height > sprite.y &&
  this.y < sprite.y + sprite.height
);
```

**Timer-Based Logic**: Enemy movement uses countdown timers (`moveDownTimer`, `fireBulletTimer`) rather than frame counting for consistent behavior.

**Enum Constants**: `MovingDirection.js` defines enemy movement states as numbered constants (0-3).

## Development Workflows

**Running the Game**: Open `index.html` in a browser - no build process required. Uses ES6 modules (`type="module"`).

**Asset Organization**: 
- Images in `/images/` (player.png, enemy1-3.png, backgrounds)
- Sounds in `/sounds/` (shoot.wav, enemy-death.wav with very low volume 0.001-0.01)

**Testing Changes**: Refresh browser after file changes. No hot reload or build system.

## Code Conventions

**Class Structure**: ES6 classes with constructor dependency injection. Controllers receive canvas and other controllers as dependencies.

**Event Handling**: Player uses arrow functions for event handlers to preserve `this` context:
```javascript
keydown = (event) => { /* maintains class context */ }
```

**Canvas Rendering**: All drawing happens in component `draw(ctx)` methods. Main loop calls `ctx.drawImage(background, ...)` first, then component draws.

**Audio Management**: Sound objects created in constructors, played with `currentTime = 0` reset for overlapping sounds.

**Game State**: Uses simple boolean flags (`isGameOver`, `didWin`) managed in `index.js` with centralized win/lose condition checking.

## Integration Points

**Canvas Coordination**: Fixed 600x600 canvas size. All components receive canvas reference for boundary detection.

**Cross-Component Collision**: Main loop passes controller references for collision checks between bullets, enemies, and player.

**Input System**: Only Player class handles keyboard events directly via DOM listeners, not through a central input manager.

**Resource Loading**: Images loaded synchronously via `new Image()` in constructors - no loading state management.