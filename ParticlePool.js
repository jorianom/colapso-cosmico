// ParticlePool.js - Sistema de partículas optimizado con object pooling
// 🚀 OPTIMIZACIONES:
// - Pool de tamaño fijo (zero garbage collection)
// - Solo actualiza partículas activas
// - Objetos planos (no clases) para mejor performance
// - Batch rendering con mínimas operaciones de canvas state

export default class ParticlePool {
  constructor(maxParticles = 200) {
    this.maxParticles = maxParticles;
    this.particles = [];
    this.activeCount = 0;
    
    // 🔹 Pre-crear todas las partículas (pool fijo)
    for (let i = 0; i < maxParticles; i++) {
      this.particles.push({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0,
        size: 0,
        color: '#ffffff',
        active: false
      });
    }
  }
  
  // 🎆 Crear explosión de partículas
  spawnExplosion(x, y, config = {}) {
    const {
      color = '#00ff00',
      particleCount = 10,
      minSpeed = 1.5,
      maxSpeed = 3.5,
      minSize = 2,
      maxSize = 4,
      life = 40,
      gravity = 0.05,
      randomLifeVariation = 10
    } = config;
    
    // 🔹 Limitar cantidad según disponibilidad
    const available = this.maxParticles - this.activeCount;
    const count = Math.min(particleCount, available);
    
    let spawned = 0;
    
    // 🔹 Buscar partículas inactivas y activarlas
    for (let i = 0; i < this.maxParticles && spawned < count; i++) {
      if (!this.particles[i].active) {
        const particle = this.particles[i];
        
        // Calcular ángulo para dispersión radial
        const angle = (Math.PI * 2 * spawned) / count + (Math.random() - 0.5) * 0.3;
        const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
        
        // Inicializar partícula
        particle.x = x;
        particle.y = y;
        particle.vx = Math.cos(angle) * speed;
        particle.vy = Math.sin(angle) * speed;
        particle.gravity = gravity;
        particle.life = life + (Math.random() - 0.5) * randomLifeVariation;
        particle.maxLife = particle.life;
        particle.size = minSize + Math.random() * (maxSize - minSize);
        particle.color = Array.isArray(color) 
          ? color[Math.floor(Math.random() * color.length)]
          : color;
        particle.active = true;
        
        spawned++;
        this.activeCount++;
      }
    }
  }
  
  // 🔄 Actualizar todas las partículas activas
  update(deltaTime = 1) {
    for (let i = 0; i < this.maxParticles; i++) {
      const particle = this.particles[i];
      
      // 🔹 Early exit: skip partículas inactivas
      if (!particle.active) continue;
      
      // Actualizar posición
      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;
      
      // Aplicar gravedad (opcional)
      if (particle.gravity) {
        particle.vy += particle.gravity * deltaTime;
      }
      
      // Decrementar vida
      particle.life -= deltaTime;
      
      // Desactivar si murió
      if (particle.life <= 0) {
        particle.active = false;
        this.activeCount--;
      }
    }
  }
  
  // 🎨 Dibujar todas las partículas activas
  draw(ctx) {
    // 🔹 Una sola operación save/restore para todas las partículas
    ctx.save();
    
    for (let i = 0; i < this.maxParticles; i++) {
      const particle = this.particles[i];
      
      // 🔹 Early exit: skip partículas inactivas
      if (!particle.active) continue;
      
      // Calcular opacidad (fade-out)
      const alpha = particle.life / particle.maxLife;
      ctx.globalAlpha = alpha;
      
      // Dibujar partícula (rectángulo simple = muy rápido)
      ctx.fillStyle = particle.color;
      ctx.fillRect(
        Math.round(particle.x),
        Math.round(particle.y),
        particle.size,
        particle.size
      );
    }
    
    ctx.restore();
  }
  
  // 🧹 Limpiar todas las partículas (útil para reset)
  clear() {
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles[i].active = false;
    }
    this.activeCount = 0;
  }
  
  // 📊 Debug: obtener info del pool
  getStats() {
    return {
      active: this.activeCount,
      available: this.maxParticles - this.activeCount,
      total: this.maxParticles
    };
  }
}
