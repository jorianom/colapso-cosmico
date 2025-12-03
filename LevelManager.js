// LevelManager.js - Sistema de gestión de niveles con transiciones
// 🎮 Maneja configuraciones de dificultad y pantallas de transición

export default class LevelManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.currentLevel = 1;
    this.maxLevel = 2;
    
    // 🎯 Configuraciones por nivel
    this.levelConfigs = {
      1: {
        name: "Horizonte de Eventos",
        message: "Has cruzado el horizonte de eventos. Nada puede escapar...",
        enemyXVelocity: 0.5,
        enemyYVelocity: 0.5,
        enemyFireRate: 100,
        portalSpawnInterval: 60 * 10,  // 10s
        portalLifespan: 60 * 7,        // 7s
        portalSize: 96,
        playerSpeed: 3,
        bulletSpeed: 6
      },
      2: {
        name: "Disco de Acreción",
        message: "El disco de acreción gira a velocidades increíbles. ¡La materia se calienta a millones de grados!",
        enemyXVelocity: 0.7,           // +40%
        enemyYVelocity: 0.7,
        enemyFireRate: 70,             // -30% (más frecuente)
        portalSpawnInterval: 60 * 8,   // 8s
        portalLifespan: 60 * 6,        // 6s
        portalSize: 96,
        playerSpeed: 3.3,              // +10%
        bulletSpeed: 6.5               // +8%
      }
    };
    
    // Estado de transición
    this.isTransitioning = false;
    this.transitionTimer = 0;
    this.transitionDuration = 120; // frames (~2s)
    this.canSkip = false;
    this.skipTimer = 60; // Permitir skip después de 1s
    
    // Referencias (se inyectarán)
    this.enemyController = null;
    this.blackHoleController = null;
    this.player = null;
    this.playerBulletController = null;
    this.enemyBulletController = null;
    this.particlePool = null;
  }
  
  // 🔗 Inyectar referencias a controladores
  setControllers(controllers) {
    this.enemyController = controllers.enemyController;
    this.blackHoleController = controllers.blackHoleController;
    this.player = controllers.player;
    this.playerBulletController = controllers.playerBulletController;
    this.enemyBulletController = controllers.enemyBulletController;
    this.particlePool = controllers.particlePool;
  }
  
  // 📊 Obtener configuración del nivel actual
  getCurrentConfig() {
    return this.levelConfigs[this.currentLevel];
  }
  
  // ▶️ Iniciar transición al siguiente nivel
  startTransition() {
    if (this.currentLevel >= this.maxLevel) {
      return false; // No hay más niveles
    }
    
    this.isTransitioning = true;
    this.transitionTimer = 0;
    this.canSkip = false;
    
    // 🧹 Limpiar elementos activos
    if (this.particlePool) this.particlePool.clear();
    if (this.playerBulletController) this.playerBulletController.clearAllBullets();
    if (this.enemyBulletController) this.enemyBulletController.clearAllBullets();
    
    return true;
  }
  
  // ⏭️ Saltar transición
  skipTransition() {
    if (this.canSkip && this.isTransitioning) {
      this.completeTransition();
    }
  }
  
  // ✅ Completar transición y cargar siguiente nivel
  completeTransition() {
    // Ocultar botón de continuar
    const continueBtn = document.getElementById('continue-level');
    if (continueBtn) continueBtn.style.display = 'none';
    
    this.currentLevel++;
    this.isTransitioning = false;
    this.transitionTimer = 0;
    this.canSkip = false;
    
    // 🔄 Aplicar configuración del nuevo nivel
    this.applyLevelConfig();
  }
  
  // 🔧 Aplicar configuración del nivel actual
  applyLevelConfig() {
    const config = this.getCurrentConfig();
    
    // Resetear controladores
    if (this.enemyController) {
      this.enemyController.setVelocity(config.enemyXVelocity, config.enemyYVelocity);
      this.enemyController.setFireRate(config.enemyFireRate);
      this.enemyController.resetEnemies();
    }
    
    if (this.blackHoleController) {
      this.blackHoleController.setSpawnIntervalFrames(config.portalSpawnInterval);
      this.blackHoleController.setLifespanFrames(config.portalLifespan);
      this.blackHoleController.setHoleSize(config.portalSize);
      this.blackHoleController.clearHoles();
    }
    
    if (this.player) {
      this.player.setVelocity(config.playerSpeed);
      this.player.reset();
    }
    
    if (this.playerBulletController) {
      this.playerBulletController.setBulletSpeed(config.bulletSpeed);
    }
  }
  
  // 🔄 Actualizar estado de transición
  updateTransition(deltaTime) {
    if (!this.isTransitioning) return;
    
    this.transitionTimer += deltaTime;
    
    // Habilitar botón continuar después de 1s
    if (this.transitionTimer >= this.skipTimer) {
      this.canSkip = true;
      // Mostrar botón de continuar
      const continueBtn = document.getElementById('continue-level');
      if (continueBtn) continueBtn.style.display = 'block';
    }
    
    // ❌ YA NO auto-completar, esperar botón
  }
  
  // 🎨 Dibujar pantalla de transición
  drawTransition(ctx) {
    if (!this.isTransitioning) return;
    
    const config = this.levelConfigs[this.currentLevel + 1];
    if (!config) return;
    
    const progress = Math.min(this.transitionTimer / 60, 1); // Fade-in en 1s
    
    ctx.save();
    
    // Resetear transformaciones y estado
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    
    // Overlay oscuro
    ctx.fillStyle = `rgba(0, 0, 0, ${0.85 * progress})`;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Aplicar alpha para fade-in del texto
    ctx.globalAlpha = progress;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    // Título del nivel
    ctx.font = "32px 'Press Start 2P', Arial";
    ctx.fillStyle = "#00ff00";
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#00ff00";
    
    const titleY = this.canvas.height / 2 - 80;
    ctx.fillText("NIVEL COMPLETADO", this.canvas.width / 2, titleY);
    
    // Nombre del siguiente nivel
    ctx.font = "24px 'Press Start 2P', Arial";
    ctx.fillStyle = "#00ffff";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#00ffff";
    
    const nameY = titleY + 60;
    ctx.fillText(`"${config.name}"`, this.canvas.width / 2, nameY);
    
    // Mensaje educativo
    ctx.font = "14px Courier New";
    ctx.fillStyle = "#ffffff";
    ctx.shadowBlur = 5;
    ctx.shadowColor = "#00ff00";
    
    const messageY = nameY + 50;
    this.wrapText(ctx, config.message, this.canvas.width / 2, messageY, this.canvas.width - 100, 22);
    
    ctx.restore();
  }
  
  // 📝 Función helper para texto multilínea
  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;
    
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line, x, currentY);
        line = words[i] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
  }
  
  // 📊 Obtener info del nivel actual
  getLevelInfo() {
    return {
      current: this.currentLevel,
      max: this.maxLevel,
      name: this.getCurrentConfig().name,
      isLastLevel: this.currentLevel === this.maxLevel
    };
  }
}
