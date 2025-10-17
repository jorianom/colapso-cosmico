// BlackHoleController.js
// Controla exactamente 2 agujeros (portales), spawn/despawn con intervalos,
// evita posición cercana al jugador, teletransporta balas preservando velocidad
// y aplica efectos visuales (glow + distorsión).

import BlackHole from "./BlackHole.js";

export default class BlackHoleController {
  constructor(canvas, playerRef, bulletControllers = [], options = {}) {
    this.canvas = canvas;
    this.player = playerRef; // referencia a la instancia Player
    this.bulletControllers = bulletControllers; // [playerBulletController, enemyBulletController]

    // opciones con valores por defecto
    this.spawnIntervalFrames = options.spawnIntervalFrames ?? 60 * 12; // intento spawn cada 12s
    this.lifespanFrames = options.lifespanFrames ?? 60 * 8; // duran 8s
    this.minDistanceToPlayer = options.minDistanceToPlayer ?? 140; // px
    this.holeSize = options.holeSize ?? 96;
    this.maxActive = 2; // fijo a 2 según requerimiento

    // glow / distorsión parámetros
    this.glowColor = options.glowColor ?? "rgba(120,110,255,0.95)";
    this.glowBlur = options.glowBlur ?? 22;
    this.distortionStrength = options.distortionStrength ?? 0.65; // usado para composite opacity

    // estado interno
    this.frameCounter = 0;
    this.holes = []; // [{ instance: BlackHole, bornAtFrame }]
    this.effects = []; // efectos temporales (entradas/salidas) para dibujar glow/flash: {x,y,framesLeft,type}
  }

  // main draw, llamado desde index.js
  draw(ctx) {
    this.frameCounter++;

    // control de spawn/despawn
    if (this.frameCounter % this.spawnIntervalFrames === 0) {
      this.ensureTwoHoles();
    }

    // remover holes expirados
    this.holes = this.holes.filter(h => this.frameCounter - h.bornAtFrame < this.lifespanFrames);

    // si por alguna razón hay menos de 2 (p.e. inicio) forzar spawn
    if (this.holes.length < 2) {
      this.ensureTwoHoles(true);
    }

    // ----- DIBUJADO CON DISTORSIÓN -----
    // primer paso: dibujar una capa de "distorsión" usando globalCompositeOperation
    ctx.save();
    // usaremos 'screen' para dar brillo/distorsión; alternar con 'multiply' si prefieres
    ctx.globalCompositeOperation = 'screen';
    // reducir alpha según distortion strength para controlar intensidad
    ctx.globalAlpha = this.distortionStrength * 0.9;

    // dibujar agujeros (con glow activo)
    for (const h of this.holes) {
      h.instance.draw(ctx, { glow: { color: this.glowColor, blur: this.glowBlur } });
    }

    ctx.restore();

    // dibujar efectos (glow flashes)
    this.drawEffects(ctx);

    // manejar interacción con balas (teletransporte)
    this.handleBulletInteractions();
  }

  // forzar creación hasta 2 agujeros (verifica distancia al jugador)
  ensureTwoHoles(force = false) {
    while (this.holes.length < this.maxActive) {
      const hole = this.trySpawnOne();
      if (!hole) {
        if (!force) break;
        // si no se pudo spawn por distancia, intenta con menos restricciones (evita bloqueo)
        const fallback = this.spawnAtRandomPosition();
        this.holes.push({ instance: fallback, bornAtFrame: this.frameCounter });
      } else {
        this.holes.push({ instance: hole, bornAtFrame: this.frameCounter });
      }
    }
  }

  // intentamos spawn en una posición válida; si no encuentra en X intentos devuelve null
  trySpawnOne() {
    const padding = 24;
    const attempts = 24;
    for (let i = 0; i < attempts; i++) {
      const x = Math.random() * (this.canvas.width - this.holeSize - padding * 2) + padding;
      const y = Math.random() * (this.canvas.height - this.holeSize - padding * 2) + padding;

      // verificar distancia al jugador
      const px = this.player.x + this.player.width / 2;
      const py = this.player.y + this.player.height / 2;
      const cx = x + this.holeSize / 2;
      const cy = y + this.holeSize / 2;
      const dist = Math.hypot(px - cx, py - cy);
      if (dist < this.minDistanceToPlayer) continue;

      // verificar distancia respecto al otro agujero si existe
      const other = this.holes.length > 0 ? this.holes[0].instance.center() : null;
      if (other) {
        const d2 = Math.hypot(other.x - cx, other.y - cy);
        if (d2 < this.holeSize * 1.6) continue; // evitar estar muy pegados
      }

      return new BlackHole(this.canvas, x, y, this.holeSize);
    }
    return null;
  }

  // fallback spawn si trySpawnOne falla repetidamente
  spawnAtRandomPosition() {
    const padding = 20;
    const x = Math.random() * (this.canvas.width - this.holeSize - padding * 2) + padding;
    const y = Math.random() * (this.canvas.height - this.holeSize - padding * 2) + padding;
    return new BlackHole(this.canvas, x, y, this.holeSize);
  }

  // dibujar efectos transitorios (glow flash cuando entra/sale)
  drawEffects(ctx) {
    // actualizar y dibujar
    this.effects = this.effects.filter(e => e.framesLeft > 0);
    for (const e of this.effects) {
      // efecto tipo: 'in' o 'out' -> dibuja glow circular con composite 'screen'
      const alpha = e.framesLeft / e.duration;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = Math.min(1, 0.9 * alpha);
      ctx.shadowBlur = (e.type === 'in' ? 30 : 18) * (1 + (1 - alpha));
      ctx.shadowColor = this.glowColor;
      ctx.beginPath();
      ctx.fillStyle = `rgba(170,160,255,${0.25 * alpha})`;
      ctx.arc(e.x, e.y, e.radius * (1 + (1 - alpha) * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      e.framesLeft--;
    }
  }

  // crear efecto
  pushEffect(x, y, options = {}) {
    this.effects.push({
      x,
      y,
      radius: options.radius ?? this.holeSize * 0.5,
      framesLeft: options.frames ?? 20,
      duration: options.frames ?? 20,
      type: options.type ?? 'in'
    });
  }

  // TELETRANSPORTE: detecta colisiones de balas con agujeros y las manda al otro agujero
  handleBulletInteractions() {
    if (this.holes.length < 2) return; // necesitamos un par

    const holeA = this.holes[0].instance;
    const holeB = this.holes[1].instance;

    // recorrer cada bulletController
    for (const bc of this.bulletControllers) {
      for (let i = 0; i < bc.bullets.length; i++) {
        const bullet = bc.bullets[i];

        // saltar si bullet tiene cooldown de teleport (evita loop infinito)
        if (!bullet.canBeTeleported()) continue;

        // si colisiona con A -> mover a B
        if (holeA.collideWith(bullet)) {
          this.teleportBullet(bullet, holeA, holeB);
        }
        // si colisiona con B -> mover a A
        else if (holeB.collideWith(bullet)) {
          this.teleportBullet(bullet, holeB, holeA);
        }
      }
    }
  }

  // Teletransporta una bala desde srcHole a destHole, preservando magnitud de velocidad
  // y rotando la dirección coherentemente con la línea entre agujeros.
  teleportBullet(bullet, srcHole, destHole) {
    // efecto visual en entrada
    const srcC = srcHole.center();
    const destC = destHole.center();
    this.pushEffect(srcC.x, srcC.y, { type: 'in', frames: 18, radius: this.holeSize * 0.6 });

    // calculamos magnitud de velocidad
    const speed = bullet.speed() || 3;

    // ángulo de entrada global
    const angleIn = Math.atan2(bullet.vy, bullet.vx);

    // ángulo entre centros (vector src->dest)
    const angleBetweenCenters = Math.atan2(destC.y - srcC.y, destC.x - srcC.x);

    // mapeo coherente: rotamos el vector de entrada por el ánguloBetweenCenters.
    // Esto "alinea" la dirección con la orientación entre portales.
    // (Comportamiento: si portals están alineados, la bala mantiene dirección; si opuestos, puede invertirse.)
    const angleOut = angleIn + angleBetweenCenters;

    // posicion de salida: centro del dest desplazado un poco hacia fuera del anillo para evitar recolisiones
    const exitOffset = (destHole.width / 2) + 6;
    const newX = destC.x + Math.cos(angleOut) * exitOffset - bullet.width / 2;
    const newY = destC.y + Math.sin(angleOut) * exitOffset - bullet.height / 2;

    // aplicar nueva pos y velocidad
    bullet.x = newX;
    bullet.y = newY;
    bullet.vx = Math.cos(angleOut) * speed;
    bullet.vy = Math.sin(angleOut) * speed;
    if (bullet.owner === "player") {
      // Elimina la bala del controlador del jugador
      const playerController = this.bulletControllers.find(
        (ctrl) => ctrl.isPlayerControlled
      );
      const enemyController = this.bulletControllers.find(
        (ctrl) => !ctrl.isPlayerControlled
      );

      if (playerController && enemyController) {
        const idx = playerController.bullets.indexOf(bullet);
        if (idx >= 0) playerController.bullets.splice(idx, 1);

        // Cambiamos su propiedad y la añadimos al controlador enemigo
        bullet.owner = "enemy";
        enemyController.bullets.push(bullet);
      }
    }
    // marcar cooldown para evitar reteletransportes inmediatos
    bullet.setTeleportCooldown(18);

    // efecto de salida visual
    this.pushEffect(destC.x, destC.y, { type: 'out', frames: 18, radius: this.holeSize * 0.7 });

    // opcional: si quieres reproducir sonido, hazlo aquí (ej: portal.wav)
  }

  // Permite modificar parámetros en tiempo de ejecución
  setSpawnIntervalFrames(frames) { this.spawnIntervalFrames = frames; }
  setLifespanFrames(frames) { this.lifespanFrames = frames; }
  setMinDistanceToPlayer(px) { this.minDistanceToPlayer = px; }
  setHoleSize(sz) { this.holeSize = sz; }
  setGlowParams({ color, blur, strength } = {}) {
    if (color) this.glowColor = color;
    if (blur) this.glowBlur = blur;
    if (strength !== undefined) this.distortionStrength = strength;
  }
}
