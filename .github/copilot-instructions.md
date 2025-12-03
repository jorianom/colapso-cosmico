# GitHub Copilot Instructions - Colapso Cósmico (Space Invaders)

## Project Overview
This is a custom Space Invaders game called "Colapso Cósmico" with unique mechanics including black holes/portals, animated UI, and voice narration about black holes in Spanish.

## Tech Stack
- **Frontend**: Vanilla JavaScript (ES6 modules)
- **Canvas API**: HTML5 Canvas for game rendering
- **Audio**: Web Audio API for sound effects + HTML5 Audio for narration
- **Styling**: Pure CSS with animations (no frameworks)

## Code Style Guidelines

### JavaScript
- Use ES6+ features (modules, classes, arrow functions, async/await)
- Follow camelCase for variables and functions
- Use PascalCase for class names
- Prefer `const` over `let`, avoid `var`
- Use template literals for strings
- Add JSDoc comments for complex functions

### File Organization
```
- index.html (main HTML with inline CSS)
- index.js (game initialization and main loop)
- dialogue.js (narration system with typewriter effect and non-blocking audio)
- Player.js (player class)
- Enemy.js (enemy class)
- EnemyController.js (enemy management)
- Bullet.js (bullet class with owner tracking)
- BulletController.js (bullet management)
- BlackHole.optimized.js (portal/black hole class with shared gradient cache)
- BlackHoleController.optimized.js (portal management and teleportation)
- MovingDirection.js (enum for directions)
- ParticlePool.js (pre-allocated particle pool for performance)
- LevelManager.js (level progression and transitions)
```

### Performance Optimization Principles
1. **Pre-calculate constants** in constructors (avoid repeated calculations)
2. **Cache frequently accessed values** (e.g., canvas dimensions, half sizes)
3. **Use distance squared** instead of `Math.hypot()` when possible (avoid sqrt)
4. **Pool objects** when spawning frequently (e.g., positions, bullets)
5. **Minimize canvas state changes** (save/restore operations)
6. **Batch similar draw operations** (reduce composite operations)
7. **Use early exit** in conditional checks
8. **Separate update and draw logic**
9. **Use deltaTime** for frame-rate independent animations
10. **Shared resource caching** (e.g., gradient cache for black holes to prevent memory leaks)
11. **Non-blocking async operations** (setTimeout recursion instead of await loops)

### Game-Specific Conventions

#### Coordinate System
- Origin (0,0) is top-left
- Y increases downward
- All positions in pixels

#### Collision Detection
- AABB (Axis-Aligned Bounding Box) collision
- Early exit optimization for non-overlapping objects

#### Animation
- Use `deltaTime` multiplier for frame-rate independence
- Target 60 FPS base rate
- Normalize with `deltaTime = (currentTime - lastFrameTime) / (1000 / 60)`

#### Black Holes System
- Always maintain exactly 2 active portals
- Teleport bullets between portals preserving velocity
- Apply cooldown after teleportation to prevent loops
- Use visual effects (glow, distortion) with composite operations

#### Bullet Ownership
- Bullets have `owner` property: `"player"` or `"enemy"`
- Player bullets can be converted to enemy bullets via portal
- Implement protection frames to prevent self-damage

## UI/UX Guidelines

### Visual Style
- **Theme**: Cyberpunk/Retro with neon green (#00ff00) accents
- **Font**: 'Press Start 2P' for titles (retro pixel font)
- **Animations**: Glow effects, pulsing, color cycling borders
- **Layout**: Split screen - left sidebar with info, right main canvas

### CSS Animations
```css
/* Use keyframe animations for effects */
@keyframes glow {
  from { text-shadow: 0 0 5px #00ff00, 0 0 10px #00ff00; }
  to { text-shadow: 0 0 10px #00ff00, 0 0 20px #00ff00; }
}

/* Apply with animation property */
animation: glow 2s ease-in-out infinite alternate;
```

### Accessibility
- Maintain readable contrast ratios
- Use semantic HTML elements
- Provide keyboard controls documentation
- Center content vertically and horizontally for all screen sizes

## Common Patterns

### Class Constructor Pattern
```javascript
export default class MyClass {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    
    // Pre-calculate constants
    this.halfWidth = canvas.width / 2;
    this.someValue = options.someValue ?? defaultValue;
    
    // Cache frequently used values
    this._cachedProperty = this.calculateOnce();
  }
}
```

### Draw Method Pattern
```javascript
draw(ctx, deltaTime = 1) {
  // Update logic first
  this.update(deltaTime);
  
  // Then render
  ctx.save();
  // ... drawing code
  ctx.restore();
}
```

### Collision Check with Early Exit
```javascript
collideWith(sprite) {
  if (sprite.x > this.x + this.width) return false;
  if (sprite.x + sprite.width < this.x) return false;
  if (sprite.y > this.y + this.height) return false;
  if (sprite.y + sprite.height < this.y) return false;
  return true;
}
```

## Audio System

### Narration (dialogue.js)
- Spanish narration about black holes
- Typewriter effect synchronized with audio playback
- Text appears character by character matching audio duration
- Synthetic typing sound (Web Audio API) at low volume
- Fade transitions between paragraphs
- **Non-blocking implementation**: Uses setTimeout recursion instead of await loops to prevent game stuttering

### Sound Effects
- Use Web Audio API for game sounds (shooting, explosions)
- HTML5 Audio for longer narration tracks
- Keep volumes low to avoid overlap (0.3 for voice, 0.01 for effects)

## Game Mechanics

### Controls
- **Arrow Left/Right**: Move player
- **Spacebar**: Shoot

### Win Condition
- Destroy all enemies

### Lose Conditions
- Enemy bullet hits player
- Player's own bullet (teleported) hits player
- Enemy collides with player

### Black Hole Mechanics
1. Spawn every 10 seconds (configurable)
2. Lifespan of 7 seconds (configurable)
3. Minimum distance from player: 140px
4. Bullets entering portal A exit from portal B
5. Exit velocity preserves magnitude, rotates by portal orientation
6. Bullet ownership can change (player → enemy)

## Testing Considerations
- Test on different screen sizes (responsive layout)
- Verify game runs at stable 60 FPS
- Check collision detection edge cases
- Test portal teleportation doesn't create infinite loops
- Ensure audio plays on user interaction (autoplay restrictions)

## Comments Style
```javascript
// 🔹 Use emoji prefixes for important optimizations
// ✅ For completed features
// ⚠️ For known issues or warnings
// 🚀 For performance optimizations
// 🎮 For game logic
// 🎨 For visual/UI code
```

## File Naming
- Use PascalCase for class files: `BlackHole.js`, `EnemyController.js`
- Use camelCase for utility files: `index.js`, `dialogue.js`
- Use kebab-case for assets: `space-invaders.png`, `dialogue1.mp3`

## Import/Export Pattern
```javascript
// Export default for main class
export default class MyClass { }

// Import with consistent naming
import MyClass from "./MyClass.js";
```

## Asset Organization
```
images/
  ├── img/
  │   └── space.png (background for body)
  ├── space.png (background for canvas)
  ├── player.png
  ├── enemy1.png, enemy2.png, enemy3.png
  └── ...

sounds/
  ├── dialogue1.mp3, dialogue2.mp3, ... dialogue8.mp3
  └── (other game sounds)
```

## When Adding New Features
1. Consider performance impact (pre-calculate, cache, pool)
2. Maintain 60 FPS target
3. Use deltaTime for animations
4. Document complex logic with comments
5. Test collision detection thoroughly
6. Ensure visual consistency with neon green theme
7. Add Spanish translations for user-facing text

## Color Palette
- **Primary**: `#00ff00` (neon green)
- **Background**: `#000000` (black)
- **Secondary**: `rgba(0, 255, 0, 0.X)` (green with alpha)
- **Accents**: Cycling colors (blue, purple, red, orange) for borders
- **Text**: `#ffffff` (white) with green glow, `#cccccc` (light gray) for instructions

## Important Notes
- Always use `.optimized.js` versions for BlackHole classes (better performance)
- Canvas size is fixed at 600x600px
- Game loop uses `requestAnimationFrame` with deltaTime normalization
- All text in dialogue system must be in Spanish
- Maintain retro/arcade aesthetic throughout
