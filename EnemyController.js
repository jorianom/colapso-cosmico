import Enemy from "./Enemy.js";
import MovingDirection from "./MovingDirection.js";

export default class EnemyController {
  enemyMap = [
    [2, 2, 2, 2, 2, 2, 2, 2, 2],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [2, 2, 2, 3, 3, 3, 2, 2, 2],
    [2, 2, 2, 3, 3, 3, 2, 2, 2],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [2, 2, 2, 2, 2, 2, 2, 2, 2],
  ];
  enemyRows = [];

  currentDirection = MovingDirection.right;
  xVelocity = 0;
  yVelocity = 0;
  defaultXVelocity = 0.5;
  defaultYVelocity = 0.5;
  moveDownTimerDefault = 30;
  moveDownTimer = this.moveDownTimerDefault;
  fireBulletTimerDefault = 100;
  fireBulletTimer = this.fireBulletTimerDefault;

  constructor(canvas, enemyBulletController, playerBulletController) {
    this.canvas = canvas;
    this.enemyBulletController = enemyBulletController;
    this.playerBulletController = playerBulletController;

    this.enemyDeathSound = new Audio("sounds/enemy-death.wav");
    this.enemyDeathSound.volume = 0.001;
    
    // 🎆 Referencia al pool de partículas (se inyectará desde index.js)
    this.particlePool = null;

    this.createEnemies();
  }

  draw(ctx, deltaTime = 1) {
    this.decrementMoveDownTimer();
    this.updateVelocityAndDirection();
    this.collisionDetection();
    this.drawEnemies(ctx, deltaTime);
    this.resetMoveDownTimer();
    this.fireBullet();
  }

  collisionDetection() {
    for (const enemyRow of this.enemyRows) {
      for (let enemyIndex = enemyRow.length - 1; enemyIndex >= 0; enemyIndex--) {
        const enemy = enemyRow[enemyIndex];
        
        if (this.playerBulletController.collideWith(enemy)) {
          if (!enemy.isDying) {
            // 🎆 Iniciar animación de muerte
            enemy.startDeath();
            
            // 🎆 Spawn partículas de explosión
            if (this.particlePool) {
              this.particlePool.spawnExplosion(
                enemy.x + enemy.width / 2,
                enemy.y + enemy.height / 2,
                {
                  color: enemy.getExplosionColors(),
                  particleCount: 10,
                  minSpeed: 1.5,
                  maxSpeed: 3.5,
                  life: 35
                }
              );
            }
            
            // Sonido
            this.enemyDeathSound.currentTime = 0;
            this.enemyDeathSound.play();
          }
        }
        
        // 🎆 Remover DESPUÉS de que termine la animación
        if (enemy.isDying && enemy.isDeathComplete()) {
          enemyRow.splice(enemyIndex, 1);
        }
      }
    }

    this.enemyRows = this.enemyRows.filter((enemyRow) => enemyRow.length > 0);
  }
  fireBullet() {
    this.fireBulletTimer--;
    if (this.fireBulletTimer <= 0) {
      this.fireBulletTimer = this.fireBulletTimerDefault;
      const allEnemies = this.enemyRows.flat();
      
      // ✅ Validar que haya enemigos antes de disparar
      if (allEnemies.length === 0) return;
      
      const enemyIndex = Math.floor(Math.random() * allEnemies.length);
      const enemy = allEnemies[enemyIndex];
      this.enemyBulletController.shoot(enemy.x, enemy.y, -3);
    }
  }

  resetMoveDownTimer() {
    if (this.moveDownTimer <= 0) {
      this.moveDownTimer = this.moveDownTimerDefault;
    }
  }

  decrementMoveDownTimer() {
    if (
      this.currentDirection === MovingDirection.downLeft ||
      this.currentDirection === MovingDirection.downRight
    ) {
      this.moveDownTimer--;
    }
  }

  updateVelocityAndDirection() {
    for (const enemyRow of this.enemyRows) {
      if (this.currentDirection === MovingDirection.right) {
        this.xVelocity = this.defaultXVelocity;
        this.yVelocity = 0;
        const rightMostEnemy = enemyRow.at(-1);
        if (rightMostEnemy.x + rightMostEnemy.width >= this.canvas.width) {
          this.currentDirection = MovingDirection.downLeft;
          break;
        }
      } else if (this.currentDirection === MovingDirection.downLeft) {
        if (this.moveDown(MovingDirection.left)) {
          break;
        }
      } else if (this.currentDirection === MovingDirection.left) {
        this.xVelocity = -this.defaultXVelocity;
        this.yVelocity = 0;
        const leftMostEnemy = enemyRow[0];
        if (leftMostEnemy.x <= 0) {
          this.currentDirection = MovingDirection.downRight;
          break;
        }
      } else if (this.currentDirection === MovingDirection.downRight) {
        if (this.moveDown(MovingDirection.right)) {
          break;
        }
      }
    }
  }

  moveDown(newDirection) {
    this.xVelocity = 0;
    this.yVelocity = this.defaultYVelocity;
    if (this.moveDownTimer <= 0) {
      this.currentDirection = newDirection;
      return true;
    }
    return false;
  }

  drawEnemies(ctx, deltaTime) {
    for (const enemyRow of this.enemyRows) {
      for (const enemy of enemyRow) {
        // Solo mover si no está muriendo
        if (!enemy.isDying) {
          enemy.move(this.xVelocity, this.yVelocity);
        }
        enemy.draw(ctx, deltaTime);
      }
    }
  }

  createEnemies() {
    for (const [rowIndex, row] of this.enemyMap.entries()) {
      this.enemyRows[rowIndex] = [];
      for (const [enemyIndex, enemyNumber] of row.entries()) {
        if (enemyNumber > 0) {
          this.enemyRows[rowIndex].push(
            new Enemy(enemyIndex * 55, rowIndex * 35, enemyNumber)
          );
        }
      }
    }
  }

  collideWith(sprite) {
    return this.enemyRows.flat().some((enemy) => enemy.collideWith(sprite));
  }
  
  // 🎆 Inyectar pool de partículas
  setParticlePool(particlePool) {
    this.particlePool = particlePool;
  }
  
  // 🔧 Métodos para configuración dinámica de nivel
  setVelocity(xVel, yVel) {
    this.defaultXVelocity = xVel;
    this.defaultYVelocity = yVel;
  }
  
  setFireRate(rate) {
    this.fireBulletTimerDefault = rate;
    this.fireBulletTimer = rate;
  }
  
  // 🔄 Resetear enemigos para nuevo nivel
  resetEnemies() {
    this.enemyRows = [];
    this.createEnemies();
    this.currentDirection = MovingDirection.right;
    this.xVelocity = 0;
    this.yVelocity = 0;
    this.moveDownTimer = this.moveDownTimerDefault;
    this.fireBulletTimer = this.fireBulletTimerDefault;
  }
}
