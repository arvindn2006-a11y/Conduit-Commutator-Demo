// Main Game Engine & Loop for PLASMA RUN: SHADOW CIRCUIT

import { audio } from './audio.js';
import { ParticleSystem, POWERUP_TYPES, Player, ShadowHazard } from './entities.js';
import { runCinematicIntro, runLoadingScreen, startMenuReactorBackground } from './intro.js';
import { LEVELS, getDailyChallengeConfig, getLevelConfig } from './levels.js';
import { GameRenderer } from './renderer.js';
import { SKINS, saveManager } from './save.js';
import { UIController } from './ui.js';

const canvas = document.getElementById('game-canvas');
const renderer = new GameRenderer(canvas);

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const input = { up: false, down: false, left: false, right: false };

let gameState = 'INTRO'; // INTRO | LOADING | MENU | PLAYING | PAUSED | ENDED
let state = null;
let lastTime = performance.now();

const ui = new UIController({
  startLevel: (id, mode = 'classic') => startGame(id, mode),
  startMode: (mode) => startGame(1, mode),
  togglePause: () => togglePause(),
  restart: () => {
    if (state) startGame(state.levelId, state.mode);
  },
  goMenu: () => returnToMenu(),
});

function applySavedSettings() {
  const s = saveManager.data.settings;
  audio.setVolumes(s.musicVol, s.sfxVol);
  document.body.classList.toggle('reduced-motion', s.reducedMotion);
}
applySavedSettings();

function returnToMenu() {
  gameState = 'MENU';
  state = null;
  ui.showMenu();
}

function startGame(levelId, mode = 'classic') {
  audio.startAmbientMusic();
  ui.hideMenu();
  ui.hideStateOverlay();

  let cfg;
  if (mode === 'daily') {
    cfg = getDailyChallengeConfig();
  } else if (mode === 'endless') {
    cfg = getLevelConfig(((levelId - 1) % 15) + 1, 'classic');
    cfg = { ...cfg, name: `ENDLESS WAVE 1`, targetPower: 140, shadows: 1, surgeInterval: 9 };
  } else {
    cfg = getLevelConfig(levelId, mode);
  }

  const upgrades = saveManager.data.upgrades;
  const skin = SKINS.find(s => s.id === saveManager.data.equippedSkin) || SKINS[0];
  const speedBonus = 1 + (upgrades.speed || 0) * 0.07;

  const shadows = [];
  for (let i = 0; i < (cfg.shadows || 0); i++) {
    shadows.push(new ShadowHazard(3.0 + i * 2.0));
  }

  state = {
    levelId: cfg.id,
    mode,
    wave: 1,
    modeLabel: mode === 'endless' ? 'ENDLESS SURVIVAL' : `WORLD ${cfg.world} · LEVEL ${cfg.id}`,
    levelName: cfg.name,
    perfectMode: Boolean(cfg.perfectMode),
    arenaW: cfg.arenaW,
    arenaH: cfg.arenaH,
    walls: cfg.walls || [],
    circuit: cfg.circuit(),
    player: new Player(cfg.playerStart.x, cfg.playerStart.y, skin, speedBonus),
    shadows,
    vfx: new ParticleSystem(),
    powerUps: [],
    activePowerUps: { shield: 0, freeze: 0, boost: 0, disruptor: 0, slowdown: 0 },
    health: 100,
    stability: 100,
    power: 0,
    targetPower: cfg.targetPower,
    timeLeft: cfg.timeLimit,
    elapsed: 0,
    score: 0,
    combo: 1.0,
    rotorBase: cfg.rotorSpeed,
    rotorMult: 1.0,
    surgeInterval: cfg.surgeInterval || 0,
    surgeTimer: cfg.surgeInterval || 999,
    surgeWarning: false,
    tookShadowHit: false,
    powerUpSpawnTimer: 6,
    steamTimer: 0.4,
    shadowWarnCooldown: 0,
  };

  gameState = 'PLAYING';
  ui.updateHUD(state);
}

function togglePause() {
  if (gameState === 'PLAYING') {
    gameState = 'PAUSED';
    ui.showStateOverlay({
      badge: 'PAUSED',
      title: 'SUBSTATION HALTED',
      stats: [
        { k: 'SCORE', v: Math.floor(state.score) },
        { k: 'POWER', v: `${Math.floor(state.power)} / ${state.targetPower} kW` },
      ],
      actions: [
        { label: 'RESUME', onClick: () => { gameState = 'PLAYING'; } },
        { label: 'RESTART', onClick: () => startGame(state.levelId, state.mode) },
        { label: 'MAIN MENU', onClick: () => returnToMenu() },
      ],
    });
  } else if (gameState === 'PAUSED') {
    ui.hideStateOverlay();
    gameState = 'PLAYING';
  }
}

function flipNearestCommutator(clickWorldX = null, clickWorldY = null) {
  if (!state || gameState !== 'PLAYING') return;
  let best = null;
  let bestDist = Infinity;

  for (const node of state.circuit.nodes) {
    if (node.type !== 'commutator') continue;
    const dPlayer = Math.hypot(node.x - state.player.x, node.y - state.player.y);
    if (clickWorldX !== null) {
      const dClick = Math.hypot(node.x - clickWorldX, node.y - clickWorldY);
      if (dClick < 55 && dPlayer < 130 && dClick < bestDist) {
        bestDist = dClick;
        best = node;
      }
    } else if (dPlayer < 75 && dPlayer < bestDist) {
      bestDist = dPlayer;
      best = node;
    }
  }

  if (best) {
    const energized = state.circuit.flipCommutator(best.id);
    audio.playSwitchFlip(energized);
    state.vfx.spawnSparks(best.x, best.y, energized ? '#00e5ff' : '#ffb830', 14, 200);
    state.combo = Math.min(4.0, state.combo + 0.15);
    state.score += Math.round(25 * state.combo);

    saveManager.data.stats.switchesFlipped++;
    if (saveManager.data.stats.switchesFlipped >= 50) {
      saveManager.unlockAchievement('commutator_pro', (a) => ui.showToast(a.title));
    }
    saveManager.save();
  }
}

function triggerDash() {
  if (!state || gameState !== 'PLAYING') return;
  if (state.player.dashCooldown > 0) return;
  state.player.dashTimer = 0.22;
  state.player.dashCooldown = 1.6;
  state.player.invulnTimer = 0.28;
  audio.playDash();
  state.vfx.spawnSparks(state.player.x, state.player.y, state.player.skin.color, 18, 220);
}

function spawnPowerUp() {
  if (!state || state.powerUps.length >= 3) return;
  const tpl = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
  state.powerUps.push({
    ...tpl,
    x: 110 + Math.random() * (state.arenaW - 220),
    y: 110 + Math.random() * (state.arenaH - 220),
  });
}

function collectPowerUp(pu) {
  audio.playPowerUp();
  const durBonus = 1 + (saveManager.data.upgrades.powerup || 0) * 0.15;
  state.vfx.spawnSparks(pu.x, pu.y, pu.color, 22, 240);
  state.score += 75;

  if (pu.id === 'recharge') {
    state.health = Math.min(100, state.health + 30);
    state.stability = Math.min(100, state.stability + 35);
  } else {
    state.activePowerUps[pu.id] = pu.duration * durBonus;
  }
  if (pu.id === 'disruptor') {
    for (const sh of state.shadows) sh.disruptedTimer = pu.duration * durBonus;
  }
}

function triggerSurge() {
  if (!state) return;
  audio.playExplosion();
  renderer.triggerShake(14);
  renderer.triggerSurgeFlash();
  state.surgeWarning = false;

  const scrambled = state.circuit.scrambleRandomCommutator();
  if (scrambled) {
    state.vfx.spawnSparks(scrambled.x, scrambled.y, '#ff335c', 26, 260);
    state.vfx.spawnArc(scrambled.x, scrambled.y, state.player.x, state.player.y, '#ff335c');
  }

  if (state.activePowerUps.shield <= 0) {
    const res = 1 - (saveManager.data.upgrades.shield || 0) * 0.1;
    state.stability = Math.max(0, state.stability - 12 * res);
    if (state.perfectMode) {
      endGame(false, 'PERFECT CIRCUIT BROKEN BY SURGE');
      return;
    }
  }

  saveManager.data.stats.surgesSurvived++;
  if (saveManager.data.stats.surgesSurvived >= 10) {
    saveManager.unlockAchievement('surge_survivor', (a) => ui.showToast(a.title));
  }
  saveManager.save();
}

function endGame(victory, reason = '') {
  if (gameState === 'ENDED') return;
  gameState = 'ENDED';

  if (victory) {
    audio.playVictory();
    const hpRatio = state.health / 100;
    const stabRatio = state.stability / 100;
    const stars = hpRatio > 0.75 && stabRatio > 0.65 ? 3 : hpRatio > 0.4 ? 2 : 1;
    const coinsEarned = 40 + state.levelId * 12 + stars * 20;
    const xpEarned = 80 + state.levelId * 25 + stars * 30;

    const d = saveManager.data;
    if (state.mode === 'classic') {
      d.stars[state.levelId] = Math.max(d.stars[state.levelId] || 0, stars);
      if (state.levelId >= d.unlockedLevel && state.levelId < 15) {
        d.unlockedLevel = state.levelId + 1;
      }
    }
    d.stats.levelsCompleted++;
    d.stats.totalScore += Math.floor(state.score);
    saveManager.addCoins(coinsEarned);
    saveManager.addXP(xpEarned);

    // Check achievements
    if (state.levelId === 1) saveManager.unlockAchievement('first_spark', a => ui.showToast(a.title));
    if (state.levelId >= 3) saveManager.unlockAchievement('world1_clear', a => ui.showToast(a.title));
    if (state.shadows.length > 0 && !state.tookShadowHit) {
      saveManager.unlockAchievement('shadow_dancer', a => ui.showToast(a.title));
    }
    if (Object.values(d.stars).filter(s => s === 3).length >= 5) {
      saveManager.unlockAchievement('three_star_ace', a => ui.showToast(a.title));
    }
    if (state.levelId === 15) {
      saveManager.unlockAchievement('master_commutator', a => ui.showToast(a.title));
    }

    const actions = [];
    if (state.mode === 'classic' && state.levelId < 15) {
      actions.push({ label: 'NEXT LEVEL', onClick: () => startGame(state.levelId + 1, 'classic') });
    }
    actions.push({ label: 'REPLAY', onClick: () => startGame(state.levelId, state.mode) });
    actions.push({ label: 'MAIN MENU', onClick: () => returnToMenu() });

    ui.showStateOverlay({
      badge: 'VICTORY',
      title: 'SUBSTATION ENERGIZED',
      showStars: true,
      stars,
      stats: [
        { k: 'SCORE', v: Math.floor(state.score) },
        { k: 'REWARD', v: `+${coinsEarned} COINS / +${xpEarned} XP` },
        { k: 'HEALTH', v: `${Math.round(state.health)}%` },
        { k: 'STABILITY', v: `${Math.round(state.stability)}%` },
      ],
      actions,
    });
  } else {
    audio.playDefeat();
    ui.showStateOverlay({
      badge: 'DEFEAT',
      title: reason || 'CIRCUIT COLLAPSE',
      stats: [
        { k: 'SCORE', v: Math.floor(state.score) },
        { k: 'POWER REACHED', v: `${Math.floor(state.power)} / ${state.targetPower} kW` },
      ],
      actions: [
        { label: 'INSTANT RESTART [R]', onClick: () => startGame(state.levelId, state.mode) },
        { label: 'MAIN MENU', onClick: () => returnToMenu() },
      ],
    });
  }
}

function update(dt) {
  if (gameState !== 'PLAYING' || !state) return;

  state.elapsed += dt;
  const frozen = state.activePowerUps.freeze > 0;
  const timeMult = frozen ? 0.25 : 1.0;

  // Power-up timers
  for (const k of Object.keys(state.activePowerUps)) {
    if (state.activePowerUps[k] > 0) {
      state.activePowerUps[k] = Math.max(0, state.activePowerUps[k] - dt);
    }
  }

  // Player movement
  state.player.update(dt, input, state.arenaW, state.arenaH, state.walls);

  // Record position & update 3-second delayed Shadow Hazards
  for (const sh of state.shadows) {
    sh.record(state.elapsed, state.player.x, state.player.y);
    sh.update(dt * timeMult, state.elapsed);

    if (sh.active && sh.disruptedTimer <= 0) {
      const dist = Math.hypot(sh.x - state.player.x, sh.y - state.player.y);
      if (dist < 140 && state.shadowWarnCooldown <= 0) {
        audio.playShadowApproach();
        state.shadowWarnCooldown = 1.4;
      }
      if (dist < sh.radius + state.player.radius - 2 && state.player.invulnTimer <= 0) {
        if (state.activePowerUps.shield > 0) {
          state.activePowerUps.shield = 0;
          state.player.invulnTimer = 1.0;
          audio.playSpark();
          renderer.triggerShake(8);
        } else {
          const res = 1 - (saveManager.data.upgrades.shield || 0) * 0.1;
          state.health = Math.max(0, state.health - 28 * res);
          state.player.invulnTimer = 1.1;
          state.tookShadowHit = true;
          state.combo = 1.0;
          audio.playExplosion();
          renderer.triggerShake(14);
          state.vfx.spawnSparks(state.player.x, state.player.y, '#b44cff', 24, 240);
          if (state.perfectMode || state.health <= 0) {
            endGame(false, state.perfectMode ? 'PERFECT CIRCUIT BROKEN' : 'CONSUMED BY SHADOW');
            return;
          }
        }
      }
    }
  }
  if (state.shadowWarnCooldown > 0) state.shadowWarnCooldown -= dt;

  // Circuit & rotors
  state.rotorMult = state.activePowerUps.slowdown > 0 ? 0.35 : 1.0 + Math.sin(state.elapsed * 0.6) * 0.15;
  state.circuit.update(dt * timeMult, state.rotorMult);

  // Power generation vs stability drain
  const boostMult = state.activePowerUps.boost > 0 ? 1.85 : 1.0;
  if (state.circuit.activeRelays > 0) {
    const ratio = state.circuit.activeRelays / Math.max(1, state.circuit.totalRelays);
    const rate = 24 * ratio * boostMult;
    state.power += rate * dt;
    state.score += rate * 1.4 * state.combo * dt;
    state.stability = Math.min(100, state.stability + 3.5 * dt);
  } else {
    const drainRes = 1 - (saveManager.data.upgrades.stability || 0) * 0.1;
    state.stability = Math.max(0, state.stability - 5.2 * drainRes * dt);
    state.combo = Math.max(1.0, state.combo - 0.1 * dt);
  }

  // Surge cycle
  if (state.surgeInterval > 0 && !frozen) {
    state.surgeTimer -= dt;
    if (state.surgeTimer <= 2.4 && !state.surgeWarning) {
      state.surgeWarning = true;
      audio.playSurgeWarning();
    }
    if (state.surgeTimer <= 0) {
      triggerSurge();
      state.surgeTimer = state.surgeInterval;
    }
  }

  // Power-up spawning & pickup
  state.powerUpSpawnTimer -= dt;
  if (state.powerUpSpawnTimer <= 0) {
    spawnPowerUp();
    state.powerUpSpawnTimer = 9;
  }
  for (let i = state.powerUps.length - 1; i >= 0; i--) {
    const pu = state.powerUps[i];
    if (Math.hypot(pu.x - state.player.x, pu.y - state.player.y) < 32) {
      collectPowerUp(pu);
      state.powerUps.splice(i, 1);
    }
  }

  // Ambient steam
  state.steamTimer -= dt;
  if (state.steamTimer <= 0) {
    state.vfx.spawnSteam(120 + Math.random() * (state.arenaW - 240), 120 + Math.random() * (state.arenaH - 240));
    state.steamTimer = 0.45;
  }
  state.vfx.update(dt);

  // Countdown
  if (state.mode !== 'endless') {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      endGame(false, 'TIME EXPIRED');
      return;
    }
  }

  if (state.stability <= 0) {
    endGame(false, 'STABILITY DEPLETED');
    return;
  }

  // Victory / Endless wave advance
  if (state.power >= state.targetPower) {
    if (state.mode === 'endless') {
      state.wave++;
      state.power = 0;
      state.targetPower = Math.round(state.targetPower * 1.2);
      state.health = Math.min(100, state.health + 20);
      state.stability = 100;
      state.levelName = `ENDLESS WAVE ${state.wave}`;
      audio.playPowerUp();
      if (state.wave >= 5) saveManager.unlockAchievement('endless_wave5', a => ui.showToast(a.title));
    } else {
      endGame(true);
      return;
    }
  }

  ui.updateHUD(state);
}

function mainLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (gameState === 'PLAYING') {
    update(dt);
  }
  if (gameState === 'PLAYING' || gameState === 'PAUSED' || gameState === 'ENDED') {
    renderer.render(state, saveManager.data.settings.quality);
  }

  requestAnimationFrame(mainLoop);
}
requestAnimationFrame(mainLoop);

// Input Listeners
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w' || e.key === 'ArrowUp') input.up = true;
  if (k === 's' || e.key === 'ArrowDown') input.down = true;
  if (k === 'a' || e.key === 'ArrowLeft') input.left = true;
  if (k === 'd' || e.key === 'ArrowRight') input.right = true;

  if (gameState === 'PLAYING') {
    if (k === 'e' || e.code === 'Space') {
      e.preventDefault();
      flipNearestCommutator();
    } else if (k === 'q') {
      triggerDash();
    } else if (k === 'r') {
      startGame(state.levelId, state.mode);
    } else if (k === 'p' || e.key === 'Escape') {
      togglePause();
    } else if (k === 'f') {
      ui.toggleFullscreen();
    }
  } else if (gameState === 'PAUSED' && (k === 'p' || e.key === 'Escape')) {
    togglePause();
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w' || e.key === 'ArrowUp') input.up = false;
  if (k === 's' || e.key === 'ArrowDown') input.down = false;
  if (k === 'a' || e.key === 'ArrowLeft') input.left = false;
  if (k === 'd' || e.key === 'ArrowRight') input.right = false;
});

canvas.addEventListener('click', (e) => {
  if (gameState !== 'PLAYING' || !state) return;
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const scale = Math.min((canvas.width - 40) / state.arenaW, (canvas.height - 140) / state.arenaH);
  const offsetX = (canvas.width - state.arenaW * scale) / 2;
  const offsetY = (canvas.height - state.arenaH * scale) / 2 + 24;
  const wx = (mx - offsetX) / scale;
  const wy = (my - offsetY) / scale;
  flipNearestCommutator(wx, wy);
});

// Boot Sequence: Cinematic Intro -> Loading Screen -> Main Menu
startMenuReactorBackground();
runCinematicIntro(() => {
  gameState = 'LOADING';
  runLoadingScreen(() => {
    gameState = 'MENU';
    audio.startAmbientMusic();
    ui.showMenu();
  });
});
