// UI Controller: Main Menu, Modals, HUD, State Overlays, and Achievement Toasts

import { audio } from './audio.js';
import { LEVELS, WORLDS } from './levels.js';
import { ACHIEVEMENTS_DEF, SKINS, UPGRADES, saveManager } from './save.js';

export class UIController {
  constructor(callbacks) {
    this.cb = callbacks; // { startLevel, startMode, resume, restart, goMenu }
    this.modalBackdrop = document.getElementById('modal-backdrop');
    this.modalTitle = document.getElementById('modal-title');
    this.modalBody = document.getElementById('modal-body');
    this.hud = document.getElementById('game-hud');
    this.stateOverlay = document.getElementById('state-overlay');
    this.toastTimer = null;

    this.bindMenuEvents();
  }

  bindMenuEvents() {
    document.getElementById('modal-close-btn').addEventListener('click', () => {
      audio.playMenuClick();
      this.closeModal();
    });
    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) this.closeModal();
    });

    document.querySelectorAll('.menu-btn').forEach(btn => {
      btn.addEventListener('mouseenter', () => audio.playMenuHover());
      btn.addEventListener('click', () => {
        audio.playMenuClick();
        const act = btn.dataset.action;
        if (act === 'new-game') this.cb.startLevel(1, 'classic');
        else if (act === 'continue') this.cb.startLevel(saveManager.data.unlockedLevel, 'classic');
        else if (act === 'level-select') this.openLevelSelect();
        else if (act === 'arcade-mode') this.openArcadeModes();
        else if (act === 'endless-mode') this.cb.startMode('endless');
        else if (act === 'daily-challenge') this.cb.startMode('daily');
        else if (act === 'garage') this.openGarage();
        else if (act === 'upgrades') this.openUpgrades();
        else if (act === 'achievements') this.openAchievements();
        else if (act === 'settings') this.openSettings();
        else if (act === 'how-to-play') this.openHowToPlay();
      });
    });

    document.getElementById('daily-reward-btn').addEventListener('click', () => {
      const coins = saveManager.claimDailyReward();
      if (coins > 0) {
        audio.playPowerUp();
        this.refreshMenuProfile();
        this.showToast(`Daily Reward Claimed: +${coins} Coins!`);
      }
    });

    document.getElementById('hud-pause-btn').addEventListener('click', () => this.cb.togglePause());
    document.getElementById('hud-restart-btn').addEventListener('click', () => this.cb.restart());
    document.getElementById('hud-fs-btn').addEventListener('click', () => this.toggleFullscreen());
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  refreshMenuProfile() {
    const d = saveManager.data;
    document.getElementById('profile-level').textContent = d.level;
    document.getElementById('profile-xp').textContent = `${d.xp}/${d.level * 250}`;
    document.getElementById('profile-coins').textContent = d.coins;
    document.getElementById('profile-stars').textContent = `${saveManager.getTotalStars()} / 45`;
    document.getElementById('continue-sub').textContent = `Level ${d.unlockedLevel}`;

    const rewardBtn = document.getElementById('daily-reward-btn');
    if (saveManager.canClaimDailyReward()) {
      rewardBtn.disabled = false;
      rewardBtn.textContent = 'CLAIM DAILY REWARD';
    } else {
      rewardBtn.disabled = true;
      rewardBtn.textContent = 'CLAIMED TODAY';
    }
  }

  showMenu() {
    this.refreshMenuProfile();
    this.hud.classList.add('hidden');
    this.stateOverlay.classList.add('hidden');
    document.getElementById('menu-screen').classList.add('active');
  }

  hideMenu() {
    document.getElementById('menu-screen').classList.remove('active');
    this.closeModal();
    this.hud.classList.remove('hidden');
  }

  openModal(title, html) {
    this.modalTitle.textContent = title;
    this.modalBody.innerHTML = html;
    this.modalBackdrop.classList.remove('hidden');
  }

  closeModal() {
    this.modalBackdrop.classList.add('hidden');
  }

  openLevelSelect() {
    const d = saveManager.data;
    let html = '';
    for (const w of WORLDS) {
      html += `<div class="world-section"><div class="world-title">${w.name}</div><div class="grid-3">`;
      for (const lvlId of w.levels) {
        const lvl = LEVELS.find(l => l.id === lvlId);
        const unlocked = lvlId <= d.unlockedLevel;
        const stars = d.stars[lvlId] || 0;
        const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
        html += `
          <div class="card-item ${unlocked ? '' : 'locked'}">
            <div class="card-title">${lvl.id}. ${lvl.name}</div>
            <div class="card-desc">${lvl.desc}</div>
            <div class="card-footer">
              <span class="stars-row">${starStr}</span>
              <button class="action-btn play-lvl-btn" data-lvl="${lvl.id}" ${unlocked ? '' : 'disabled'}>
                ${unlocked ? 'DEPLOY' : 'LOCKED'}
              </button>
            </div>
          </div>`;
      }
      html += `</div></div>`;
    }
    this.openModal('LEVEL SELECT · 15 SUBSTATIONS', html);
    this.modalBody.querySelectorAll('.play-lvl-btn').forEach(b => {
      b.addEventListener('click', () => {
        audio.playMenuClick();
        this.cb.startLevel(Number(b.dataset.lvl), 'classic');
      });
    });
  }

  openArcadeModes() {
    const modes = [
      { id: 'time-attack', title: 'TIME ATTACK', desc: '35% shorter countdowns. High speed commutator routing for bonus XP.' },
      { id: 'shadow-challenge', title: 'SHADOW CHALLENGE', desc: 'Extra 3-second & 5-second Shadow Hazards active in every sector.' },
      { id: 'perfect-circuit', title: 'PERFECT CIRCUIT', desc: 'Zero tolerance: losing all stability or taking a single hit ends the run.' },
    ];
    let html = '<div class="grid-3">';
    for (const m of modes) {
      html += `
        <div class="card-item">
          <div class="card-title">${m.title}</div>
          <div class="card-desc">${m.desc}</div>
          <div class="card-footer">
            <button class="action-btn arcade-go" data-mode="${m.id}">LAUNCH</button>
          </div>
        </div>`;
    }
    html += '</div>';
    this.openModal('ARCADE MODES', html);
    this.modalBody.querySelectorAll('.arcade-go').forEach(b => {
      b.addEventListener('click', () => {
        audio.playMenuClick();
        this.cb.startLevel(1, b.dataset.mode);
      });
    });
  }

  openGarage() {
    const d = saveManager.data;
    let html = `<p style="margin-bottom:14px;color:var(--amber);">Available Coins: <strong>${d.coins}</strong></p><div class="grid-3">`;
    for (const s of SKINS) {
      const owned = d.unlockedSkins.includes(s.id);
      const equipped = d.equippedSkin === s.id;
      html += `
        <div class="card-item">
          <div class="card-title" style="color:${s.color}">● ${s.name}</div>
          <div class="card-desc">${s.desc}</div>
          <div class="card-footer">
            <span>${owned ? (equipped ? 'EQUIPPED' : 'OWNED') : `${s.cost} COINS`}</span>
            <button class="action-btn skin-btn" data-skin="${s.id}" ${equipped ? 'disabled' : ''}>
              ${equipped ? 'ACTIVE' : owned ? 'EQUIP' : 'UNLOCK'}
            </button>
          </div>
        </div>`;
    }
    html += '</div>';
    this.openModal('GARAGE · RIG CUSTOMIZATION', html);
    this.modalBody.querySelectorAll('.skin-btn').forEach(b => {
      b.addEventListener('click', () => {
        const skin = SKINS.find(x => x.id === b.dataset.skin);
        if (d.unlockedSkins.includes(skin.id)) {
          d.equippedSkin = skin.id;
          saveManager.save();
          audio.playMenuClick();
          this.openGarage();
        } else if (d.coins >= skin.cost) {
          d.coins -= skin.cost;
          d.unlockedSkins.push(skin.id);
          d.equippedSkin = skin.id;
          saveManager.save();
          audio.playPowerUp();
          this.refreshMenuProfile();
          this.openGarage();
        }
      });
    });
  }

  openUpgrades() {
    const d = saveManager.data;
    let html = `<p style="margin-bottom:14px;color:var(--amber);">Available Coins: <strong>${d.coins}</strong></p><div class="grid-3">`;
    for (const u of UPGRADES) {
      const tier = d.upgrades[u.id] || 0;
      const maxed = tier >= u.maxLevel;
      const cost = u.baseCost * (tier + 1);
      html += `
        <div class="card-item">
          <div class="card-title">${u.name} (Tier ${tier}/${u.maxLevel})</div>
          <div class="card-desc">${u.desc}</div>
          <div class="card-footer">
            <span>${maxed ? 'MAXED' : `${cost} COINS`}</span>
            <button class="action-btn upg-btn" data-upg="${u.id}" ${maxed || d.coins < cost ? 'disabled' : ''}>
              ${maxed ? 'MAX' : 'UPGRADE'}
            </button>
          </div>
        </div>`;
    }
    html += '</div>';
    this.openModal('SUBSTATION UPGRADES', html);
    this.modalBody.querySelectorAll('.upg-btn').forEach(b => {
      b.addEventListener('click', () => {
        const u = UPGRADES.find(x => x.id === b.dataset.upg);
        const tier = d.upgrades[u.id] || 0;
        const cost = u.baseCost * (tier + 1);
        if (tier < u.maxLevel && d.coins >= cost) {
          d.coins -= cost;
          d.upgrades[u.id] = tier + 1;
          saveManager.save();
          audio.playPowerUp();
          this.refreshMenuProfile();
          this.openUpgrades();
        }
      });
    });
  }

  openAchievements() {
    const d = saveManager.data;
    let html = `
      <div class="state-stats" style="margin-top:0;">
        <div class="stat-box"><div class="k">SWITCHES FLIPPED</div><div class="v">${d.stats.switchesFlipped}</div></div>
        <div class="stat-box"><div class="k">SURGES SURVIVED</div><div class="v">${d.stats.surgesSurvived}</div></div>
        <div class="stat-box"><div class="k">LEVELS CLEARED</div><div class="v">${d.stats.levelsCompleted}</div></div>
        <div class="stat-box"><div class="k">TOTAL SCORE</div><div class="v">${d.stats.totalScore}</div></div>
      </div>
      <div class="grid-3">`;
    for (const a of ACHIEVEMENTS_DEF) {
      const done = d.achievements.includes(a.id);
      html += `
        <div class="card-item ${done ? '' : 'locked'}">
          <div class="card-title">${done ? '🏆' : '🔒'} ${a.title}</div>
          <div class="card-desc">${a.desc}</div>
          <div class="card-footer"><span>+${a.reward} COINS</span><span>${done ? 'UNLOCKED' : 'LOCKED'}</span></div>
        </div>`;
    }
    html += '</div>';
    this.openModal('ACHIEVEMENTS & STATISTICS', html);
  }

  openSettings() {
    const s = saveManager.data.settings;
    const html = `
      <div class="setting-row">
        <span>Music Volume</span>
        <input type="range" id="set-music" min="0" max="1" step="0.05" value="${s.musicVol}" />
      </div>
      <div class="setting-row">
        <span>SFX Volume</span>
        <input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${s.sfxVol}" />
      </div>
      <div class="setting-row">
        <span>Graphics Quality</span>
        <select id="set-quality">
          <option value="high" ${s.quality === 'high' ? 'selected' : ''}>High (Glow + Cables)</option>
          <option value="medium" ${s.quality === 'medium' ? 'selected' : ''}>Medium</option>
          <option value="low" ${s.quality === 'low' ? 'selected' : ''}>Low (Performance)</option>
        </select>
      </div>
      <div class="setting-row">
        <span>Reduced Motion</span>
        <input type="checkbox" id="set-motion" ${s.reducedMotion ? 'checked' : ''} />
      </div>
      <div class="setting-row">
        <span>Fullscreen Mode</span>
        <button class="action-btn" id="set-fs">TOGGLE FULLSCREEN</button>
      </div>
    `;
    this.openModal('SYSTEM SETTINGS', html);
    document.getElementById('set-music').addEventListener('input', (e) => {
      s.musicVol = Number(e.target.value);
      audio.setVolumes(s.musicVol, s.sfxVol);
      saveManager.save();
    });
    document.getElementById('set-sfx').addEventListener('input', (e) => {
      s.sfxVol = Number(e.target.value);
      audio.setVolumes(s.musicVol, s.sfxVol);
      saveManager.save();
    });
    document.getElementById('set-quality').addEventListener('change', (e) => {
      s.quality = e.target.value;
      saveManager.save();
    });
    document.getElementById('set-motion').addEventListener('change', (e) => {
      s.reducedMotion = e.target.checked;
      document.body.classList.toggle('reduced-motion', s.reducedMotion);
      saveManager.save();
    });
    document.getElementById('set-fs').addEventListener('click', () => this.toggleFullscreen());
  }

  openHowToPlay() {
    const html = `
      <div class="card-item" style="margin-bottom:12px;">
        <div class="card-title">⚡ CORE OBJECTIVE</div>
        <div class="card-desc">Navigate the substation relay trenches and flip brush contacts around spinning commutator assemblies so direct current flows from <strong>GEN</strong> nodes to all <strong>TARGET RELAYS</strong>. Reach the required <strong>Power Output (kW)</strong> before the timer or Circuit Stability hits zero!</div>
      </div>
      <div class="card-item" style="margin-bottom:12px;">
        <div class="card-title">👁 3-SECOND SHADOW HAZARD</div>
        <div class="card-desc">Starting in World 2, a purple Shadow Hazard continuously replays your exact movement path from 3 seconds earlier. Keep moving forward, use <strong>[Q] Pulse Dash</strong>, and never backtrack into your own echo!</div>
      </div>
      <div class="card-item">
        <div class="card-title">🎮 CONTROLS</div>
        <div class="card-desc">
          • <strong>WASD / Arrow Keys</strong>: Move Rig<br/>
          • <strong>E / Space / Left-Click</strong>: Flip Nearest Commutator Brush Contact<br/>
          • <strong>Q</strong>: Pulse Dash (Short Burst + Invulnerability)<br/>
          • <strong>R</strong>: Instant Restart &nbsp;|&nbsp; <strong>P / Esc</strong>: Pause &nbsp;|&nbsp; <strong>F</strong>: Fullscreen
        </div>
      </div>
    `;
    this.openModal('HOW TO PLAY', html);
  }

  updateHUD(st) {
    document.getElementById('hud-mode-label').textContent = st.modeLabel;
    document.getElementById('hud-level-name').textContent = st.levelName;

    const hpPct = Math.max(0, Math.round(st.health));
    const stabPct = Math.max(0, Math.round(st.stability));
    const pwrPct = Math.min(100, Math.round((st.power / st.targetPower) * 100));

    document.getElementById('hud-health-bar').style.width = `${hpPct}%`;
    document.getElementById('hud-health-val').textContent = `${hpPct}%`;
    document.getElementById('hud-stability-bar').style.width = `${stabPct}%`;
    document.getElementById('hud-stability-val').textContent = `${stabPct}%`;
    document.getElementById('hud-power-bar').style.width = `${pwrPct}%`;
    document.getElementById('hud-power-val').textContent = `${Math.floor(st.power)} / ${st.targetPower} kW`;

    const mins = Math.floor(Math.max(0, st.timeLeft) / 60);
    const secs = Math.floor(Math.max(0, st.timeLeft) % 60);
    document.getElementById('hud-timer').textContent =
      st.mode === 'endless' ? `WAVE ${st.wave}` : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    document.getElementById('hud-score').textContent = Math.floor(st.score);
    document.getElementById('hud-combo').textContent = `x${st.combo.toFixed(1)}`;
    document.getElementById('hud-voltage').textContent = `${st.circuit.voltage}V`;
    document.getElementById('hud-rotor').textContent = `${st.rotorMult.toFixed(1)}x`;
    document.getElementById('hud-relays').textContent = `${st.circuit.activeRelays}/${st.circuit.totalRelays}`;

    const minShadow = st.shadows.reduce((min, s) => {
      if (!s.active) return min;
      return Math.min(min, Math.hypot(s.x - st.player.x, s.y - st.player.y));
    }, Infinity);

    const shadowText = minShadow === Infinity ? '--' : `${Math.round(minShadow / 10)}m`;
    document.getElementById('hud-shadow').textContent = shadowText;

    const surgeEl = document.getElementById('hud-surge-alert');
    surgeEl.classList.toggle('hidden', !st.surgeWarning);

    const shadowAlert = document.getElementById('hud-shadow-alert');
    shadowAlert.classList.toggle('hidden', minShadow > 160);
    if (minShadow <= 160) document.getElementById('hud-shadow-dist').textContent = Math.round(minShadow / 10);

    const puEl = document.getElementById('hud-active-powerups');
    puEl.innerHTML = '';
    for (const [k, v] of Object.entries(st.activePowerUps)) {
      if (v > 0) {
        const pill = document.createElement('div');
        pill.className = 'powerup-pill';
        pill.textContent = `${k.toUpperCase()} ${v.toFixed(1)}s`;
        puEl.appendChild(pill);
      }
    }
  }

  showStateOverlay({ badge, title, stars = 0, showStars = false, stats = [], actions = [] }) {
    document.getElementById('state-badge').textContent = badge;
    document.getElementById('state-title').textContent = title;
    const starsEl = document.getElementById('state-stars');
    starsEl.classList.toggle('hidden', !showStars);
    if (showStars) starsEl.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);

    const statsEl = document.getElementById('state-stats');
    statsEl.innerHTML = stats.map(s => `<div class="stat-box"><div class="k">${s.k}</div><div class="v">${s.v}</div></div>`).join('');

    const actEl = document.getElementById('state-actions');
    actEl.innerHTML = '';
    for (const a of actions) {
      const btn = document.createElement('button');
      btn.className = 'action-btn';
      btn.textContent = a.label;
      btn.addEventListener('click', () => {
        audio.playMenuClick();
        this.stateOverlay.classList.add('hidden');
        a.onClick();
      });
      actEl.appendChild(btn);
    }
    this.stateOverlay.classList.remove('hidden');
  }

  hideStateOverlay() {
    this.stateOverlay.classList.add('hidden');
  }

  showToast(title) {
    const toast = document.getElementById('achievement-toast');
    document.getElementById('toast-title').textContent = title;
    toast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => toast.classList.add('hidden'), 3600);
  }
}
