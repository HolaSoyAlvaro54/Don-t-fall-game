import { CONFIG } from "./config.js";
import { PALETTE, SPRITES } from "./sprites.js";
import { audio } from "./audio.js";

export class Player {
  constructor() {
    this.width = 24;
    this.height = 28;
    this.speed = 4.8;
    this.jumpForce = -11.5;
    this.doubleJumpForce = -9.8;
    this.maxLives = 2;
    this.reset();
  }

  reset() {
    this.x = CONFIG.WIDTH / 2 - this.width / 2;
    this.y = 540;
    this.vx = 0;
    this.vy = 0;
    this.grounded = true;
    this.jumpsLeft = 2;
    this.facing = 1;
    this.animTimer = 0;

    this.lives = this.maxLives;
    this.invulnTimer = 0;

    this.scaleX = 1;
    this.scaleY = 1;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;

    this.highestLandedY = 580;
  }

  takeDamage(isLavaOrFall = false) {
    if (this.invulnTimer > 0 && !isLavaOrFall) return false;

    this.lives--;
    this.invulnTimer = 90;
    this.jumpsLeft = 2;
    this.scaleX = 0.75;
    this.scaleY = 1.3;

    if (isLavaOrFall) {
      this.vy = -17.5;
      this.grounded = false;
    } else {
      this.vy = -9.0;
      this.grounded = false;
    }

    return this.lives <= 0;
  }

  bufferJump() {
    this.jumpBufferTimer = 6;
  }

  executeJump(spawnParticles, isFirstJump) {
    this.vy = isFirstJump ? this.jumpForce : this.doubleJumpForce;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.jumpsLeft = isFirstJump ? 1 : 0;

    this.scaleX = 0.8;
    this.scaleY = 1.24;

    if (isFirstJump) {
      audio.jump();
    } else {
      audio.doubleJump();
    }

    spawnParticles(
      this.x + this.width / 2,
      this.y + this.height,
      isFirstJump ? "#bdc3c7" : "#3498db",
      8,
    );
  }

  cutJump() {
    if (this.vy < -3.5) {
      this.vy *= 0.55;
    }
  }

  update(
    keys,
    platforms,
    spawnParticles,
    windForce = 0,
    isSlippery = false,
    onClimbStep = null,
  ) {
    const wasGrounded = this.grounded;

    if (this.invulnTimer > 0) this.invulnTimer--;

    this.scaleX += (1 - this.scaleX) * 0.22;
    this.scaleY += (1 - this.scaleY) * 0.22;

    if (this.coyoteTimer > 0) this.coyoteTimer--;
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer--;

    const currentFriction =
      isSlippery && this.grounded ? 0.96 : CONFIG.FRICTION;
    const accel = isSlippery && this.grounded ? 0.35 : this.speed;

    if (keys["ArrowRight"] || keys["KeyD"]) {
      if (isSlippery && this.grounded) {
        this.vx = Math.min(this.vx + accel, this.speed * 1.15);
      } else {
        this.vx = this.speed;
      }
      this.facing = 1;
    } else if (keys["ArrowLeft"] || keys["KeyA"]) {
      if (isSlippery && this.grounded) {
        this.vx = Math.max(this.vx - accel, -this.speed * 1.15);
      } else {
        this.vx = -this.speed;
      }
      this.facing = -1;
    } else {
      this.vx *= currentFriction;
      if (Math.abs(this.vx) < 0.08) this.vx = 0;
    }

    this.vy += CONFIG.GRAVITY;

    const effectiveWind = this.grounded ? windForce * 0.25 : windForce;
    this.x += this.vx + effectiveWind;

    if (this.x < CONFIG.WALL_WIDTH) this.x = CONFIG.WALL_WIDTH;
    if (this.x + this.width > CONFIG.WIDTH - CONFIG.WALL_WIDTH) {
      this.x = CONFIG.WIDTH - CONFIG.WALL_WIDTH - this.width;
    }

    const prevBottom = this.y + this.height;
    const impactVy = this.vy;
    this.y += this.vy;
    this.grounded = false;

    if (this.vy >= 0) {
      for (let plat of platforms) {
        if (plat.type === "fragile" && plat.state === "broken") continue;

        const isWithinX =
          this.x + this.width - 4 > plat.x && this.x + 4 < plat.x + plat.width;
        const landedOnTop =
          prevBottom <= plat.y + 6 && this.y + this.height >= plat.y;

        if (isWithinX && landedOnTop) {
          this.y = plat.y - this.height;
          this.vy = 0;
          this.grounded = true;
          this.jumpsLeft = 2;
          this.coyoteTimer = 6;

          if (!wasGrounded && impactVy > 3) {
            const squash = Math.min(impactVy * 0.022, 0.28);
            this.scaleX = 1 + squash;
            this.scaleY = 1 - squash * 0.85;
          }

          // Si aterrizamos en una plataforma más alta que nuestro máximo anterior, notificamos al sistema de combo
          if (plat.y < this.highestLandedY - 10) {
            this.highestLandedY = plat.y;
            if (onClimbStep) {
              onClimbStep(this.x + this.width / 2, this.y);
            }
          }

          if (plat.type === "moving") {
            this.x += plat.vx;
          }

          if (plat.type === "fragile" && plat.state === "idle") {
            plat.state = "shaking";
            plat.timer = 32;
            audio.crack();
          }
        }
      }
    }

    if (wasGrounded && !this.grounded && this.vy >= 0) {
      this.coyoteTimer = 6;
    }

    if (this.jumpBufferTimer > 0) {
      if (this.grounded || this.coyoteTimer > 0) {
        this.executeJump(spawnParticles, true);
      } else if (this.jumpsLeft > 0) {
        this.executeJump(spawnParticles, false);
      }
    }

    if (this.grounded && Math.abs(this.vx) > 0.5) {
      this.animTimer += 0.25;
    } else {
      this.animTimer += 0.05;
    }
  }

  draw(ctx, cameraY) {
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer / 4) % 2 === 0) {
      return;
    }

    let sprite = SPRITES.IDLE;
    if (!this.grounded) {
      sprite = SPRITES.JUMP;
    } else if (Math.abs(this.vx) > 0.5) {
      sprite =
        Math.floor(this.animTimer) % 2 === 0 ? SPRITES.RUN1 : SPRITES.RUN2;
    }

    const footX = Math.floor(this.x + this.width / 2);
    const footY = Math.floor(this.y + this.height - cameraY);

    ctx.save();
    ctx.translate(footX, footY);
    ctx.scale(this.facing * this.scaleX, this.scaleY);
    ctx.translate(-this.width / 2, -this.height);

    for (let r = 0; r < sprite.length; r++) {
      const row = sprite[r];
      for (let c = 0; c < row.length; c++) {
        const char = row[c];
        if (char !== " " && PALETTE[char]) {
          ctx.fillStyle = PALETTE[char];
          ctx.fillRect(
            c * CONFIG.TILE,
            r * CONFIG.TILE,
            CONFIG.TILE,
            CONFIG.TILE,
          );
        }
      }
    }
    ctx.restore();
  }
}
