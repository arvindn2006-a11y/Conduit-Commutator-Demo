// High-Craft Futuristic Substation Renderer (HTML5 Canvas)

import { DIRS } from './circuit.js';

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shake = 0;
    this.surgeFlash = 0;
    this.time = 0;
  }

  triggerShake(amount = 10) {
    this.shake = Math.max(this.shake, amount);
  }

  triggerSurgeFlash() {
    this.surgeFlash = 1.0;
  }

  render(state, quality = 'high') {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    this.time += 0.016;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - 0.6);
    if (this.surgeFlash > 0) this.surgeFlash = Math.max(0, this.surgeFlash - 0.035);

    ctx.fillStyle = '#03060f';
    ctx.fillRect(0, 0, w, h);

    if (!state || !state.circuit) return;

    // Fit arena cleanly into viewport with smooth camera centering
    const scale = Math.min((w - 40) / state.arenaW, (h - 140) / state.arenaH);
    const offsetX = (w - state.arenaW * scale) / 2;
    const offsetY = (h - state.arenaH * scale) / 2 + 24;

    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;

    ctx.save();
    ctx.translate(offsetX + sx, offsetY + sy);
    ctx.scale(scale, scale);

    this.drawSubstationFloor(ctx, state.arenaW, state.arenaH, quality);
    this.drawConduits(ctx, state.circuit, quality);
    this.drawWalls(ctx, state.walls);
    this.drawNodes(ctx, state.circuit, state.player, quality);
    this.drawPowerUps(ctx, state.powerUps);
    this.drawShadows(ctx, state.shadows, state.player);
    this.drawPlayer(ctx, state.player, state.activePowerUps);
    this.drawParticles(ctx, state.vfx);

    ctx.restore();

    if (this.surgeFlash > 0) {
      ctx.fillStyle = `rgba(255, 51, 92, ${this.surgeFlash * 0.25})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  drawSubstationFloor(ctx, aw, ah, quality) {
    // Deep metallic trench base
    const bg = ctx.createLinearGradient(0, 0, aw, ah);
    bg.addColorStop(0, '#091226');
    bg.addColorStop(0.5, '#0c1833');
    bg.addColorStop(1, '#070e1f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, aw, ah);

    // Industrial grid plates
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
    ctx.lineWidth = 1;
    const step = 60;
    for (let x = 0; x <= aw; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ah);
      ctx.stroke();
    }
    for (let y = 0; y <= ah; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(aw, y);
      ctx.stroke();
    }

    // Background machinery & cables
    if (quality !== 'low') {
      ctx.strokeStyle = 'rgba(180, 76, 255, 0.12)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const y = 70 + i * (ah / 4);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(aw * 0.3, y + 30, aw * 0.7, y - 30, aw, y);
        ctx.stroke();
      }
    }

    // Outer trench hazard border
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, aw - 24, ah - 24);
  }

  drawWalls(ctx, walls) {
    for (const w of walls) {
      // Dynamic shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(w.x + 8, w.y + 8, w.w, w.h);

      // Metallic barrier
      const grad = ctx.createLinearGradient(w.x, w.y, w.x + w.w, w.y + w.h);
      grad.addColorStop(0, '#1c2b4a');
      grad.addColorStop(1, '#0f182d');
      ctx.fillStyle = grad;
      ctx.fillRect(w.x, w.y, w.w, w.h);

      ctx.strokeStyle = '#ffb830';
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }
  }

  drawConduits(ctx, circuit, quality) {
    for (const edge of circuit.edges) {
      const a = circuit.nodeMap.get(edge.a);
      const b = circuit.nodeMap.get(edge.b);
      if (!a || !b) continue;

      // Conduit casing
      ctx.strokeStyle = '#12203d';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Energized plasma channel
      if (edge.energized) {
        ctx.save();
        if (quality === 'high') {
          ctx.shadowColor = '#00e5ff';
          ctx.shadowBlur = 16;
        }
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // Animated energy pulse bead
        const px = a.x + (b.x - a.x) * edge.flowPhase;
        const py = a.y + (b.y - a.y) * edge.flowPhase;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.strokeStyle = 'rgba(100, 130, 180, 0.28)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  drawNodes(ctx, circuit, player, quality) {
    for (const node of circuit.nodes) {
      const dist = Math.hypot(player.x - node.x, player.y - node.y);
      const near = dist < 68 && node.type === 'commutator';

      ctx.save();
      ctx.translate(node.x, node.y);

      if (near) {
        ctx.strokeStyle = 'rgba(0, 255, 157, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw active brush ports
      const ports = circuit.getActivePorts(node);
      for (const p of ports) {
        const d = DIRS[p];
        ctx.strokeStyle = node.energized ? '#00e5ff' : '#ffb830';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(d.dx * 32, d.dy * 32);
        ctx.stroke();
      }

      if (node.type === 'generator') {
        if (quality === 'high') {
          ctx.shadowColor = '#00e5ff';
          ctx.shadowBlur = 22;
        }
        ctx.fillStyle = '#08203e';
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#00e5ff';
        ctx.font = 'bold 12px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('GEN', 0, 1);
      } else if (node.type === 'relay') {
        const active = node.energized;
        if (quality === 'high' && active) {
          ctx.shadowColor = '#00ff9d';
          ctx.shadowBlur = 24;
        }
        ctx.fillStyle = active ? '#063326' : '#1b1024';
        ctx.strokeStyle = active ? '#00ff9d' : '#ff335c';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? '#00ff9d' : '#ff335c';
        ctx.font = 'bold 11px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(active ? 'ON' : 'OFF', 0, 1);
      } else if (node.type === 'junction') {
        ctx.fillStyle = '#142442';
        ctx.strokeStyle = node.energized ? '#00e5ff' : '#64748b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (node.type === 'commutator') {
        // Spinning outer rotor ring
        ctx.save();
        ctx.rotate(node.rotorAngle);
        ctx.strokeStyle = node.energized ? 'rgba(0, 229, 255, 0.7)' : 'rgba(255, 184, 48, 0.55)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, 28 + node.flipAnim * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Hub
        ctx.fillStyle = node.energized ? '#0b2d4a' : '#1e1b2e';
        ctx.strokeStyle = node.energized ? '#00e5ff' : '#ffb830';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  drawPowerUps(ctx, powerUps) {
    for (const pu of powerUps) {
      ctx.save();
      ctx.translate(pu.x, pu.y + Math.sin(this.time * 4 + pu.x) * 4);
      ctx.strokeStyle = pu.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(6, 14, 30, 0.85)';
      ctx.fill();

      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pu.icon, 0, 1);
      ctx.restore();
    }
  }

  drawShadows(ctx, shadows, player) {
    for (const sh of shadows) {
      if (!sh.active) continue;

      // Purple shadow trail
      for (const pt of sh.trail) {
        ctx.fillStyle = `rgba(180, 76, 255, ${pt.life * 0.45})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 10 * pt.life, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warning tether if close
      const dist = Math.hypot(sh.x - player.x, sh.y - player.y);
      if (dist < 180) {
        ctx.strokeStyle = `rgba(255, 51, 92, ${1 - dist / 180})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(player.x, player.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.fillStyle = sh.disruptedTimer > 0 ? 'rgba(120, 120, 160, 0.45)' : '#b44cff';
      ctx.shadowColor = '#b44cff';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(0, 0, sh.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ff335c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, sh.radius + 5 + Math.sin(this.time * 8) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawPlayer(ctx, player, activePowerUps) {
    // Trail
    for (const pt of player.trail) {
      ctx.fillStyle = player.skin.trail;
      ctx.globalAlpha = pt.life * 0.6;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 8 * pt.life, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(player.x, player.y);

    // Shield bubble
    if (activePowerUps.shield > 0) {
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, player.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.rotate(player.angle);
    ctx.shadowColor = player.skin.color;
    ctx.shadowBlur = 16;
    ctx.fillStyle = player.invulnTimer > 0 && Math.floor(this.time * 20) % 2 === 0 ? '#ffffff' : player.skin.color;

    // Sleek futuristic arcade runner chassis
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-12, -13);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 13);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(2, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawParticles(ctx, vfx) {
    for (const p of vfx.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const a of vfx.arcs) {
      ctx.strokeStyle = a.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(a.x1, a.y1);
      const mx = (a.x1 + a.x2) / 2 + (Math.random() - 0.5) * 26;
      const my = (a.y1 + a.y2) / 2 + (Math.random() - 0.5) * 26;
      ctx.lineTo(mx, my);
      ctx.lineTo(a.x2, a.y2);
      ctx.stroke();
    }
  }
}
