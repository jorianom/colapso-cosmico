import EnemyController from "./EnemyController.js";
import Player from "./Player.js";
import BulletController from "./BulletController.js";
import BlackHoleController from "./BlackHoleController.js";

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

const blackHoleController = new BlackHoleController(
  canvas,
  player,
  [playerBulletController, enemyBulletController],
  {
    spawnIntervalFrames: 60 * 10, // cada 10s
    lifespanFrames: 60 * 7,       // duran 7s
    minDistanceToPlayer: 140,
    holeSize: 96,
    glowColor: "rgba(140,120,255,0.95)",
    glowBlur: 26,
    distortionStrength: 0.7
  }
);
let isGameOver = false;
let didWin = false;

function game(deltaTime) {
  if (isGameOver) {
    displayGameOver();
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

  enemyController.draw(ctx, deltaTime);
  player.draw(ctx, deltaTime);
  playerBulletController.draw(ctx, deltaTime);
  enemyBulletController.draw(ctx, deltaTime);
  blackHoleController.draw(ctx, deltaTime);

  checkGameOver();
}


function displayGameOver() {
  if (isGameOver) {
    let text = didWin ? "YOU WIN!" : "GAME OVER";
    let textOffset = didWin ? 4.3 : 6.5;

    ctx.fillStyle = "white";
    ctx.font = "70px Arial";
    ctx.fillText(text, canvas.width / textOffset, canvas.height / 2);

    document.getElementById("play-again").style.display = "block";
  }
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
    isGameOver = true;
  }

  if (enemyController.enemyRows.length === 0) {
    didWin = true;
    isGameOver = true;
  }
}
let lastFrameTime = performance.now();

function loop(currentTime) {
  const deltaTime = (currentTime - lastFrameTime) / (1000 / 60); // normaliza a 60 FPS
  lastFrameTime = currentTime;

  game(deltaTime);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
