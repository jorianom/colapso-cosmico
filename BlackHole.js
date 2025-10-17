// BlackHole.js
// Representa un agujero negro con animación (rotación + pulso) y métodos de dibujo con distorsión/glow.

export default class BlackHole {
  constructor(canvas, x, y, size = 96, imageSrc = "") {
    this.canvas = canvas;
    this.x = x;
    this.y = y;
    this.size = size;
    this.width = size;
    this.height = size;

    // animación
    this.angle = 0;
    this.pulse = 1;
    this.pulseDir = 1;

    // asset
    this.image = new Image();
    this.image.src = imageSrc;
    this.hasImage = true;
    this.image.onerror = () => (this.hasImage = false);

    // un pequeño id para depuración
    this.id = Date.now() + Math.random();
  }

  // centro del agujero
  center() {
    return { x: this.x + this.width / 2, y: this.y + this.height / 2 };
  }

  // actualiza animaciones internas
  update() {
    this.angle += 0.04; // velocidad rotación
    this.pulse += 0.005 * this.pulseDir;
    if (this.pulse > 1.08) this.pulseDir = -1;
    if (this.pulse < 0.92) this.pulseDir = 1;
  }

  // dibujado con posibilidad de usar distorsión (ctx compuesto desde el controlador)
  draw(ctx, options = {}) {
    // options: { glowColor, glowStrength, distortion }
    this.update();

    ctx.save();
    const c = this.center();

    // opcional: sombra/glow global (se puede controlar desde opciones)
    if (options.glow) {
      ctx.shadowBlur = options.glow.blur ?? 20;
      ctx.shadowColor = options.glow.color ?? "rgba(120,110,255,0.9)";
    } else {
      ctx.shadowBlur = 0;
    }

    // transformamos alrededor del centro para rotar/escala pulso
    ctx.translate(c.x, c.y);
    ctx.rotate(this.angle);
    ctx.scale(this.pulse, this.pulse);

    if (this.hasImage && this.image.complete) {
      ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
    } else {
      // fallback gráfico: gradiente circular con anillo luminoso
      const r = this.width / 2;
      const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.4, "rgba(80,80,255,0.06)");
      g.addColorStop(0.8, "rgba(10,10,10,0.95)");
      g.addColorStop(1, "black");
      ctx.beginPath();
      ctx.fillStyle = g;
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // anillo externo tenue
      ctx.beginPath();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(120,100,255,0.14)";
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
    // limpiar sombra para no afectar otros dibujados fuera del controlador
    ctx.shadowBlur = 0;
  }

  // AABB collide para compatibilidad con bullets
  collideWith(sprite) {
    return (
      sprite.x + sprite.width > this.x &&
      sprite.x < this.x + this.width &&
      sprite.y + sprite.height > this.y &&
      sprite.y < this.y + this.height
    );
  }
}
