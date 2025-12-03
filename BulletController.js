import Bullet from "./Bullet.js";

export default class BulletController {
  bullets = [];
  timeTillNextBulletAllowed = 0;

  constructor(canvas, maxBulletsAtATime, bulletColor, soundEnabled) {
    this.canvas = canvas;
    this.maxBulletsAtATime = maxBulletsAtATime;
    this.bulletColor = bulletColor;
    this.soundEnabled = soundEnabled;

    this.shootSound = new Audio("sounds/shoot.wav");
    this.shootSound.volume = 0.01;
  }

  draw(ctx, deltaTime) {
    // Eliminar balas que ya salieron completamente de pantalla
    this.bullets = this.bullets.filter((bullet) => {
      const onScreen =
        bullet.y + bullet.height > 0 &&
        bullet.y < this.canvas.height &&
        bullet.x + bullet.width > 0 &&
        bullet.x < this.canvas.width;
      return onScreen;
    });

    // Dibujar cada bala
    for (const bullet of this.bullets) {
      bullet.draw(ctx, deltaTime);
    }

    // Reducir cooldown de disparo
    if (this.timeTillNextBulletAllowed > 0) {
      this.timeTillNextBulletAllowed--;
    }
  }

  collideWith(sprite) {
    if (Math.abs(this.x - sprite.x) > 120 || Math.abs(this.y - sprite.y) > 120) {
      return false;
    }
    const bulletThatHitSpriteIndex = this.bullets.findIndex((bullet) =>
      bullet.collideWith(sprite)
    );

    if (bulletThatHitSpriteIndex >= 0) {
      this.bullets.splice(bulletThatHitSpriteIndex, 1);
      return true;
    }

    return false;
  }

  shoot(x, y, velocity, timeTillNextBulletAllowed = 0) {
    if (
      this.timeTillNextBulletAllowed <= 0 &&
      this.bullets.length < this.maxBulletsAtATime
    ) {
      const bullet = new Bullet(this.canvas, x, y, velocity, this.bulletColor);
      this.bullets.push(bullet);
      if (this.soundEnabled && this.shootSound.paused) {
        this.shootSound.currentTime = 0;
        this.shootSound.play();
      }
      this.timeTillNextBulletAllowed = timeTillNextBulletAllowed;
    }
  }
  
  // 🔧 Actualizar velocidad de balas
  setBulletSpeed(speed) {
    this.bulletVelocity = speed;
  }
  
  // 🧹 Limpiar todas las balas
  clearAllBullets() {
    this.bullets = [];
  }
}
