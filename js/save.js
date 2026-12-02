// Persistent Save System (LocalStorage) for PLASMA RUN: SHADOW CIRCUIT

const SAVE_KEY = 'plasma_run_shadow_circuit_v1';

export const SKINS = [
  { id: 'cyan-rig', name: 'Cobalt Runner', color: '#00e5ff', trail: '#00aaff', cost: 0, desc: 'Standard Substation Recon Rig.' },
  { id: 'amber-rig', name: 'Solar Arc', color: '#ffb830', trail: '#ff6b00', cost: 180, desc: 'High-voltage thermal chassis.' },
  { id: 'violet-rig', name: 'Shadow Striker', color: '#b44cff', trail: '#7a1cff', cost: 350, desc: 'Phase-tuned stealth conduit suit.' },
  { id: 'emerald-rig', name: 'Plasma Emerald', color: '#00ff9d', trail: '#00c47a', cost: 520, desc: 'Zero-resistance superconductor frame.' },
  { id: 'crimson-rig', name: 'Overload Core', color: '#ff335c', trail: '#ff0044', cost: 750, desc: 'Experimental reactor-grade armor.' },
];

export const UPGRADES = [
  { id: 'stability', name: 'Capacitor Buffer', maxLevel: 5, baseCost: 100, desc: 'Slows circuit stability drain by 10% per tier.' },
  { id: 'speed', name: 'Ion Thrusters', maxLevel: 5, baseCost: 110, desc: 'Increases movement speed by 7% per tier.' },
  { id: 'shield', name: 'Arc Insulation', maxLevel: 5, baseCost: 120, desc: 'Reduces surge & shadow damage by 10% per tier.' },
  { id: 'powerup', name: 'Field Amplifier', maxLevel: 5, baseCost: 130, desc: 'Extends power-up duration by 15% per tier.' },
];

export const ACHIEVEMENTS_DEF = [
  { id: 'first_spark', title: 'First Spark', desc: 'Complete Level 1: First Current.', reward: 50 },
  { id: 'world1_clear', title: 'Power Initiated', desc: 'Clear all levels in World 1.', reward: 120 },
  { id: 'shadow_dancer', title: 'Shadow Dancer', desc: 'Survive a Shadow Hazard level without taking shadow damage.', reward: 150 },
  { id: 'surge_survivor', title: 'Surge Survivor', desc: 'Survive 10 Voltage Surges.', reward: 100 },
  { id: 'commutator_pro', title: 'Brush Master', desc: 'Flip 50 brush contacts.', reward: 100 },
  { id: 'three_star_ace', title: 'Triple Star Ace', desc: 'Earn 3 stars on any 5 levels.', reward: 200 },
  { id: 'endless_wave5', title: 'Endless Operator', desc: 'Reach Wave 5 in Endless Survival.', reward: 180 },
  { id: 'master_commutator', title: 'Master Commutator', desc: 'Defeat Level 15: Master Commutator.', reward: 500 },
];

function getDefaultSave() {
  return {
    xp: 0,
    level: 1,
    coins: 120,
    unlockedLevel: 1,
    stars: {}, // { levelId: 1..3 }
    bestScores: {}, // { modeOrLevel: number }
    unlockedSkins: ['cyan-rig'],
    equippedSkin: 'cyan-rig',
    upgrades: { stability: 0, speed: 0, shield: 0, powerup: 0 },
    achievements: [],
    lastDailyReward: '',
    lastDailyChallenge: '',
    stats: {
      switchesFlipped: 0,
      surgesSurvived: 0,
      levelsCompleted: 0,
      totalScore: 0,
    },
    settings: {
      musicVol: 0.55,
      sfxVol: 0.75,
      quality: 'high',
      reducedMotion: false,
      controls: 'both',
    },
  };
}

class SaveManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return getDefaultSave();
      const parsed = JSON.parse(raw);
      const def = getDefaultSave();
      return {
        ...def,
        ...parsed,
        upgrades: { ...def.upgrades, ...(parsed.upgrades || {}) },
        stats: { ...def.stats, ...(parsed.stats || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) },
      };
    } catch {
      return getDefaultSave();
    }
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota errors
    }
  }

  addXP(amount) {
    this.data.xp += amount;
    while (this.data.xp >= this.data.level * 250) {
      this.data.xp -= this.data.level * 250;
      this.data.level++;
      this.data.coins += 50;
    }
    this.save();
  }

  addCoins(amount) {
    this.data.coins += amount;
    this.save();
  }

  getTotalStars() {
    return Object.values(this.data.stars).reduce((a, b) => a + b, 0);
  }

  unlockAchievement(id, onUnlock) {
    if (this.data.achievements.includes(id)) return false;
    const def = ACHIEVEMENTS_DEF.find(a => a.id === id);
    if (!def) return false;
    this.data.achievements.push(id);
    this.data.coins += def.reward;
    this.save();
    if (onUnlock) onUnlock(def);
    return true;
  }

  canClaimDailyReward() {
    const today = new Date().toISOString().slice(0, 10);
    return this.data.lastDailyReward !== today;
  }

  claimDailyReward() {
    if (!this.canClaimDailyReward()) return 0;
    const today = new Date().toISOString().slice(0, 10);
    this.data.lastDailyReward = today;
    const reward = 100 + this.data.level * 15;
    this.data.coins += reward;
    this.save();
    return reward;
  }
}

export const saveManager = new SaveManager();
