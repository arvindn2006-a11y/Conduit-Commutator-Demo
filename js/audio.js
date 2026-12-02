// Procedural Web Audio API Sound & Music Engine for PLASMA RUN: SHADOW CIRCUIT

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicVolume = 0.55;
    this.sfxVolume = 0.75;
    this.musicPlaying = false;
    this.musicTimer = null;
    this.step = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicVolume;
    this.sfxGain.gain.value = this.sfxVolume;
    this.musicGain.connect(this.ctx.destination);
    this.sfxGain.connect(this.ctx.destination);
  }

  setVolumes(music, sfx) {
    this.musicVolume = music;
    this.sfxVolume = sfx;
    if (this.musicGain) this.musicGain.gain.setTargetAtTime(music, this.ctx.currentTime, 0.05);
    if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(sfx, this.ctx.currentTime, 0.05);
  }

  playTone(freq, duration, type = 'sine', vol = 0.25, dest = 'sfx', slideTo = null) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(dest === 'music' ? this.musicGain : this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration, vol = 0.2, filterFreq = 1200) {
    if (!this.ctx) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.8;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  playIntroSwell() {
    this.init();
    if (!this.ctx) return;
    this.playTone(55, 2.8, 'sawtooth', 0.22, 'music', 110);
    this.playTone(110, 2.4, 'triangle', 0.16, 'music', 220);
    this.playNoise(0.35, 0.14, 2400);
  }

  playSpark() {
    this.init();
    this.playNoise(0.12, 0.18, 3200);
    this.playTone(900, 0.09, 'sawtooth', 0.08, 'sfx', 240);
  }

  playMenuHover() {
    this.init();
    this.playTone(520, 0.06, 'sine', 0.08, 'sfx', 760);
  }

  playMenuClick() {
    this.init();
    this.playTone(640, 0.09, 'triangle', 0.14, 'sfx', 980);
  }

  playSwitchFlip(connected = true) {
    this.init();
    if (connected) {
      this.playTone(420, 0.08, 'square', 0.14, 'sfx', 880);
      this.playTone(880, 0.12, 'sine', 0.16, 'sfx', 1320);
    } else {
      this.playTone(360, 0.1, 'sawtooth', 0.12, 'sfx', 190);
    }
    this.playNoise(0.05, 0.1, 2800);
  }

  playDash() {
    this.init();
    this.playTone(300, 0.16, 'sawtooth', 0.16, 'sfx', 950);
    this.playNoise(0.14, 0.12, 1800);
  }

  playSurgeWarning() {
    this.init();
    this.playTone(680, 0.14, 'sawtooth', 0.15, 'sfx', 520);
    setTimeout(() => this.playTone(680, 0.14, 'sawtooth', 0.15, 'sfx', 520), 180);
  }

  playShadowApproach() {
    this.init();
    this.playTone(92, 0.22, 'sawtooth', 0.16, 'sfx', 64);
  }

  playExplosion() {
    this.init();
    this.playNoise(0.45, 0.32, 420);
    this.playTone(140, 0.4, 'sawtooth', 0.25, 'sfx', 38);
  }

  playPowerUp() {
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.14, 'triangle', 0.16, 'sfx'), idx * 55);
    });
  }

  playVictory() {
    this.init();
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.28, 'triangle', 0.2, 'sfx'), idx * 85);
    });
  }

  playDefeat() {
    this.init();
    const notes = [330, 277.18, 220, 146.83];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.3, 'sawtooth', 0.18, 'sfx'), idx * 120);
    });
  }

  startAmbientMusic() {
    this.init();
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    const bassSeq = [55, 55, 65.41, 73.42, 55, 55, 82.41, 73.42];
    const arpSeq = [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63];
    this.musicTimer = setInterval(() => {
      if (!this.ctx || !this.musicPlaying) return;
      const b = bassSeq[this.step % bassSeq.length];
      const a = arpSeq[this.step % arpSeq.length];
      this.playTone(b, 0.26, 'sawtooth', 0.08, 'music');
      if (this.step % 2 === 0) {
        this.playTone(a, 0.22, 'triangle', 0.05, 'music');
      }
      this.step++;
    }, 240);
  }

  stopAmbientMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audio = new SoundEngine();
