// Player, 3-Second Timestamped Shadow Replay Hazard, Power-Ups, and VFX

export const POWERUP_TYPES = [
  { id: 'shield', name: 'Electric Shield', color: '#00e5ff', icon: '🛡', duration: 7 },
  { id: 'freeze', name: 'Time Freeze', color: '#7dd3fc', icon: '❄', duration: 5 },
  { id: 'boost', name: 'Voltage Boost', color: '#ffb830', icon: '⚡', duration: 6 },
  { id: 'disruptor', name: 'Shadow Disruptor', color: '#b44cff', icon: '🌀', duration: 6 },
  { id: 'recharge', name: 'Energy Recharge', color: '#00ff9d', icon: '🔋', duration: 0 },
  { id: 'slowdown', name: 'Rotor Slowdown', color: '#38bdf8', icon: '⚙', duration: 7 },
];

export class Player {
  constructor(x, y, skin, speedBonus = 1) {
    this.x = x;
    this.y = y;
    this.radius = 16;
    this.baseSpeed = 275 * speedBonus;
    this.skin = skin;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.dashCooldown = 0;
    this.dashTimer = 0;
    this.invulnTimer = 0;
    this.trail = [];
  }

  update(dt, input, arenaW, arenaH, walls) {
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    let dx = 0;
    let dy = 0;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      this.angle = Math.atan2(dy, dx);
    }

    const speed = this.dashTimer > 0 ? this.baseSpeed * 2.5 : this.baseSpeed;
    this.vx = dx * speed;
    this.vy = dy * speed;

    const nextX = Math.max(40, Math.min(arenaW - 40, this.x + this.vx * dt));
    if (!this.collidesWalls(nextX, this.y, walls)) this.x = nextX;

    const nextY = Math.max(40, Math.min(arenaH - 40, this.y + this.vy * dt));
    if (!this.collidesWalls(this.x, nextY, walls)) this.y = nextY;

    if (Math.hypot(this.vx, this.vy) > 10) {
      this.trail.push({ x: this.x, y: this.y, life: 0.35 });
    }
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }
  }

  collidesWalls(x, y, walls) {
    for (const w of walls) {
      const cx = Math.max(w.x, Math.min(x, w.x + w.w));
      const cy = Math.max(w.y, Math.min(y, w.y + w.h));
      if (Math.hypot(x - cx, y - cy) < this.radius) return true;
    }
    return false;
  }
}

/**
 * Shadow Hazard: Continuously records player positions with timestamps
 * and replays the exact path after `delaySec` (default 3.0 seconds) with smooth interpolation.
 */
export class ShadowHazard {
  constructor(delaySec = 3.0) {
    this.delaySec = delaySec;
    this.history = [];
    this.x = -999;
    this.y = -999;
    this.active = false;
    this.radius = 16;
    this.trail = [];
    this.disruptedTimer = 0;
  }

  record(timeSec, px, py) {
    this.history.push({ t: timeSec, x: px, y: py });
    // Prune entries older than delaySec + 4s
    const cutoff = timeSec - (this.delaySec + 4);
    while (this.history.length > 2 && this.history[0].t < cutoff) {
      this.history.shift();
    }
  }

  update(dt, timeSec) {
    if (this.disruptedTimer > 0) {
      this.disruptedTimer = Math.max(0, this.disruptedTimer - dt);
    }

    const targetTime = timeSec - this.delaySec;
    if (targetTime < 0 || this.history.length < 2) {
      this.active = false;
      return;
    }

    // Find bracketing timestamps for smooth interpolation
    let p0 = this.history[0];
    let p1 = this.history[this.history.length - 1];
    for (let i = 0; i < this.history.length - 1; i++) {
      if (this.history[i].t <= targetTime && this.history[i + 1].t >= targetTime) {
        p0 = this.history[i];
        p1 = this.history[i + 1];
        break;
      }
    }

    const span = Math.max(0.0001, p1.t - p0.t);
    const alpha = Math.max(0, Math.min(1, (targetTime - p0.t) / span));
    this.x = p0.x + (p1.x - p0.x) * alpha;
    this.y = p0.y + (p1.y - p0.y) * alpha;
    this.active = true;

    this.trail.push({ x: this.x, y: this.y, life: 0.65 });
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }
  }
}

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.arcs = [];
  }

  spawnSparks(x, y, color = '#00e5ff', count = 14, speed = 180) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.28 + Math.random() * 0.35,
        maxLife: 0.6,
        size: 1.8 + Math.random() * 2.6,
        color,
      });
    }
  }

  spawnSteam(x, y) {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 16,
      vy: -25 - Math.random() * 25,
      life: 0.9,
      maxLife: 0.9,
      size: 6 + Math.random() * 8,
      color: 'rgba(180, 210, 255, 0.16)',
      isSteam: true,
    });
  }

  spawnArc(x1, y1, x2, y2, color = '#00e5ff') {
    this.arcs.push({ x1, y1, x2, y2, color, life: 0.16 });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life -= dt;
      if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
    }
  }
}
