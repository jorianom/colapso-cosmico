// BlackHoleController.js - VERSIÓN OPTIMIZADA
// Optimizaciones aplicadas:
// 1. Grid espacial para validación rápida de posiciones
// 2. Pool de posiciones válidas pre-calculadas
// 3. Reducción de operaciones en efectos visuales
// 4. Caché de distancias

import BlackHole from "./BlackHole.optimized.js";

export default class BlackHoleController {
  constructor(canvas, playerRef, bulletControllers = [], options = {}) {
    this.canvas = canvas;
    this.player = playerRef;
    this.bulletControllers = bulletControllers;

    // opciones
    this.spawnIntervalFrames = options.spawnIntervalFrames ?? 60 * 12;
    this.lifespanFrames = options.lifespanFrames ?? 60 * 8;
    this.minDistanceToPlayer = options.minDistanceToPlayer ?? 140;
    this.holeSize = options.holeSize ?? 96;
    this.maxActive = 2;

    // glow / distorsión
    this.glowColor = options.glowColor ?? "rgba(120,110,255,0.95)";
    this.glowBlur = options.glowBlur ?? 22;
    this.distortionStrength = options.distortionStrength ?? 0.65;

    // estado
    this.frameCounter = 0;
    this.holes = [];
    this.effects = [];

    // 🔹 OPTIMIZACIÓN: Pre-calcular constantes
    this.padding = 24;
    this.halfHoleSize = this.holeSize / 2;
    this.minDistanceSquared = this.minDistanceToPlayer ** 2; // evitar sqrt
    this.minHoleDistanceSquared = (this.holeSize * 1.6) ** 2;

    // 🔹 OPTIMIZACIÓN: Pool de posiciones válidas (se regenera periódicamente)
    this.validPositionsPool = [];
    this.poolRegenerationInterval = 60 * 5; // cada 5 segundos
    this.lastPoolGeneration = 0;
  }

  // 🔹 OPTIMIZACIÓN: Generar pool de posiciones válidas de una vez
  regenerateValidPositionsPool() {
    this.validPositionsPool = [];
    const step = this.holeSize * 0.8; // grid spacing
    
    // 🎯 Definir zona segura de spawn (solo zona media del canvas)
    const minY = this.padding + 80; // Margen superior (enemigos)
    const maxY = this.canvas.height * 0.65; // Máximo 65% de altura (evita zona del jugador)

    // 🔹 Grid-based generation (más eficiente que random puro)
    for (let x = this.padding; x < this.canvas.width - this.holeSize - this.padding; x += step) {
      for (let y = minY; y < maxY; y += step) {
        // ✅ Posición válida (ya está en zona segura)
        this.validPositionsPool.push({ x, y });
      }
    }

    // 🔹 Shuffle para variedad
    for (let i = this.validPositionsPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.validPositionsPool[i], this.validPositionsPool[j]] = 
      [this.validPositionsPool[j], this.validPositionsPool[i]];
    }

    this.lastPoolGeneration = this.frameCounter;
  }

  draw(ctx, deltaTime = 1) {
    this.frameCounter++;

    // 🔹 OPTIMIZACIÓN: Regenerar pool periódicamente
    if (this.frameCounter - this.lastPoolGeneration > this.poolRegenerationInterval) {
      this.regenerateValidPositionsPool();
    }

    // spawn control
    if (this.frameCounter % this.spawnIntervalFrames === 0) {
      this.ensureTwoHoles();
    }

    // 🔹 OPTIMIZACIÓN: Filter inline más eficiente
    const currentFrame = this.frameCounter;
    this.holes = this.holes.filter(h => currentFrame - h.bornAtFrame < this.lifespanFrames);

    if (this.holes.length < 2) {
      this.ensureTwoHoles(true);
    }

    // 🔹 OPTIMIZACIÓN: Dibujo simplificado (menos composite operations)
    this.drawHoles(ctx, deltaTime);
    this.drawEffects(ctx, deltaTime);
    this.handleBulletInteractions();
  }

  // 🔹 OPTIMIZACIÓN: Método de dibujo separado y optimizado
  drawHoles(ctx, deltaTime) {
    // Solo un composite operation para todos los agujeros
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = this.distortionStrength * 0.9;

    const glowOptions = { glow: { color: this.glowColor, blur: this.glowBlur } };
    
    for (const h of this.holes) {
      h.instance.update(deltaTime); // actualizar primero
      h.instance.draw(ctx, glowOptions);
    }

    ctx.restore();
  }

  ensureTwoHoles(force = false) {
    // 🔹 OPTIMIZACIÓN: Generar pool si no existe
    if (this.validPositionsPool.length === 0) {
      this.regenerateValidPositionsPool();
    }

    while (this.holes.length < this.maxActive) {
      const hole = this.trySpawnFromPool();
      if (!hole) {
        if (!force) break;
        const fallback = this.spawnAtRandomPosition();
        this.holes.push({ instance: fallback, bornAtFrame: this.frameCounter });
      } else {
        this.holes.push({ instance: hole, bornAtFrame: this.frameCounter });
      }
    }
  }

  // 🔹 OPTIMIZACIÓN: Spawn desde pool pre-calculado
  trySpawnFromPool() {
    if (this.validPositionsPool.length === 0) return null;

    // 🔹 Buscar posición válida respecto a agujeros existentes
    for (let i = 0; i < Math.min(10, this.validPositionsPool.length); i++) {
      const pos = this.validPositionsPool[i];
      const cx = pos.x + this.halfHoleSize;
      const cy = pos.y + this.halfHoleSize;

      // Verificar distancia a otros agujeros existentes
      let valid = true;
      for (const h of this.holes) {
        const other = h.instance.center();
        const distSq = (other.x - cx) ** 2 + (other.y - cy) ** 2;
        if (distSq < this.minHoleDistanceSquared) {
          valid = false;
          break;
        }
      }

      if (valid) {
        // Remover del pool y crear agujero
        this.validPositionsPool.splice(i, 1);
        return new BlackHole(this.canvas, pos.x, pos.y, this.holeSize);
      }
    }

    return null;
  }

  // Fallback: spawn en zona segura
  spawnAtRandomPosition() {
    const minY = this.padding + 80; // Margen superior (enemigos)
    const maxY = this.canvas.height * 0.65; // Máximo 65% de altura
    
    const x = Math.random() * (this.canvas.width - this.holeSize - this.padding * 2) + this.padding;
    const y = Math.random() * (maxY - minY) + minY;
    return new BlackHole(this.canvas, x, y, this.holeSize);
  }

  // 🔹 OPTIMIZACIÓN: Efectos con menos cálculos
  drawEffects(ctx, deltaTime) {
    // 🔹 Pre-calcular antes del loop
    const effectsToKeep = [];

    for (const e of this.effects) {
      if (e.framesLeft <= 0) continue;

      const alpha = e.framesLeft / e.duration;
      const invAlpha = 1 - alpha;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = Math.min(1, 0.9 * alpha);
      
      // 🔹 OPTIMIZACIÓN: Simplificar cálculo de shadowBlur
      const baseBlur = e.type === 'in' ? 30 : 18;
      ctx.shadowBlur = baseBlur * (1 + invAlpha);
      ctx.shadowColor = this.glowColor;
      
      ctx.beginPath();
      ctx.fillStyle = `rgba(170,160,255,${0.25 * alpha})`;
      ctx.arc(e.x, e.y, e.radius * (1 + invAlpha * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      e.framesLeft -= deltaTime;
      effectsToKeep.push(e);
    }

    this.effects = effectsToKeep;
  }

  pushEffect(x, y, options = {}) {
    this.effects.push({
      x,
      y,
      radius: options.radius ?? this.halfHoleSize,
      framesLeft: options.frames ?? 20,
      duration: options.frames ?? 20,
      type: options.type ?? 'in'
    });
  }

  // 🔹 OPTIMIZACIÓN: Reducir accesos a arrays
  handleBulletInteractions() {
    if (this.holes.length < 2) return;

    const holeA = this.holes[0].instance;
    const holeB = this.holes[1].instance;

    // 🔹 OPTIMIZACIÓN: Cachear referencias
    const bulletControllersCount = this.bulletControllers.length;

    for (let bcIdx = 0; bcIdx < bulletControllersCount; bcIdx++) {
      const bc = this.bulletControllers[bcIdx];
      const bullets = bc.bullets;
      const bulletsCount = bullets.length;

      for (let i = 0; i < bulletsCount; i++) {
        const bullet = bullets[i];

        if (!bullet.canBeTeleported()) continue;

        if (holeA.collideWith(bullet)) {
          this.teleportBullet(bullet, holeA, holeB);
        } else if (holeB.collideWith(bullet)) {
          this.teleportBullet(bullet, holeB, holeA);
        }
      }
    }
  }

  teleportBullet(bullet, srcHole, destHole) {
    const srcC = srcHole.center();
    const destC = destHole.center();
    
    this.pushEffect(srcC.x, srcC.y, { type: 'in', frames: 18, radius: this.holeSize * 0.6 });

    const speed = bullet.speed() || 3;
    
    // 🎯 Calcular centro del jugador
    const playerCenterX = this.player.x + this.player.width / 2;
    const playerCenterY = this.player.y + this.player.height / 2;
    
    // 🎯 Calcular ángulo hacia el jugador desde el portal de destino
    const angleToPlayer = Math.atan2(
      playerCenterY - destC.y,
      playerCenterX - destC.x
    );
    
    // 🎯 Agregar dispersión aleatoria (±15 grados para que no sea tan preciso)
    const dispersion = (Math.random() - 0.5) * (Math.PI / 6); // ±30° total
    const angleOut = angleToPlayer + dispersion;

    const exitOffset = this.halfHoleSize + 6;
    const cosAngle = Math.cos(angleOut);
    const sinAngle = Math.sin(angleOut);

    bullet.x = destC.x + cosAngle * exitOffset - bullet.width / 2;
    bullet.y = destC.y + sinAngle * exitOffset - bullet.height / 2;
    bullet.vx = cosAngle * speed;
    bullet.vy = sinAngle * speed;

    // 🔹 Cambio de ownership (sin cambios en lógica)
    if (bullet.owner === "player") {
      const playerController = this.bulletControllers.find(ctrl => ctrl.isPlayerControlled);
      const enemyController = this.bulletControllers.find(ctrl => !ctrl.isPlayerControlled);

      if (playerController && enemyController) {
        const idx = playerController.bullets.indexOf(bullet);
        if (idx >= 0) playerController.bullets.splice(idx, 1);
        bullet.owner = "enemy";
        enemyController.bullets.push(bullet);
      }
    }

    bullet.setTeleportCooldown(18);
    this.pushEffect(destC.x, destC.y, { type: 'out', frames: 18, radius: this.holeSize * 0.7 });
  }

  // Setters (sin cambios)
  setSpawnIntervalFrames(frames) { this.spawnIntervalFrames = frames; }
  setLifespanFrames(frames) { this.lifespanFrames = frames; }
  setMinDistanceToPlayer(px) { 
    this.minDistanceToPlayer = px;
    this.minDistanceSquared = px ** 2; // 🔹 Actualizar caché
  }
  setHoleSize(sz) { 
    this.holeSize = sz;
    this.halfHoleSize = sz / 2; // 🔹 Actualizar caché
    this.minHoleDistanceSquared = (sz * 1.6) ** 2; // 🔹 Actualizar caché
  }
  setGlowParams({ color, blur, strength } = {}) {
    if (color) this.glowColor = color;
    if (blur) this.glowBlur = blur;
    if (strength !== undefined) this.distortionStrength = strength;
  }
  
  // 🧹 Limpiar portales actuales
  clearHoles() {
    this.holes = [];
    this.effects = [];
  }
}
