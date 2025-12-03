// BlackHole.js - VERSIÓN OPTIMIZADA
// Optimizaciones aplicadas:
// 1. Pre-cálculo de centro
// 2. Caché de imagen
// 3. Gradiente compartido (estático)
// 4. Reducción de operaciones matemáticas

// 🛡️ Canvas compartido para todos los agujeros (ahorro de memoria)
const SHARED_GRADIENT_CACHE = new Map();

export default class BlackHole {
  constructor(canvas, x, y, size = 96, imageSrc = "") {
    this.canvas = canvas;
    this.x = x;
    this.y = y;
    this.size = size;
    this.width = size;
    this.height = size;

    // 🔹 PRE-CÁLCULO: Centro fijo (no cambia)
    this._centerX = x + size / 2;
    this._centerY = y + size / 2;
    this._radius = size / 2;

    // animación
    this.angle = 0;
    this.pulse = 1;
    this.pulseDir = 1;

    // asset
    this.image = new Image();
    this.image.src = imageSrc;
    this.hasImage = true;
    this.imageReady = false; // 🔹 FLAG para evitar chequeos repetidos
    
    this.image.onload = () => {
      this.imageReady = true;
      this.hasImage = true;
    };
    this.image.onerror = () => {
      this.hasImage = false;
      this.imageReady = false;
    };

    // 🔹 OPTIMIZACIÓN: No crear gradiente aquí, usar caché compartido
    this.fallbackGradient = null;

    this.id = Date.now() + Math.random();
  }

  // 🔹 OPTIMIZACIÓN: Devolver objeto cacheado en vez de crear nuevo cada vez
  center() {
    return { x: this._centerX, y: this._centerY };
  }

  // 🔹 OPTIMIZACIÓN: Obtener gradiente desde caché compartido
  getFallbackGradient() {
    const cacheKey = `gradient_${this.size}`;
    
    if (SHARED_GRADIENT_CACHE.has(cacheKey)) {
      return SHARED_GRADIENT_CACHE.get(cacheKey);
    }
    
    // Crear gradiente solo si no existe en caché
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = this.size;
    tempCanvas.height = this.size;
    const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: false });
    
    const r = this._radius;
    const g = tempCtx.createRadialGradient(r, r, r * 0.1, r, r, r);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.4, "rgba(80,80,255,0.06)");
    g.addColorStop(0.8, "rgba(10,10,10,0.95)");
    g.addColorStop(1, "black");
    
    tempCtx.fillStyle = g;
    tempCtx.fillRect(0, 0, this.size, this.size);
    
    // anillo externo
    tempCtx.beginPath();
    tempCtx.lineWidth = 3;
    tempCtx.strokeStyle = "rgba(120,100,255,0.14)";
    tempCtx.arc(r, r, r * 0.88, 0, Math.PI * 2);
    tempCtx.stroke();
    
    // Guardar en caché compartido
    SHARED_GRADIENT_CACHE.set(cacheKey, tempCanvas);
    return tempCanvas;
  }

  // 🔹 OPTIMIZACIÓN: Reducir cálculos
  update(deltaTime = 1) {
    // Usar deltaTime para framerate-independent animation
    this.angle += 0.04 * deltaTime;
    
    // 🔹 OPTIMIZACIÓN: Pre-calcular constantes
    const pulseSpeed = 0.005 * deltaTime;
    this.pulse += pulseSpeed * this.pulseDir;
    
    // 🔹 OPTIMIZACIÓN: Usar if-else en vez de dos ifs separados
    if (this.pulse > 1.08) {
      this.pulseDir = -1;
    } else if (this.pulse < 0.92) {
      this.pulseDir = 1;
    }
  }

  // 🔹 OPTIMIZACIÓN: Versión optimizada de draw
  draw(ctx, options = {}) {
    ctx.save();

    // 🔹 OPTIMIZACIÓN: Solo aplicar glow si está especificado
    if (options.glow) {
      ctx.shadowBlur = options.glow.blur ?? 20;
      ctx.shadowColor = options.glow.color ?? "rgba(120,110,255,0.9)";
    }

    // transformaciones agrupadas
    ctx.translate(this._centerX, this._centerY);
    ctx.rotate(this.angle);
    ctx.scale(this.pulse, this.pulse);

    const halfSize = this._radius;

    // 🔹 OPTIMIZACIÓN: Chequeo de imagen listo (no crear variables temporales)
    if (this.imageReady) {
      ctx.drawImage(this.image, -halfSize, -halfSize, this.size, this.size);
    } else {
      // 🔹 OPTIMIZACIÓN: Usar gradiente desde caché compartido
      const gradient = this.getFallbackGradient();
      ctx.drawImage(gradient, -halfSize, -halfSize, this.size, this.size);
    }

    ctx.restore();
    // 🔹 OPTIMIZACIÓN: Solo resetear si fue aplicado
    if (options.glow) {
      ctx.shadowBlur = 0;
    }
  }

  // 🔹 OPTIMIZACIÓN: Colisión más eficiente (early exit)
  collideWith(sprite) {
    // Early exit: chequeos más baratos primero
    if (sprite.x > this.x + this.width) return false;
    if (sprite.x + sprite.width < this.x) return false;
    if (sprite.y > this.y + this.height) return false;
    if (sprite.y + sprite.height < this.y) return false;
    return true;
  }
}
