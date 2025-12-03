export default class Player {
  rightPressed = false;
  leftPressed = false;
  shootPressed = false;

  constructor(canvas, velocity, bulletController) {
    this.canvas = canvas;
    this.velocity = velocity;
    this.bulletController = bulletController;

    this.x = this.canvas.width / 2;
    this.y = this.canvas.height - 50;
    this.width = 50;
    this.height = 48;
    this.image = new Image();
    this.image.src = "images/player.png";
    
    // 🎆 Propiedades de animación de muerte
    this.isDying = false;
    this.deathTimer = 0;
    this.deathDuration = 60; // frames (~1s @ 60fps)

    document.addEventListener("keydown", this.keydown);
    document.addEventListener("keyup", this.keyup);
  }

  draw(ctx, deltaTime) {
    // 🎆 Animación de muerte
    if (this.isDying) {
      this.updateDeathAnimation(deltaTime);
      this.drawDeathAnimation(ctx);
      return;
    }
    
    if (this.shootPressed === true) {
      this.bulletController.shoot(this.x + this.width / 2, this.y, 4, 10);
    }
    this.move(deltaTime);
    this.collideWithWalls();
    ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
  }

  collideWithWalls() {
    // left wall
    if (this.x < 0) {
      this.x = 0;
    }

    // right wall
    if (this.x > this.canvas.width - this.width) {
      this.x = this.canvas.width - this.width;
    }
  }

  move(deltaTime) {
    if (this.rightPressed) {
      this.x += this.velocity * deltaTime;
    } else if (this.leftPressed) {
      this.x += -this.velocity * deltaTime;
    }
  }

  keydown = (event) => {
    if (event.code === "ArrowRight") {
      this.rightPressed = true;
    }
    if (event.code === "ArrowLeft") {
      this.leftPressed = true;
    }
    if (event.code === "Space") {
      this.shootPressed = true;
    }
  };

  keyup = (event) => {
    if (event.code === "ArrowRight") {
      this.rightPressed = false;
    }
    if (event.code === "ArrowLeft") {
      this.leftPressed = false;
    }
    if (event.code === "Space") {
      this.shootPressed = false;
    }
  };
  
  // 🎆 Iniciar animación de muerte
  startDeath() {
    this.isDying = true;
    this.deathTimer = 0;
  }
  
  // 🔄 Actualizar animación de muerte
  updateDeathAnimation(deltaTime) {
    this.deathTimer += deltaTime;
  }
  
  // 🎨 Dibujar animación de muerte (fade-out + rotación)
  drawDeathAnimation(ctx) {
    const progress = this.deathTimer / this.deathDuration;
    
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    ctx.rotate(progress * Math.PI * 2); // Giro completo
    ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
    ctx.restore();
  }
  
  // ✅ Verificar si la animación terminó
  isDeathComplete() {
    return this.deathTimer >= this.deathDuration;
  }
  
  // 🔄 Resetear jugador para nuevo nivel
  reset() {
    this.x = this.canvas.width / 2;
    this.y = this.canvas.height - 50;
    this.isDying = false;
    this.deathTimer = 0;
    this.rightPressed = false;
    this.leftPressed = false;
    this.shootPressed = false;
  }
  
  // 🔧 Actualizar velocidad
  setVelocity(vel) {
    this.velocity = vel;
  }
}
