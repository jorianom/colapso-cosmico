// Bullet.js
// Soporta vx/vy, owner ('player' | 'enemy') y cooldown para teletransporte
export default class Bullet {
  constructor(canvas, x, y, velocity, bulletColor, owner = "player") {
    this.canvas = canvas;
    this.x = x;
    this.y = y;
    this.bulletColor = bulletColor;
    this.owner = owner; // 'player' o 'enemy'

    this.width = 5;
    this.height = 15;

    // cooldown para evitar re-teletransportes inmediatos (frames)
    this._teleportCooldown = 0;

    // 🔹 Protección contra auto-colisión (solo para balas del jugador)
    // Evita que el jugador muera al disparar (frames de gracia)
    this.ignorePlayerCollisionFrames = owner === "player" ? 15 : 0;

    // soporte para velocidad escalar o vector
    if (typeof velocity === "number") {
      // compatibilidad: disparos del jugador suben (vy negativo)
      this.vx = 0;
      this.vy = -velocity;
    } else if (typeof velocity === "object" && velocity !== null) {
      this.vx = velocity.vx ?? 0;
      this.vy = velocity.vy ?? 0;
    } else {
      this.vx = 0;
      this.vy = 0;
    }
  }

  draw(ctx, deltaTime) {
    // 🔹 Actualizar posición
    this.x += this.vx * deltaTime;
    this.y += this.vy * deltaTime;


    // 🔹 Dibujar la bala
    ctx.fillStyle = this.bulletColor;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // 🔹 Reducir cooldowns
    if (this._teleportCooldown > 0) this._teleportCooldown--;
    if (this.ignorePlayerCollisionFrames > 0) this.ignorePlayerCollisionFrames--;
  }

  collideWith(sprite) {
    // 🔹 Evitar auto-daño inmediato
    // Si la bala pertenece al jugador y todavía tiene frames de protección, no colisiona
    if (
      this.owner === "player" &&
      sprite.image?.src?.includes("player") &&
      this.ignorePlayerCollisionFrames > 0
    ) {
      return false;
    }

    // 🔹 Colisión tipo AABB (Axis-Aligned Bounding Box)
    return (
      this.x + this.width > sprite.x &&
      this.x < sprite.x + sprite.width &&
      this.y + this.height > sprite.y &&
      this.y < sprite.y + sprite.height
    );
  }

  // Magnitud de la velocidad
  speed() {
    return Math.hypot(this.vx, this.vy);
  }

  // Establecer dirección (ángulo en radianes)
  setDirection(angleRadians, preserveSpeed = true) {
    const s = preserveSpeed ? this.speed() || 3 : 3;
    this.vx = Math.cos(angleRadians) * s;
    this.vy = Math.sin(angleRadians) * s;
  }

  // Marcar cooldown de teletransporte
  setTeleportCooldown(frames = 12) {
    this._teleportCooldown = frames;
  }

  // Saber si puede ser teletransportada
  canBeTeleported() {
    return this._teleportCooldown <= 0;
  }
}
