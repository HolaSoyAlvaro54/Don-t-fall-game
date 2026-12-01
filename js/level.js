import { CONFIG } from "./config.js";
import { audio } from "./audio.js";

export const BIOMES = [
  {
    name: "MAZMORRA",
    minScore: 0,
    bg: "#161622",
    brick: "#1d1d2c",
    windowBg: "#0e0e16",
    windowFrame: "#26263a",
    wallMain: "#2c2c3e",
    wallLight: "#3f3f58",
    wallDark: "#1b1b26",
    platMain: "#52526c",
    platTop: "#27ae60",
    platHighlight: "#2ecc71",
    platDetail: "#39394d",
    wind: false,
    slippery: false,
  },
  {
    name: "FUNDICIÓN",
    minScore: 200,
    bg: "#231111",
    brick: "#321818",
    windowBg: "#4a150b",
    windowFrame: "#641e16",
    wallMain: "#42211d",
    wallLight: "#64322c",
    wallDark: "#24110f",
    platMain: "#3b3b42",
    platTop: "#d35400",
    platHighlight: "#f39c12",
    platDetail: "#1c1c21",
    wind: false,
    slippery: false,
  },
  {
    name: "TORMENTA",
    minScore: 400,
    bg: "#0b1324",
    brick: null,
    windowBg: null,
    windowFrame: null,
    wallMain: "#1c2841",
    wallLight: "#2e4066",
    wallDark: "#0f1726",
    platMain: "#4a5d7e",
    platTop: "#85c1e9",
    platHighlight: "#d6eaf8",
    platDetail: "#2e4053",
    wind: true,
    slippery: false,
  },
  {
    name: "CRIPTA HELADA",
    minScore: 600,
    bg: "#0e2230",
    brick: "#143144",
    windowBg: "#1b4f72",
    windowFrame: "#5dade2",
    wallMain: "#2874a6",
    wallLight: "#85c1e9",
    wallDark: "#154360",
    platMain: "#5dade2",
    platTop: "#d6eaf8",
    platHighlight: "#ffffff",
    platDetail: "#2e86c1",
    wind: false,
    slippery: true,
  },
  {
    name: "ABISMO CORRUPTO",
    minScore: 800,
    bg: "#190b24",
    brick: "#261136",
    windowBg: "#4a148c",
    windowFrame: "#8e24aa",
    wallMain: "#38184c",
    wallLight: "#6a1b9a",
    wallDark: "#1a0826",
    platMain: "#4a235a",
    platTop: "#af7ac5",
    platHighlight: "#e8daef",
    platDetail: "#2c1138",
    wind: false,
    slippery: false,
  },
  {
    name: "CIMA CELESTIAL",
    minScore: 1000,
    bg: "#1f1d2e",
    brick: "#2a273f",
    windowBg: "#f9e79f",
    windowFrame: "#d4ac0d",
    wallMain: "#d5d8dc",
    wallLight: "#ffffff",
    wallDark: "#808b96",
    platMain: "#eaecee",
    platTop: "#f1c40f",
    platHighlight: "#fcf3cf",
    platDetail: "#abb2b9",
    wind: false,
    slippery: false,
  },
];

export class Level {
  constructor() {
    this.platforms = [];
    this.spikes = [];
    this.enemies = [];
    this.pickups = [];
    this.particles = [];
    this.weatherParticles = [];
    this.highestPlatformY = 0;
    this.lastHeartAltitude = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;

    this.lavaY = 720;
    this.lavaTimer = 0;

    this.windForce = 0;
    this.windTimer = 0;
    this.windDirection = 1;
    this.lightningTimer = 0;
  }

  getBiome(score) {
    for (let i = BIOMES.length - 1; i >= 0; i--) {
      if (score >= BIOMES[i].minScore) {
        return BIOMES[i];
      }
    }
    return BIOMES[0];
  }

  reset() {
    this.platforms.length = 0;
    this.spikes.length = 0;
    this.enemies.length = 0;
    this.pickups.length = 0;
    this.particles.length = 0;
    this.weatherParticles.length = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.lastHeartAltitude = 0;

    this.lavaY = 700;
    this.lavaTimer = 0;

    this.windForce = 0;
    this.windTimer = 0;
    this.windDirection = 1;
    this.lightningTimer = 0;

    this.platforms.push({
      x: CONFIG.WALL_WIDTH,
      y: 580,
      width: CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2,
      height: 24,
      type: "solid",
      state: "idle",
      timer: 0,
      vx: 0,
    });

    this.highestPlatformY = 580;

    while (this.highestPlatformY > -200) {
      this.highestPlatformY -= 72 + Math.random() * 24;
      this.generatePlatform(
        this.highestPlatformY,
        0,
        this.highestPlatformY > 350,
      );
    }
  }

  triggerShake(intensity = 4, duration = 10) {
    this.shakeIntensity = intensity;
    this.shakeTimer = duration;
  }

  spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 3 + 1,
        size: Math.random() > 0.5 ? 4 : 2,
        color: color,
        life: 20 + Math.random() * 15,
      });
    }
  }

  generatePlatform(yPos, score, forceSolid = false) {
    const minWidth = 70;
    const maxWidth = 130;
    const width = Math.floor(minWidth + Math.random() * (maxWidth - minWidth));
    const margin = CONFIG.WALL_WIDTH + 4;
    const x = Math.floor(
      margin + Math.random() * (CONFIG.WIDTH - margin * 2 - width),
    );

    const estAltitude = Math.max(0, Math.floor((540 - yPos) / 10));
    const biome = this.getBiome(estAltitude);

    let type = "solid";
    const difficulty = Math.min(estAltitude / 2500, 0.75);

    if (!forceSolid) {
      const rand = Math.random();
      if (rand < 0.25 + difficulty * 0.35) {
        type = "fragile";
      } else if (rand < 0.4 + difficulty * 0.3) {
        type = "moving";
      }
    }

    const plat = {
      x: x,
      y: yPos,
      width: width,
      height: 16,
      type: type,
      state: "idle",
      timer: 0,
      vx:
        type === "moving"
          ? (Math.random() > 0.5 ? 1.8 : -1.8) * (1 + difficulty * 0.6)
          : 0,
    };

    this.platforms.push(plat);

    let hasSpike = false;
    if (
      type === "solid" &&
      width >= 105 &&
      estAltitude > 80 &&
      Math.random() < 0.22
    ) {
      hasSpike = true;
      const spikeW = 24;
      const spikeX = Math.random() > 0.5 ? x + 8 : x + width - spikeW - 8;
      this.spikes.push({
        x: spikeX,
        y: yPos - 10,
        width: spikeW,
        height: 10,
      });
    }

    // Corazón curativo raro (4% de probabilidad y mínimo 250m de distancia respecto al anterior)
    if (
      !forceSolid &&
      !hasSpike &&
      type !== "fragile" &&
      estAltitude >= 120 &&
      estAltitude - this.lastHeartAltitude >= 250 &&
      Math.random() < 0.04
    ) {
      this.lastHeartAltitude = estAltitude;
      this.pickups.push({
        type: "heart",
        x: x + Math.floor(width / 2) - 7,
        y: yPos - 22,
        baseY: yPos - 22,
        width: 14,
        height: 12,
        anim: Math.random() * Math.PI * 2,
        parentPlat: type === "moving" ? plat : null,
      });
      return;
    }

    // Generar enemigo o peligro exclusivo según el bioma
    if (!forceSolid && estAltitude > 45 && Math.random() < 0.34) {
      if (biome.name === "MAZMORRA") {
        this.enemies.push({
          type: "bat",
          x: CONFIG.WALL_WIDTH + 20 + Math.random() * (CONFIG.WIDTH - 120),
          y: yPos - 34,
          width: 22,
          height: 14,
          vx: (Math.random() > 0.5 ? 1 : -1) * 2.1,
          anim: Math.random() * 10,
        });
      } else if (biome.name === "FUNDICIÓN" && type === "solid") {
        this.enemies.push({
          type: "geyser",
          x: x + Math.floor(width / 2) - 8,
          y: yPos - 44,
          baseY: yPos,
          width: 16,
          height: 44,
          timer: Math.floor(Math.random() * 120),
          active: false,
        });
      } else if (biome.name === "CRIPTA HELADA") {
        this.enemies.push({
          type: "wraith",
          x: CONFIG.WALL_WIDTH + 30 + Math.random() * (CONFIG.WIDTH - 120),
          y: yPos - 30,
          baseY: yPos - 30,
          width: 20,
          height: 24,
          anim: Math.random() * Math.PI * 2,
        });
      } else if (biome.name === "ABISMO CORRUPTO") {
        this.enemies.push({
          type: "voidEye",
          x: CONFIG.WIDTH / 2 - 11,
          y: yPos - 36,
          width: 22,
          height: 22,
          anim: 0,
        });
      } else if (biome.name === "CIMA CELESTIAL") {
        this.enemies.push({
          type: "sunOrb",
          x: CONFIG.WALL_WIDTH + 20 + Math.random() * (CONFIG.WIDTH - 100),
          y: yPos - 35,
          baseY: yPos - 35,
          width: 18,
          height: 18,
          vx: (Math.random() > 0.5 ? 1 : -1) * 3.2,
          anim: 0,
        });
      }
    }
  }

  update(cameraY, score, player) {
    const biome = this.getBiome(score);

    if (this.shakeTimer > 0) {
      this.shakeTimer--;
    }

    if (biome.wind) {
      this.windTimer++;
      if (this.windTimer > 240) {
        this.windTimer = 0;
        this.windDirection *= -1;
      }
      const targetWind = this.windDirection * 1.35;
      this.windForce += (targetWind - this.windForce) * 0.03;

      if (Math.random() < 0.45) {
        this.weatherParticles.push({
          x:
            this.windDirection > 0
              ? CONFIG.WALL_WIDTH
              : CONFIG.WIDTH - CONFIG.WALL_WIDTH,
          y: Math.random() * CONFIG.HEIGHT,
          vx: this.windDirection * (7 + Math.random() * 5),
          vy: 1.5,
          w: 14 + Math.random() * 12,
          h: 2,
          color: "rgba(174, 214, 241, 0.35)",
          life: 60,
        });
      }

      this.lightningTimer++;
      if (this.lightningTimer > 150) {
        this.lightningTimer = 0;
        const boltX =
          CONFIG.WALL_WIDTH +
          24 +
          Math.random() * (CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2 - 48);
        this.enemies.push({
          type: "lightning",
          x: boltX,
          y: cameraY - 20,
          width: 18,
          height: CONFIG.HEIGHT + 40,
          timer: 55,
          active: false,
        });
      }
    } else {
      this.windForce += (0 - this.windForce) * 0.05;
    }

    if (biome.name === "FUNDICIÓN" && Math.random() < 0.3) {
      this.weatherParticles.push({
        x:
          CONFIG.WALL_WIDTH +
          Math.random() * (CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2),
        y: CONFIG.HEIGHT + 10,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -2 - Math.random() * 2,
        w: 3,
        h: 3,
        color: Math.random() > 0.5 ? "#e67e22" : "#f1c40f",
        life: 140,
      });
    } else if (biome.name === "CRIPTA HELADA" && Math.random() < 0.35) {
      this.weatherParticles.push({
        x:
          CONFIG.WALL_WIDTH +
          Math.random() * (CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2),
        y: -10,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 1.5 + Math.random() * 1.5,
        w: 4,
        h: 4,
        color: "rgba(214, 234, 248, 0.7)",
        life: 200,
      });
    } else if (biome.name === "ABISMO CORRUPTO" && Math.random() < 0.3) {
      this.weatherParticles.push({
        x:
          CONFIG.WALL_WIDTH +
          Math.random() * (CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2),
        y: Math.random() * CONFIG.HEIGHT,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -0.6 - Math.random() * 0.8,
        w: 4,
        h: 4,
        color: "rgba(175, 122, 197, 0.65)",
        life: 120,
      });
    } else if (biome.name === "CIMA CELESTIAL" && Math.random() < 0.25) {
      this.weatherParticles.push({
        x:
          CONFIG.WALL_WIDTH +
          Math.random() * (CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2),
        y: -10,
        vx: (Math.random() - 0.5) * 0.8,
        vy: 1 + Math.random() * 1.2,
        w: 4,
        h: 4,
        color: "rgba(249, 231, 159, 0.6)",
        life: 180,
      });
    }

    for (let i = this.weatherParticles.length - 1; i >= 0; i--) {
      const wp = this.weatherParticles[i];
      wp.x += wp.vx;
      wp.y += wp.vy;
      wp.life--;
      if (wp.life <= 0 || wp.x < 0 || wp.x > CONFIG.WIDTH) {
        this.weatherParticles.splice(i, 1);
      }
    }

    // Actualizar corazones curativos flotantes
    for (let item of this.pickups) {
      item.anim += 0.08;
      item.y = item.baseY + Math.sin(item.anim) * 3;
      if (item.parentPlat) {
        item.x = item.parentPlat.x + Math.floor(item.parentPlat.width / 2) - 7;
      }
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];

      if (e.type === "bat") {
        e.x += e.vx;
        e.anim += 0.25;
        if (
          e.x <= CONFIG.WALL_WIDTH + 2 ||
          e.x + e.width >= CONFIG.WIDTH - CONFIG.WALL_WIDTH - 2
        ) {
          e.vx *= -1;
        }
      } else if (e.type === "geyser") {
        e.timer = (e.timer + 1) % 150;
        e.active = e.timer >= 100;
        if (e.active && Math.random() < 0.4) {
          this.spawnParticles(e.x + 8, e.baseY - 10, "#f39c12", 1);
        }
      } else if (e.type === "lightning") {
        e.y = cameraY - 20;
        e.timer--;
        if (e.timer === 12) {
          e.active = true;
          audio.hazard();
          this.triggerShake(4, 8);
        }
        if (e.timer <= 0) {
          this.enemies.splice(i, 1);
          continue;
        }
      } else if (e.type === "wraith") {
        e.anim += 0.06;
        e.y = e.baseY + Math.sin(e.anim) * 22;
      } else if (e.type === "voidEye") {
        e.anim += 0.1;
        const targetX = player.x + player.width / 2 - e.width / 2;
        e.x += (targetX - e.x) * 0.025;
      } else if (e.type === "sunOrb") {
        e.x += e.vx;
        e.anim += 0.15;
        e.y = e.baseY + Math.cos(e.anim) * 14;
        if (
          e.x <= CONFIG.WALL_WIDTH + 2 ||
          e.x + e.width >= CONFIG.WIDTH - CONFIG.WALL_WIDTH - 2
        ) {
          e.vx *= -1;
        }
      }
    }

    this.lavaTimer += 0.12;
    if (score >= 15) {
      const baseSpeed = 0.75 + Math.min(score / 1500, 1.35);
      const bottomOfScreen = cameraY + CONFIG.HEIGHT;
      const maxAllowedLag = bottomOfScreen + 70;

      if (this.lavaY > maxAllowedLag) {
        const distanceBehind = this.lavaY - maxAllowedLag;
        this.lavaY -= baseSpeed + distanceBehind * 0.08;
      } else {
        this.lavaY -= baseSpeed;
      }

      if (Math.random() < 0.35) {
        const bubbleX =
          CONFIG.WALL_WIDTH +
          Math.random() * (CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2);
        const bubbleColor = Math.random() > 0.4 ? "#f39c12" : "#e74c3c";
        this.particles.push({
          x: bubbleX,
          y: this.lavaY,
          vx: (Math.random() - 0.5) * 1.2,
          vy: -1.5 - Math.random() * 2,
          size: Math.random() > 0.5 ? 4 : 2,
          color: bubbleColor,
          life: 18 + Math.random() * 14,
        });
      }
    }

    for (let plat of this.platforms) {
      if (plat.type === "moving") {
        plat.x += plat.vx;
        if (
          plat.x <= CONFIG.WALL_WIDTH ||
          plat.x + plat.width >= CONFIG.WIDTH - CONFIG.WALL_WIDTH
        ) {
          plat.vx *= -1;
        }
      } else if (plat.type === "fragile") {
        if (plat.state === "shaking") {
          plat.timer--;
          if (plat.timer <= 0) {
            plat.state = "broken";
            plat.timer = 160;
            audio.breakPlatform();
            this.triggerShake(3.5, 9);
            this.spawnParticles(
              plat.x + plat.width / 2,
              plat.y + 8,
              "#d35400",
              12,
            );
          }
        } else if (plat.state === "broken") {
          plat.timer--;
          if (plat.timer <= 0) {
            plat.state = "idle";
          }
        }
      }
    }

    while (this.highestPlatformY > cameraY - 150) {
      this.highestPlatformY -= 68 + Math.random() * 28;
      this.generatePlatform(this.highestPlatformY, score);
    }

    const cleanupThreshold = cameraY + CONFIG.HEIGHT + 100;
    for (let i = this.platforms.length - 1; i >= 0; i--) {
      if (this.platforms[i].y > cleanupThreshold) this.platforms.splice(i, 1);
    }
    for (let i = this.spikes.length - 1; i >= 0; i--) {
      if (this.spikes[i].y > cleanupThreshold) this.spikes.splice(i, 1);
    }
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      if (this.pickups[i].y > cleanupThreshold) this.pickups.splice(i, 1);
    }
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (
        this.enemies[i].type !== "lightning" &&
        this.enemies[i].y > cleanupThreshold
      ) {
        this.enemies.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  drawBackground(ctx, cameraY, score) {
    const biome = this.getBiome(score);

    ctx.fillStyle = biome.bg;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    if (biome.brick) {
      const brickW = 48;
      const brickH = 24;
      const parallaxY = -(cameraY * 0.4) % brickH;

      ctx.fillStyle = biome.brick;
      for (let row = -1; row < CONFIG.HEIGHT / brickH + 2; row++) {
        const y = Math.floor(row * brickH + parallaxY);
        const offset =
          Math.floor((row - Math.floor((cameraY * 0.4) / brickH)) % 2) !== 0
            ? brickW / 2
            : 0;

        for (let col = -1; col < CONFIG.WIDTH / brickW + 2; col++) {
          const x = Math.floor(col * brickW + offset);
          ctx.fillRect(x + 2, y + 2, brickW - 4, brickH - 4);
        }
      }

      if (biome.windowBg) {
        const winSpacing = 320;
        const firstWin = Math.floor((cameraY * 0.4) / winSpacing) * winSpacing;
        for (
          let wy = firstWin - winSpacing;
          wy < firstWin + CONFIG.HEIGHT + winSpacing;
          wy += winSpacing
        ) {
          const screenY = Math.floor(wy - cameraY * 0.4);
          const winX = CONFIG.WIDTH / 2 - 20;

          ctx.fillStyle = biome.windowBg;
          ctx.fillRect(winX, screenY, 40, 64);
          ctx.fillStyle = biome.windowFrame;
          ctx.fillRect(winX + 18, screenY, 4, 64);
          ctx.fillRect(winX, screenY + 30, 40, 4);
        }
      }
    } else {
      ctx.fillStyle = "#d6eaf8";
      for (let i = 0; i < 35; i++) {
        const sx = 40 + ((i * 97) % (CONFIG.WIDTH - 80));
        const sy = Math.floor((i * 131 - cameraY * 0.15) % CONFIG.HEIGHT);
        const finalY = sy < 0 ? sy + CONFIG.HEIGHT : sy;
        const size = i % 3 === 0 ? 4 : 2;
        ctx.fillRect(sx, finalY, size, size);
      }
    }

    for (let wp of this.weatherParticles) {
      ctx.fillStyle = wp.color;
      ctx.fillRect(Math.floor(wp.x), Math.floor(wp.y), wp.w, wp.h);
    }
  }

  drawWalls(ctx, cameraY, score) {
    const biome = this.getBiome(score);
    const wallW = CONFIG.WALL_WIDTH;
    const blockH = 32;
    const offsetY = -(cameraY % blockH);

    for (let y = offsetY - blockH; y < CONFIG.HEIGHT + blockH; y += blockH) {
      const drawY = Math.floor(y);

      ctx.fillStyle = biome.wallMain;
      ctx.fillRect(0, drawY, wallW, blockH);
      ctx.fillStyle = biome.wallLight;
      ctx.fillRect(0, drawY, wallW - 4, 4);
      ctx.fillStyle = biome.wallDark;
      ctx.fillRect(wallW - 4, drawY, 4, blockH);
      ctx.fillRect(0, drawY + blockH - 2, wallW, 2);

      const rx = CONFIG.WIDTH - wallW;
      ctx.fillStyle = biome.wallMain;
      ctx.fillRect(rx, drawY, wallW, blockH);
      ctx.fillStyle = biome.wallLight;
      ctx.fillRect(rx + 4, drawY, wallW - 4, 4);
      ctx.fillStyle = biome.wallDark;
      ctx.fillRect(rx, drawY, 4, blockH);
      ctx.fillRect(rx, drawY + blockH - 2, wallW, 2);
    }
  }

  drawLava(ctx, cameraY) {
    const screenLavaY = Math.floor(this.lavaY - cameraY);

    if (screenLavaY < CONFIG.HEIGHT + 180) {
      const glowHeight = 140;
      const grad = ctx.createLinearGradient(
        0,
        screenLavaY - glowHeight,
        0,
        screenLavaY,
      );
      grad.addColorStop(0, "rgba(231, 76, 60, 0)");
      grad.addColorStop(1, "rgba(231, 76, 60, 0.25)");
      ctx.fillStyle = grad;
      ctx.fillRect(
        CONFIG.WALL_WIDTH,
        screenLavaY - glowHeight,
        CONFIG.WIDTH - CONFIG.WALL_WIDTH * 2,
        glowHeight,
      );
    }

    if (screenLavaY > CONFIG.HEIGHT + 20) return;

    const startX = CONFIG.WALL_WIDTH;
    const endX = CONFIG.WIDTH - CONFIG.WALL_WIDTH;
    const step = 4;

    for (let x = startX; x < endX; x += step) {
      const wave = Math.floor(
        Math.sin(x * 0.06 + this.lavaTimer) * 3 +
          Math.cos(x * 0.12 - this.lavaTimer * 1.4) * 2,
      );
      const surfaceY = screenLavaY + wave;
      const totalHeight = CONFIG.HEIGHT - surfaceY + 40;

      if (totalHeight > 0) {
        ctx.fillStyle = "#922b21";
        ctx.fillRect(x, surfaceY + 12, step, totalHeight);

        ctx.fillStyle = "#e74c3c";
        ctx.fillRect(x, surfaceY + 6, step, 8);

        ctx.fillStyle = "#f39c12";
        ctx.fillRect(x, surfaceY + 2, step, 4);

        ctx.fillStyle = "#f9e79f";
        ctx.fillRect(x, surfaceY, step, 2);
      }
    }
  }

  drawPickups(ctx, cameraY) {
    const heart = [
      " 11 11 ",
      "1111111",
      "1111111",
      " 11111 ",
      "  111  ",
      "   1   ",
    ];

    for (let item of this.pickups) {
      if (item.type === "heart") {
        const x = Math.floor(item.x);
        const y = Math.floor(item.y - cameraY);

        // Borde oscuro para que resalte en cualquier bioma
        ctx.fillStyle = "#111116";
        ctx.fillRect(x + 2, y - 2, 10, 14);
        ctx.fillRect(x - 2, y + 2, 18, 6);

        ctx.fillStyle = "#e74c3c";
        for (let r = 0; r < heart.length; r++) {
          for (let c = 0; c < heart[r].length; c++) {
            if (heart[r][c] === "1") {
              ctx.fillRect(x + c * 2, y + r * 2, 2, 2);
            }
          }
        }

        // Brillo blanco pixel art
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x + 2, y + 2, 2, 2);
      }
    }
  }

  drawEnemies(ctx, cameraY) {
    for (let e of this.enemies) {
      const x = Math.floor(e.x);
      const y = Math.floor(e.y - cameraY);

      if (e.type === "bat") {
        const wingUp = Math.floor(e.anim) % 2 === 0;
        ctx.fillStyle = "#2c2c34";
        ctx.fillRect(x + 6, y + 4, 10, 8);
        ctx.fillStyle = "#e74c3c";
        ctx.fillRect(x + 8, y + 6, 2, 2);
        ctx.fillRect(x + 12, y + 6, 2, 2);
        ctx.fillStyle = "#4a4a58";
        if (wingUp) {
          ctx.fillRect(x, y, 6, 6);
          ctx.fillRect(x + 16, y, 6, 6);
        } else {
          ctx.fillRect(x, y + 6, 6, 6);
          ctx.fillRect(x + 16, y + 6, 6, 6);
        }
      } else if (e.type === "geyser") {
        const baseScreenY = Math.floor(e.baseY - cameraY);
        ctx.fillStyle = "#1c1c21";
        ctx.fillRect(x + 2, baseScreenY - 4, 12, 4);

        if (e.timer >= 75 && e.timer < 100) {
          ctx.fillStyle = "#f39c12";
          ctx.fillRect(x + 4, baseScreenY - 8, 8, 4);
        } else if (e.active) {
          const flicker = Math.floor(Math.random() * 6);
          ctx.fillStyle = "#e74c3c";
          ctx.fillRect(x + 2, y + flicker, 12, e.height - flicker);
          ctx.fillStyle = "#f39c12";
          ctx.fillRect(x + 4, y + 6 + flicker, 8, e.height - 6 - flicker);
          ctx.fillStyle = "#f9e79f";
          ctx.fillRect(x + 6, y + 14 + flicker, 4, e.height - 14 - flicker);
        }
      } else if (e.type === "lightning") {
        if (!e.active) {
          if (Math.floor(e.timer / 4) % 2 === 0) {
            ctx.fillStyle = "rgba(241, 196, 15, 0.45)";
            ctx.fillRect(x + 8, 0, 2, CONFIG.HEIGHT);
          }
        } else {
          ctx.fillStyle = "#85c1e9";
          ctx.fillRect(x, 0, e.width, CONFIG.HEIGHT);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(x + 5, 0, e.width - 10, CONFIG.HEIGHT);
        }
      } else if (e.type === "wraith") {
        ctx.fillStyle = "#aed6f1";
        ctx.fillRect(x + 2, y, 16, 18);
        ctx.fillRect(x, y + 4, 20, 12);
        ctx.fillRect(x + 2, y + 18, 4, 6);
        ctx.fillRect(x + 8, y + 18, 4, 4);
        ctx.fillRect(x + 14, y + 18, 4, 6);
        ctx.fillStyle = "#1b2631";
        ctx.fillRect(x + 5, y + 6, 3, 4);
        ctx.fillRect(x + 12, y + 6, 3, 4);
      } else if (e.type === "voidEye") {
        ctx.fillStyle = "#6c3483";
        ctx.fillRect(x + 2, y, 18, 22);
        ctx.fillRect(x, y + 2, 22, 18);
        ctx.fillStyle = "#f9e79f";
        ctx.fillRect(x + 5, y + 5, 12, 12);
        ctx.fillStyle = "#1a0826";
        ctx.fillRect(x + 9, y + 7, 4, 8);
      } else if (e.type === "sunOrb") {
        ctx.fillStyle = "#f39c12";
        ctx.fillRect(x + 2, y, 14, 18);
        ctx.fillRect(x, y + 2, 18, 14);
        ctx.fillStyle = "#f9e79f";
        ctx.fillRect(x + 4, y + 4, 10, 10);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x + 6, y + 6, 6, 6);
      }
    }
  }

  drawEntities(ctx, cameraY, score) {
    const biome = this.getBiome(score);

    for (let plat of this.platforms) {
      if (plat.type === "fragile" && plat.state === "broken") continue;

      let shakeX =
        plat.type === "fragile" && plat.state === "shaking"
          ? Math.floor((Math.random() - 0.5) * 6)
          : 0;
      const x = Math.floor(plat.x + shakeX);
      const y = Math.floor(plat.y - cameraY);
      const w = plat.width;
      const h = plat.height;

      if (plat.type === "solid") {
        ctx.fillStyle = "#121218";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = biome.platMain;
        ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
        ctx.fillStyle = biome.platTop;
        ctx.fillRect(x + 2, y + 2, w - 4, 4);
        ctx.fillStyle = biome.platHighlight;
        ctx.fillRect(x + 4, y + 2, w - 8, 2);
        ctx.fillStyle = biome.platDetail;
        for (let bx = x + 12; bx < x + w - 12; bx += 20) {
          ctx.fillRect(bx, y + 6, 2, h - 8);
        }
      } else if (plat.type === "fragile") {
        ctx.fillStyle = "#2c1608";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = plat.state === "shaking" ? "#e67e22" : "#a0522d";
        ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
        ctx.fillStyle = "#cd853f";
        ctx.fillRect(x + 2, y + 2, w - 4, 3);
        ctx.fillStyle = "#2c1608";
        ctx.fillRect(x + Math.floor(w * 0.3), y + 2, 2, 8);
        ctx.fillRect(x + Math.floor(w * 0.7), y + 6, 2, 8);
      } else if (plat.type === "moving") {
        ctx.fillStyle = "#1e160a";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = "#d4ac0d";
        ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
        ctx.fillStyle = "#f7dc6f";
        ctx.fillRect(x + 2, y + 2, w - 4, 3);
        ctx.fillStyle = "#7d6608";
        ctx.fillRect(x + 5, y + 6, 4, 4);
        ctx.fillRect(x + w - 9, y + 6, 4, 4);
      }
    }

    for (let spike of this.spikes) {
      const x = Math.floor(spike.x);
      const y = Math.floor(spike.y - cameraY);
      const count = Math.floor(spike.width / 8);

      for (let i = 0; i < count; i++) {
        const sx = x + i * 8;
        ctx.fillStyle = "#922b21";
        ctx.fillRect(sx, y + 6, 8, 4);
        ctx.fillStyle = "#e74c3c";
        ctx.fillRect(sx + 2, y + 2, 4, 4);
        ctx.fillStyle = "#f5b7b1";
        ctx.fillRect(sx + 3, y, 2, 3);
      }
    }

    this.drawPickups(ctx, cameraY);
    this.drawEnemies(ctx, cameraY);

    for (let p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y - cameraY), p.size, p.size);
    }
  }
}
