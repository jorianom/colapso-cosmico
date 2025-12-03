import EnemyController from "./EnemyController.js";
import Player from "./Player.js";
import BulletController from "./BulletController.js";
import BlackHoleController from "./BlackHoleController.optimized.js";
import ParticlePool from "./ParticlePool.js";
import LevelManager from "./LevelManager.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 600;
canvas.height = 600;

const background = new Image();
background.src = "images/space.png";

const playerBulletController = new BulletController(canvas, 6, "white", true);
const enemyBulletController = new BulletController(canvas, 4, "red", false);
const enemyController = new EnemyController(
  canvas,
  enemyBulletController,
  playerBulletController
);
const player = new Player(canvas, 3, playerBulletController);

// 🎆 Sistema de partículas para explosiones
const particlePool = new ParticlePool(200);
enemyController.setParticlePool(particlePool);

const blackHoleController = new BlackHoleController(
  canvas,
  player,
  [playerBulletController, enemyBulletController],
  {
    spawnIntervalFrames: 60 * 10, // cada 10s
    lifespanFrames: 60 * 7,       // duran 7s
    minDistanceToPlayer: 140,
    holeSize: 86,                  // 96 * 0.9 = 86.4 ≈ 86 (-10%)
    glowColor: "rgba(140,120,255,0.95)",
    glowBlur: 26,
    distortionStrength: 0.7
  }
);

// 🎮 Sistema de niveles
const levelManager = new LevelManager(canvas);
levelManager.setControllers({
  enemyController,
  blackHoleController,
  player,
  playerBulletController,
  enemyBulletController,
  particlePool
});

let isGameOver = false;
let didWin = false;
let gameOverMessage = ""; // 📝 Mensaje fijo de game over
let lastFrameImage = null; // 🖼️ Captura del último frame antes de game over

function game(deltaTime) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

  // 🎮 Actualizar transición de nivel si está activa
  if (levelManager.isTransitioning) {
    // Dibujar elementos estáticos durante transición
    enemyController.draw(ctx, 0); // deltaTime = 0 para congelar
    player.draw(ctx, 0);
    
    levelManager.updateTransition(deltaTime);
    levelManager.drawTransition(ctx);
    return;
  }

  // Mostrar pantalla de game over si corresponde (ANTES de actualizar lógica)
  if (isGameOver) {
    // 🖼️ Mostrar último frame capturado como fondo
    if (lastFrameImage) {
      ctx.drawImage(lastFrameImage, 0, 0);
    }
    
    // 📝 Dibujar mensaje encima
    displayGameOver();
    return;
  }

  // Dibujar elementos del juego (solo si NO es game over)
  enemyController.draw(ctx, deltaTime);
  player.draw(ctx, deltaTime);
  playerBulletController.draw(ctx, deltaTime);
  enemyBulletController.draw(ctx, deltaTime);
  blackHoleController.draw(ctx, deltaTime);
  
  // 🎆 Actualizar y dibujar partículas (al final para que estén sobre todo)
  particlePool.update(deltaTime);
  particlePool.draw(ctx);

  checkGameOver();
  checkLevelComplete();
}


function displayGameOver() {
  if (!isGameOver) return;
  
  const levelInfo = levelManager.getLevelInfo();
  
  let text, subtext;
  if (didWin) {
    if (levelInfo.isLastLevel) {
      text = "¡VICTORIA CÓSMICA!";
      subtext = "Desafiaste a la gravedad misma";
    } else {
      text = "NIVEL COMPLETADO";
      subtext = "Escapaste de la ergosfera";
    }
  } else {
    text = gameOverMessage; // 📝 Usar mensaje guardado
    subtext = "La gravedad siempre gana...";
  }

  // 🔨 Reseteo completo del estado del contexto
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); // Resetear matriz de transformación
  ctx.globalCompositeOperation = "source-over"; // Resetear blending mode
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  
  // Texto principal
  ctx.fillStyle = "white";
  ctx.font = "50px 'Press Start 2P', Arial";
  ctx.shadowBlur = 20;
  ctx.shadowColor = didWin ? "#00ff00" : "#ff0000";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 - 20);
  
  // Subtexto
  ctx.font = "14px Courier New";
  ctx.shadowBlur = 10;
  ctx.shadowColor = didWin ? "#00ff00" : "#ff0000";
  ctx.fillText(subtext, canvas.width / 2, canvas.height / 2 + 30);
  
  ctx.restore();

  document.getElementById("play-again").style.display = "block";
}

function checkGameOver() {
  if (isGameOver) {
    return;
  }

  if (
    enemyBulletController.collideWith(player) ||
    playerBulletController.collideWith(player) ||
    enemyController.collideWith(player)
  ) {
    // 🎆 Solo iniciar muerte si no está muriendo ya
    if (!player.isDying) {
      player.startDeath();
      
      // 🎆 Spawn partículas de explosión del jugador
      particlePool.spawnExplosion(
        player.x + player.width / 2,
        player.y + player.height / 2,
        {
          color: ['#ffffff', '#00ffff', '#88ffff'],
          particleCount: 25,
          minSpeed: 2,
          maxSpeed: 4.5,
          minSize: 3,
          maxSize: 6,
          life: 50
        }
      );
      
      // ⏱️ Esperar a que termine la animación antes de game over
      setTimeout(() => {
        // 🖼️ Capturar el último frame del canvas
        lastFrameImage = new Image();
        lastFrameImage.src = canvas.toDataURL();
        
        isGameOver = true;
        // 📝 Elegir mensaje UNA SOLA VEZ
        const messages = [
          "COLAPSASTE",
          "ATRAPADO",
          "GAME OVER"
        ];
        gameOverMessage = messages[Math.floor(Math.random() * messages.length)];
        // 🧹 Limpiar partículas UNA SOLA VEZ al activar game over
        particlePool.clear();
      }, player.deathDuration * (1000 / 60));
    }
  }

  if (enemyController.enemyRows.length === 0) {
    const levelInfo = levelManager.getLevelInfo();
    
    if (levelInfo.isLastLevel) {
      // 🖼️ Capturar el último frame del canvas
      lastFrameImage = new Image();
      lastFrameImage.src = canvas.toDataURL();
      
      // Último nivel completado = victoria final
      didWin = true;
      isGameOver = true;
      // 🧹 Limpiar partículas UNA SOLA VEZ al activar game over
      particlePool.clear();
    } else {
      // Hay más niveles = iniciar transición
      levelManager.startTransition();
    }
  }
}

// 🎯 Verificar completación de nivel
function checkLevelComplete() {
  // Esta función se llama desde checkGameOver
}

// 🔘 Listener para botón de continuar nivel
document.getElementById('continue-level').addEventListener('click', () => {
  if (levelManager.isTransitioning) {
    levelManager.skipTransition();
  }
});

let lastFrameTime = performance.now();
let gameStarted = false; // 🎮 Control de inicio del juego

function loop(currentTime) {
  const deltaTime = (currentTime - lastFrameTime) / (1000 / 60); // normaliza a 60 FPS
  lastFrameTime = currentTime;

  game(deltaTime);
  requestAnimationFrame(loop);
}

// 🖼️ Dibujar frame inicial antes de empezar
function drawInitialFrame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
  
  // Dibujar elementos estáticos (sin actualizar lógica)
  enemyController.enemyRows.forEach(row => {
    row.forEach(enemy => enemy.draw(ctx, 0));
  });
  player.draw(ctx, 0);
}

// Dibujar frame inicial cuando cargue el fondo
background.onload = () => {
  drawInitialFrame();
};

// Si la imagen ya está cargada
if (background.complete) {
  drawInitialFrame();
}

// 🎮 Botón Start Game
document.getElementById('start-game').addEventListener('click', () => {
  if (!gameStarted) {
    gameStarted = true;
    document.getElementById('start-game').style.display = 'none';
    
    // 🔊 Iniciar diálogo después de la interacción del usuario
    if (window.startDialogueSystem) {
      window.startDialogueSystem();
    }
    
    requestAnimationFrame(loop);
  }
});
