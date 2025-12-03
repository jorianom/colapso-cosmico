export default class Enemy {
  constructor(x, y, imageNumber) {
    this.x = x;
    this.y = y;
    this.width = 44;
    this.height = 32;

    this.image = new Image();
    this.image.src = `images/enemy${imageNumber}.png`;
    
    // 🎆 Propiedades de animación de muerte
    this.isDying = false;
    this.deathTimer = 0;
    this.deathDuration = 15; // frames (~0.25s @ 60fps)
    this.imageNumber = imageNumber; // Para colores de explosión
  }

  draw(ctx, deltaTime = 1) {
    // 🎆 Animación de muerte
    if (this.isDying) {
      this.deathTimer += deltaTime;
      
      const progress = this.deathTimer / this.deathDuration;
      
      // Flash blanco + escala creciente
      ctx.save();
      ctx.globalAlpha = 1 - progress;
      const scale = 1 + progress * 0.5;
      
      ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
      ctx.scale(scale, scale);
      ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
      ctx.restore();
      
      return;
    }
    
    // Dibujo normal
    ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
  }

  move(xVelocity, yVelocity) {
    this.x += xVelocity;
    this.y += yVelocity;
  }

  collideWith(sprite) {
    return (
      this.x + this.width > sprite.x &&
      this.x < sprite.x + sprite.width &&
      this.y + this.height > sprite.y &&
      this.y < sprite.y + sprite.height
    );
  }
  
  // 🎆 Iniciar animación de muerte
  startDeath() {
    this.isDying = true;
    this.deathTimer = 0;
  }
  
  // ✅ Verificar si la animación terminó
  isDeathComplete() {
    return this.deathTimer >= this.deathDuration;
  }
  
  // 🎨 Obtener colores de explosión según tipo
  getExplosionColors() {
    const colorSets = {
      1: ['#00ff00', '#00ff88', '#88ff00'], // Verde claro
      2: ['#00ffaa', '#00ffcc', '#00ffff'], // Verde-Cyan
      3: ['#ff00ff', '#cc00ff', '#ff00aa']  // Magenta-Violeta
    };
    return colorSets[this.imageNumber] || colorSets[1];
  }
}
