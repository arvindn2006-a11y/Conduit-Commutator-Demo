// Cinematic Intro, Futuristic Loading Screen, and Menu Reactor Background

import { audio } from './audio.js';

const LOADING_TIPS = [
  'TIP: Flip commutator brush contacts with [E], [SPACE], or Click to route plasma to target relays.',
  'TIP: Shadow Hazards replay your exact movement history from 3 seconds ago. Never backtrack blindly!',
  'TIP: Use [Q] Pulse Dash to burst past tight corridors and evade approaching shadows.',
  'TIP: Watch for the Voltage Surge warning! Surges scramble brush contacts and drain stability.',
  'TIP: Collect Power-Ups like Time Freeze, Electric Shield, and Shadow Disruptor to turn the tide.',
  'TIP: Upgrade your rig in the GARAGE & UPGRADES menus using Coins earned from missions.',
];

export function runCinematicIntro(onComplete) {
  const screen = document.getElementById('intro-screen');
  const canvas = document.getElementById('intro-canvas');
  const brandEl = document.getElementById('intro-brand');
  const titleWrap = document.getElementById('intro-title-wrap');
  const skipBtn = document.getElementById('skip-intro-btn');
  const ctx = canvas.getContext('2d');

  let finished = false;
  let rafId = null;
  let readyForKey = false;
  let t = 0;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  // Build letter-by-letter AN ARVIND ORIGINAL
  const phrase = 'AN ARVIND ORIGINAL';
  brandEl.innerHTML = '';
  const letters = [];
  for (const ch of phrase) {
    const span = document.createElement('span');
    span.className = ch === ' ' ? 'intro-letter space' : 'intro-letter';
    span.textContent = ch === ' ' ? '' : ch;
    brandEl.appendChild(span);
    letters.push(span);
  }

  // Particles gathering to center
  const particles = Array.from({ length: 90 }, () => {
    const ang = Math.random() * Math.PI * 2;
    const dist = 260 + Math.random() * 480;
    return { ang, dist, speed: 65 + Math.random() * 90, size: 1.5 + Math.random() * 2.5 };
  });

  // Sequence timers
  setTimeout(() => {
    if (finished) return;
    audio.playIntroSwell();
  }, 250);

  letters.forEach((el, idx) => {
    setTimeout(() => {
      if (finished) return;
      el.classList.add('lit');
      if (idx % 4 === 0) audio.playSpark();
    }, 700 + idx * 95);
  });

  setTimeout(() => {
    if (finished) return;
    brandEl.style.transition = 'opacity 0.7s ease, transform 0.8s ease';
    brandEl.style.opacity = '0';
    brandEl.style.transform = 'scale(1.18)';
  }, 3100);

  setTimeout(() => {
    if (finished) return;
    brandEl.classList.add('hidden');
    titleWrap.classList.remove('hidden');
    readyForKey = true;
    audio.playPowerUp();
  }, 3800);

  const complete = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKey);
    screen.removeEventListener('click', onClick);
    audio.playMenuClick();
    screen.classList.remove('active');
    onComplete();
  };

  const onKey = (e) => {
    if (e.key === 'Escape' || readyForKey) complete();
  };
  const onClick = () => {
    if (readyForKey) complete();
  };

  window.addEventListener('keydown', onKey);
  screen.addEventListener('click', onClick);
  skipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    complete();
  });

  let last = performance.now();
  const loop = (now) => {
    if (finished) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.fillStyle = '#010308';
    ctx.fillRect(0, 0, w, h);

    // Camera zoom into futuristic power station after t > 2.2s
    const zoom = t > 2.0 ? 1 + Math.min(0.65, (t - 2.0) * 0.22) : 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);

    // Rotating giant electrical rotors in background
    const rotorAlpha = Math.max(0, Math.min(0.6, (t - 1.8) * 0.35));
    if (rotorAlpha > 0) {
      ctx.strokeStyle = `rgba(0, 229, 255, ${rotorAlpha})`;
      ctx.lineWidth = 3;
      for (let r = 0; r < 3; r++) {
        const radius = 140 + r * 95;
        ctx.save();
        ctx.rotate(t * (r % 2 === 0 ? 0.5 : -0.4));
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (radius - 14), Math.sin(a) * (radius - 14));
          ctx.lineTo(Math.cos(a) * (radius + 14), Math.sin(a) * (radius + 14));
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Plasma conduits activating
    if (t > 2.5) {
      const cAlpha = Math.min(0.8, (t - 2.5) * 0.6);
      ctx.strokeStyle = `rgba(180, 76, 255, ${cAlpha})`;
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-w, i * 90);
        ctx.lineTo(w, i * 90);
        ctx.stroke();
      }
    }

    // Gathering neon particles
    for (const p of particles) {
      p.dist = Math.max(12, p.dist - p.speed * dt);
      p.ang += dt * 0.9;
      if (p.dist <= 16) p.dist = 340 + Math.random() * 240;
      const px = Math.cos(p.ang) * p.dist;
      const py = Math.sin(p.ang) * p.dist;
      ctx.fillStyle = p.dist < 130 ? '#b44cff' : '#00e5ff';
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center blue electricity arc
    if (t > 0.3) {
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -180; x <= 180; x += 20) {
        const y = (Math.random() - 0.5) * 26;
        if (x === -180) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.restore();
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
}

export function runLoadingScreen(onLoaded) {
  const screen = document.getElementById('loading-screen');
  const canvas = document.getElementById('loading-canvas');
  const fill = document.getElementById('loading-bar-fill');
  const pctEl = document.getElementById('loading-percent');
  const tipEl = document.getElementById('loading-tip');
  const ctx = canvas.getContext('2d');

  screen.classList.add('active');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  tipEl.textContent = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];

  let progress = 0;
  let rafId = null;

  const sparks = Array.from({ length: 45 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 90,
    vy: (Math.random() - 0.5) * 90,
  }));

  const loop = () => {
    progress = Math.min(100, progress + 1.85);
    fill.style.width = `${progress}%`;
    pctEl.textContent = `${Math.floor(progress)}%`;

    ctx.fillStyle = 'rgba(3, 6, 13, 0.35)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#00e5ff';
    for (const s of sparks) {
      s.x = (s.x + s.vx * 0.016 + canvas.width) % canvas.width;
      s.y = (s.y + s.vy * 0.016 + canvas.height) % canvas.height;
      ctx.fillRect(s.x, s.y, 2, 2);
    }

    if (progress < 100) {
      rafId = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(rafId);
      setTimeout(() => {
        screen.classList.remove('active');
        onLoaded();
      }, 220);
    }
  };
  rafId = requestAnimationFrame(loop);
}

export function startMenuReactorBackground() {
  const canvas = document.getElementById('menu-bg-canvas');
  const ctx = canvas.getContext('2d');
  let t = 0;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const cables = Array.from({ length: 12 }, (_, i) => ({
    yRatio: 0.1 + (i / 12) * 0.8,
    phase: Math.random() * Math.PI * 2,
    speed: 0.7 + Math.random() * 1.1,
  }));

  const render = () => {
    t += 0.016;
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createRadialGradient(w * 0.72, h * 0.48, 20, w * 0.72, h * 0.48, Math.max(w, h) * 0.75);
    grad.addColorStop(0, '#10244e');
    grad.addColorStop(0.5, '#070e20');
    grad.addColorStop(1, '#03050c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Moving electrical cables
    for (const c of cables) {
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.13)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 40) {
        const y = c.yRatio * h + Math.sin(x * 0.008 + t * c.speed + c.phase) * 26;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 3D-inspired rotating reactor rings on the right
    const rx = w * 0.74;
    const ry = h * 0.5;
    const baseR = Math.min(w, h) * 0.28;

    ctx.save();
    ctx.translate(rx, ry);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(t * (i % 2 === 0 ? 0.35 : -0.28) + i);
      ctx.scale(1, 0.68 + Math.sin(t * 0.5 + i) * 0.12);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 229, 255, 0.45)' : 'rgba(180, 76, 255, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, baseR - i * 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Core glow
    const core = ctx.createRadialGradient(0, 0, 4, 0, 0, baseR * 0.45);
    core.addColorStop(0, 'rgba(0, 229, 255, 0.9)');
    core.addColorStop(0.4, 'rgba(180, 76, 255, 0.35)');
    core.addColorStop(1, 'transparent');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
}
