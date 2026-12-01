import { CONFIG, checkCollision } from "./config.js";
import { Player } from "./player.js";
import { Level } from "./level.js";
import { audio } from "./audio.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const player = new Player();
const level = new Level();
const keys = {};

let gameState = "MENU";
let menuTimer = 0;

let cameraY = 0;
let score = 0;
let bonusScore = 0;
let bestScore = parseInt(localStorage.getItem("torreInfinitaBest")) || 0;
let recordBeatenThisRun = false;

const MAX_COMBO_TIME = 90;
let combo = 0;
let maxComboThisRun = 0;
let comboTimer = 0;
let comboPopScale = 1;
const floatingTexts = [];

const PIXEL_FONT = {
  D: ["1111 ", "1   1", "1   1", "1   1", "1111 "],
  O: [" 111 ", "1   1", "1   1", "1   1", " 111 "],
  N: ["1   1", "11  1", "1 1 1", "1  11", "1   1"],
  "'": ["  1  ", "  1  ", "     ", "     ", "     "],
  T: ["11111", "  1  ", "  1  ", "  1  ", "  1  "],
  F: ["11111", "1    ", "1111 ", "1    ", "1    "],
  A: [" 111 ", "1   1", "11111", "1   1", "1   1"],
  L: ["1    ", "1    ", "1    ", "1    ", "11111"],
  " ": ["     ", "     ", "     ", "     ", "     "],
};

function drawPixelText(
  text,
  centerX,
  startY,
  pixelSize,
  topColor,
  bottomColor,
) {
  const charW = 5 * pixelSize;
  const spacing = pixelSize;
  const totalW = text.length * charW + (text.length - 1) * spacing;
  let curX = Math.floor(centerX - totalW / 2);

  for (let i = 0; i < text.length; i++) {
    const glyph = PIXEL_FONT[text[i]];
    if (glyph) {
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          if (glyph[r][c] === "1") {
            const px = curX + c * pixelSize;
            const py = startY + r * pixelSize;

            ctx.fillStyle = "#0a0a0f";
            ctx.fillRect(px + pixelSize, py + pixelSize, pixelSize, pixelSize);

            ctx.fillStyle = r < 3 ? topColor : bottomColor;
            ctx.fillRect(px, py, pixelSize, pixelSize);
          }
        }
      }
    }
    curX += charW + spacing;
  }
}

function saveBestScore() {
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("torreInfinitaBest", bestScore.toString());
  }
}

function setupScene() {
  cameraY = 0;
  score = 0;
  bonusScore = 0;
  recordBeatenThisRun = false;

  combo = 0;
  maxComboThisRun = 0;
  comboTimer = 0;
  comboPopScale = 1;
  floatingTexts.length = 0;

  player.reset();
  level.reset();
}

function startGame() {
  setupScene();
  gameState = "PLAYING";
  audio.setDangerLevel(0);
  audio.startMusic();
}

function togglePause() {
  if (gameState === "PLAYING") {
    gameState = "PAUSED";
    audio.stopMusic();
  } else if (gameState === "PAUSED") {
    gameState = "PLAYING";
    audio.startMusic();
  }
}

function spawnFloatingText(x, y, text, color) {
  floatingTexts.push({
    x: x,
    y: y,
    text: text,
    color: color,
    vy: -1.4,
    life: 42,
  });
}

function handleClimbCombo(landX, landY) {
  if (comboTimer > 0) {
    combo++;
    if (combo > maxComboThisRun) maxComboThisRun = combo;
    comboPopScale = 1.65;
    audio.comboHit(combo);

    const extraMeters = Math.min(Math.floor(combo / 2) + 1, 10);
    bonusScore += extraMeters;

    const color = combo >= 10 ? "#ff2a55" : combo >= 5 ? "#e67e22" : "#f1c40f";
    spawnFloatingText(landX, landY - 12, "+" + extraMeters + "m", color);

    if (combo >= 5) {
      level.spawnParticles(
        landX,
        landY + player.height,
        color,
        Math.min(combo, 14),
      );
    }
  } else {
    combo = 1;
    if (maxComboThisRun === 0) maxComboThisRun = 1;
  }

  comboTimer = MAX_COMBO_TIME;
}

// --- CONTROLES DE TECLADO ---
window.addEventListener("keydown", (e) => {
  audio.init();

  if (e.code === "KeyM") {
    audio.toggleMute();
    return;
  }

  if (e.code === "KeyP" || e.code === "Escape") {
    togglePause();
    return;
  }

  if (gameState === "MENU") {
    if (e.code === "Space" || e.code === "Enter") {
      audio.jump();
      startGame();
    }
    return;
  }

  if (gameState === "GAMEOVER") {
    if (e.code === "Space" || e.code === "KeyR" || e.code === "Enter") {
      startGame();
    }
    return;
  }

  if (gameState === "PLAYING") {
    if (
      (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") &&
      !keys[e.code]
    ) {
      player.bufferJump();
    }
  }
  keys[e.code] = true;
});

window.addEventListener("keyup", (e) => {
  if (gameState === "PLAYING") {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      player.cutJump();
    }
  }
  keys[e.code] = false;
});

// --- CONTROLES TÁCTILES MULTITOUCH PARA MÓVIL ---
function setupTouchControls() {
  const btnLeft = document.getElementById("btn-left");
  const btnRight = document.getElementById("btn-right");
  const btnJump = document.getElementById("btn-jump");
  const btnPause = document.getElementById("btn-pause-touch");

  // Tocar el canvas en MENU, PAUSED o GAMEOVER inicia/reanuda
  canvas.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      audio.init();

      if (gameState === "MENU") {
        audio.jump();
        startGame();
      } else if (gameState === "GAMEOVER") {
        startGame();
      } else if (gameState === "PAUSED") {
        togglePause();
      }
    },
    { passive: false },
  );

  if (btnPause) {
    btnPause.addEventListener(
      "touchstart",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        audio.init();
        togglePause();
      },
      { passive: false },
    );
  }

  // Gestión de botones direccionales permitiendo deslizar el pulgar entre Izquierda y Derecha
  function updateDirectionFromTouches(e) {
    e.preventDefault();
    audio.init();

    if (gameState === "MENU" || gameState === "GAMEOVER") {
      startGame();
      return;
    }

    let leftPressed = false;
    let rightPressed = false;

    const leftRect = btnLeft.getBoundingClientRect();
    const rightRect = btnRight.getBoundingClientRect();

    for (let i = 0; i < e.touches.length; i++) {
      const t = e.touches[i];
      if (
        t.clientX >= leftRect.left - 10 &&
        t.clientX <= leftRect.right + 6 &&
        t.clientY >= leftRect.top - 15 &&
        t.clientY <= leftRect.bottom + 15
      ) {
        leftPressed = true;
      }
      if (
        t.clientX >= rightRect.left - 6 &&
        t.clientX <= rightRect.right + 10 &&
        t.clientY >= rightRect.top - 15 &&
        t.clientY <= rightRect.bottom + 15
      ) {
        rightPressed = true;
      }
    }

    keys["ArrowLeft"] = leftPressed;
    keys["ArrowRight"] = rightPressed;

    btnLeft.classList.toggle("active", leftPressed);
    btnRight.classList.toggle("active", rightPressed);
  }

  if (btnLeft && btnRight) {
    [btnLeft, btnRight].forEach((btn) => {
      btn.addEventListener("touchstart", updateDirectionFromTouches, {
        passive: false,
      });
      btn.addEventListener("touchmove", updateDirectionFromTouches, {
        passive: false,
      });
      btn.addEventListener("touchend", updateDirectionFromTouches, {
        passive: false,
      });
      btn.addEventListener("touchcancel", updateDirectionFromTouches, {
        passive: false,
      });
    });
  }

  if (btnJump) {
    btnJump.addEventListener(
      "touchstart",
      (e) => {
        e.preventDefault();
        audio.init();
        btnJump.classList.add("active");

        if (gameState === "MENU" || gameState === "GAMEOVER") {
          startGame();
          return;
        }

        if (gameState === "PLAYING" && !keys["Space"]) {
          player.bufferJump();
        }
        keys["Space"] = true;
      },
      { passive: false },
    );

    const releaseJump = (e) => {
      e.preventDefault();
      btnJump.classList.remove("active");
      if (gameState === "PLAYING") {
        player.cutJump();
      }
      keys["Space"] = false;
    };

    btnJump.addEventListener("touchend", releaseJump, { passive: false });
    btnJump.addEventListener("touchcancel", releaseJump, { passive: false });
  }
}

setupTouchControls();

function handlePlayerHit(particleColor = "#e74c3c", isLavaOrFall = false) {
  if (player.invulnTimer > 0 && !isLavaOrFall) return;

  if (combo >= 2) {
    audio.comboBreak();
  }
  combo = 0;
  comboTimer = 0;

  const isDead = player.takeDamage(isLavaOrFall);

  if (isDead) {
    audio.stopMusic();
    audio.death();
    level.triggerShake(6, 14);
    level.spawnParticles(
      player.x + player.width / 2,
      player.y + player.height / 2,
      particleColor,
      24,
    );
    gameState = "GAMEOVER";
    saveBestScore();
  } else {
    audio.hurt();
    level.triggerShake(4, 10);
    level.spawnParticles(
      player.x + player.width / 2,
      player.y + player.height / 2,
      particleColor,
      14,
    );
  }
}

function updateMenuBackground() {
  menuTimer++;
  level.lavaY = 588;
  level.lavaTimer += 0.1;

  if (Math.random() < 0.35) {
    const bubbleX =
      CONFIG.WALL_WIDTH +
      Math.random() * (CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2);
    const bubbleColor = Math.random() > 0.4 ? "#f39c12" : "#e74c3c";
    level.particles.push({
      x: bubbleX,
      y: level.lavaY,
      vx: (Math.random() - 0.5) * 1.2,
      vy: -1.5 - Math.random() * 2,
      size: Math.random() > 0.5 ? 4 : 2,
      color: bubbleColor,
      life: 22 + Math.random() * 14,
    });
  }

  for (let i = level.particles.length - 1; i >= 0; i--) {
    const p = level.particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    if (p.life <= 0) level.particles.splice(i, 1);
  }
}

function update() {
  if (gameState === "PAUSED") return;

  if (gameState === "MENU") {
    updateMenuBackground();
    return;
  }

  if (gameState === "GAMEOVER") {
    if (level.shakeTimer > 0) level.shakeTimer--;
    return;
  }

  if (comboTimer > 0) {
    comboTimer--;
    if (comboTimer <= 0) {
      if (combo >= 2) {
        audio.comboBreak();
      }
      combo = 0;
    }
  }
  comboPopScale += (1 - comboPopScale) * 0.18;

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y += ft.vy;
    ft.life--;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  const currentBiome = level.getBiome(score);

  level.update(cameraY, score, player);
  player.update(
    keys,
    level.platforms,
    (x, y, color, count) => level.spawnParticles(x, y, color, count),
    level.windForce,
    currentBiome.slippery,
    (landX, landY) => handleClimbCombo(landX, landY),
  );

  const distToLava = level.lavaY - (player.y + player.height);
  const dangerRatio = 1 - Math.max(0, Math.min(1, (distToLava - 40) / 200));
  audio.setDangerLevel(dangerRatio);

  for (let i = level.pickups.length - 1; i >= 0; i--) {
    const item = level.pickups[i];
    if (item.type === "heart" && checkCollision(player, item)) {
      audio.heal();
      if (player.lives < player.maxLives) {
        player.lives++;
        level.spawnParticles(item.x + 7, item.y + 6, "#e74c3c", 18);
        spawnFloatingText(item.x + 7, item.y - 6, "+1 VIDA", "#e74c3c");
      } else {
        bonusScore += 25;
        level.spawnParticles(item.x + 7, item.y + 6, "#f1c40f", 18);
        spawnFloatingText(item.x + 7, item.y - 6, "+25m", "#f1c40f");
      }
      level.pickups.splice(i, 1);
    }
  }

  for (let spike of level.spikes) {
    if (checkCollision(player, spike)) {
      handlePlayerHit("#e74c3c", false);
      if (gameState === "GAMEOVER") return;
    }
  }

  for (let e of level.enemies) {
    if ((e.type === "geyser" || e.type === "lightning") && !e.active) continue;

    if (checkCollision(player, e)) {
      handlePlayerHit("#f39c12", false);
      if (gameState === "GAMEOVER") return;
    }
  }

  const targetCameraY = player.y - CONFIG.HEIGHT * 0.42;
  if (targetCameraY < cameraY) {
    cameraY = targetCameraY;
  }

  const currentAltitude =
    Math.max(0, Math.floor((540 - player.y) / 10)) + bonusScore;
  if (currentAltitude > score) {
    score = currentAltitude;
    if (bestScore > 0 && score > bestScore && !recordBeatenThisRun) {
      recordBeatenThisRun = true;
      audio.newRecord();
    }
  }

  if (
    player.y + player.height - 4 >= level.lavaY ||
    player.y > cameraY + CONFIG.HEIGHT + 20
  ) {
    if (player.y > cameraY + CONFIG.HEIGHT) {
      player.y = cameraY + CONFIG.HEIGHT - player.height;
    }
    handlePlayerHit("#f39c12", true);
  }
}

function drawPixelHeart(x, y, filled) {
  const heart = [
    " 11 11 ",
    "1111111",
    "1111111",
    " 11111 ",
    "  111  ",
    "   1   ",
  ];
  ctx.fillStyle = filled ? "#e74c3c" : "#2c3e50";
  for (let r = 0; r < heart.length; r++) {
    for (let c = 0; c < heart[r].length; c++) {
      if (heart[r][c] === "1") {
        ctx.fillRect(x + c * 2, y + r * 2, 2, 2);
      }
    }
  }
  if (filled) {
    ctx.fillStyle = "#f5b7b1";
    ctx.fillRect(x + 2, y + 2, 2, 2);
  }
}

function drawComboIndicator() {
  if (combo < 2 || gameState !== "PLAYING") return;

  const ratio = comboTimer / MAX_COMBO_TIME;
  const isUrgent = ratio < 0.3;

  let mainColor = "#f1c40f";
  let label = "FLOW";
  let baseFontSize = 26;

  if (combo >= 10) {
    mainColor = "#ff2a55";
    label = "FIEBRE!";
    baseFontSize = 38;
  } else if (combo >= 5) {
    mainColor = "#e67e22";
    label = "EN RACHA";
    baseFontSize = 32;
  }

  let shakeX = 0;
  let shakeY = 0;
  if (isUrgent || combo >= 8) {
    const amp = isUrgent ? 3 : 1.5;
    shakeX = (Math.random() - 0.5) * amp * 2;
    shakeY = (Math.random() - 0.5) * amp * 2;
  }

  const posX = CONFIG.WIDTH - 86 + shakeX;
  const posY = 102 + shakeY;

  ctx.save();
  ctx.translate(posX, posY);
  ctx.scale(comboPopScale, comboPopScale);

  ctx.textAlign = "center";
  ctx.font = "bold 11px 'Courier New', monospace";
  ctx.fillStyle = "#0a0a0f";
  ctx.fillText(label, 2, -22);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, 0, -24);

  ctx.font = "bold " + baseFontSize + "px 'Courier New', monospace";
  ctx.fillStyle = "#0a0a0f";
  ctx.fillText("x" + combo, 3, 5);
  ctx.fillStyle =
    isUrgent && Math.floor(comboTimer / 3) % 2 === 0 ? "#ffffff" : mainColor;
  ctx.fillText("x" + combo, 0, 2);

  const barW = 64;
  const barH = 6;
  ctx.fillStyle = "#0a0a0f";
  ctx.fillRect(-barW / 2 - 1, 10, barW + 2, barH + 2);
  ctx.fillStyle = "#2c3e50";
  ctx.fillRect(-barW / 2, 11, barW, barH);
  ctx.fillStyle = isUrgent ? "#e74c3c" : mainColor;
  ctx.fillRect(-barW / 2, 11, Math.floor(barW * ratio), barH);

  ctx.restore();
  ctx.textAlign = "left";
}

function drawFloatingTexts() {
  ctx.textAlign = "center";
  ctx.font = "bold 13px 'Courier New', monospace";
  for (let ft of floatingTexts) {
    const sx = Math.floor(ft.x);
    const sy = Math.floor(ft.y - cameraY);
    ctx.fillStyle = "#0a0a0f";
    ctx.fillText(ft.text, sx + 1, sy + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, sx, sy);
  }
  ctx.textAlign = "left";
}

function drawMenuOverlay() {
  ctx.fillStyle = "rgba(10, 10, 16, 0.55)";
  ctx.fillRect(
    CONFIG.WALL_WIDTH,
    0,
    CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2,
    CONFIG.HEIGHT,
  );

  drawPixelText("DON'T", CONFIG.WIDTH / 2, 120, 10, "#ffffff", "#f1c40f");
  drawPixelText("FALL", CONFIG.WIDTH / 2, 185, 11, "#f39c12", "#e74c3c");

  ctx.textAlign = "center";
  ctx.fillStyle = "#bdc3c7";
  ctx.font = "bold 14px 'Courier New', monospace";
  ctx.fillText("by Álvaro González", CONFIG.WIDTH / 2, 265);

  ctx.fillStyle = "rgba(13, 13, 18, 0.85)";
  ctx.fillRect(110, 300, CONFIG.WIDTH - 220, 42);
  ctx.strokeStyle = "#f1c40f";
  ctx.lineWidth = 2;
  ctx.strokeRect(110, 300, CONFIG.WIDTH - 220, 42);

  ctx.fillStyle = "#f1c40f";
  ctx.font = "bold 16px 'Courier New', monospace";
  ctx.fillText("RÉCORD ACTUAL: " + bestScore + "m", CONFIG.WIDTH / 2, 326);

  if (Math.floor(menuTimer / 28) % 2 === 0) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px 'Courier New', monospace";
    ctx.fillText("PULSA [ESPACIO] O TOCA PANTALLA", CONFIG.WIDTH / 2, 415);
  }

  ctx.fillStyle = "#85929e";
  ctx.font = "12px 'Courier New', monospace";
  ctx.fillText("[A/D] MOVER   [ESPACIO] SALTAR", CONFIG.WIDTH / 2, 475);
  ctx.fillText("[P] PAUSA     [M] SILENCIAR", CONFIG.WIDTH / 2, 495);

  ctx.textAlign = "left";
}

function drawPauseOverlay() {
  ctx.fillStyle = "rgba(10, 10, 15, 0.78)";
  ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

  ctx.fillStyle = "#161622";
  ctx.fillRect(80, 240, CONFIG.WIDTH - 160, 140);
  ctx.strokeStyle = "#f1c40f";
  ctx.lineWidth = 4;
  ctx.strokeRect(80, 240, CONFIG.WIDTH - 160, 140);

  ctx.textAlign = "center";
  ctx.fillStyle = "#f1c40f";
  ctx.font = "bold 28px 'Courier New', monospace";
  ctx.fillText("PAUSA", CONFIG.WIDTH / 2, 295);

  ctx.fillStyle = "#ecf0f1";
  ctx.font = "14px 'Courier New', monospace";
  ctx.fillText("PULSA [P] O TOCA PARA SEGUIR", CONFIG.WIDTH / 2, 340);
  ctx.textAlign = "left";
}

function drawHUD() {
  const biome = level.getBiome(score);

  ctx.fillStyle = "rgba(13, 13, 18, 0.80)";
  ctx.fillRect(36, 10, CONFIG.WIDTH - 72, 46);
  ctx.strokeStyle = "#4a4a68";
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 10, CONFIG.WIDTH - 72, 46);

  ctx.fillStyle = "#f1c40f";
  ctx.font = "bold 15px 'Courier New', monospace";
  ctx.fillText("ALTURA: " + score + "m", 46, 28);

  ctx.fillStyle = "#bdc3c7";
  ctx.fillText("RÉCORD: " + bestScore + "m", 190, 28);

  ctx.fillStyle = biome.platTop;
  ctx.font = "bold 12px 'Courier New', monospace";
  let zoneLabel = "ZONA: " + biome.name;
  if (biome.wind) {
    zoneLabel += level.windDirection > 0 ? " [VIENTO >>>]" : " [<<< VIENTO]";
  } else if (biome.slippery) {
    zoneLabel += " [HIELO]";
  }
  ctx.fillText(zoneLabel, 46, 46);

  for (let i = 0; i < player.maxLives; i++) {
    drawPixelHeart(346 + i * 18, 18, i < player.lives);
  }

  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < player.jumpsLeft ? "#3498db" : "#2c3e50";
    ctx.fillRect(392 + i * 14, 18, 8, 12);
  }

  drawComboIndicator();

  if (gameState === "GAMEOVER") {
    ctx.fillStyle = "rgba(10, 10, 15, 0.88)";
    ctx.fillRect(60, 210, CONFIG.WIDTH - 120, 200);
    ctx.strokeStyle = "#e74c3c";
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 210, CONFIG.WIDTH - 120, 200);

    ctx.fillStyle = "#e74c3c";
    ctx.font = "bold 28px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("HAS CAÍDO", CONFIG.WIDTH / 2, 260);

    ctx.fillStyle = "#ecf0f1";
    ctx.font = "16px 'Courier New', monospace";
    ctx.fillText("ALTURA ALCANZADA: " + score + "m", CONFIG.WIDTH / 2, 300);

    ctx.fillStyle = "#e67e22";
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.fillText("COMBO MÁXIMO: x" + maxComboThisRun, CONFIG.WIDTH / 2, 330);

    ctx.fillStyle = "#f1c40f";
    ctx.font = "14px 'Courier New', monospace";
    ctx.fillText("PULSA [ESPACIO] O TOCA PANTALLA", CONFIG.WIDTH / 2, 380);
    ctx.textAlign = "left";
  }
}

function draw() {
  ctx.save();

  if (level.shakeTimer > 0) {
    const dx = Math.floor((Math.random() - 0.5) * level.shakeIntensity * 2);
    const dy = Math.floor((Math.random() - 0.5) * level.shakeIntensity * 2);
    ctx.translate(dx, dy);
  }

  level.drawBackground(ctx, cameraY, score);
  level.drawEntities(ctx, cameraY, score);
  player.draw(ctx, cameraY);
  drawFloatingTexts();
  level.drawLava(ctx, cameraY);
  level.drawWalls(ctx, cameraY, score);

  ctx.restore();

  if (gameState === "MENU") {
    drawMenuOverlay();
  } else {
    drawHUD();
    if (gameState === "PAUSED") {
      drawPauseOverlay();
    }
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

setupScene();
gameLoop();
