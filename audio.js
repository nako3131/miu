// Procedural Web Audio API Soundtrack & Retro Comedy SFX Engine
// Zero external files — warm romantic synth + playful cartoon chimes, zap, and angel harp!

class StoryAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.mood = 'meet';
    this.step = 0;
    this.timer = null;
    this.master = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.22;
    this.master.connect(this.ctx.destination);
  }

  toggle() {
    if (!this.ctx) this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.startLoop();
    } else {
      this.stopLoop();
    }
    return this.enabled;
  }

  setMood(mood) {
    this.mood = mood;
  }

  startLoop() {
    this.stopLoop();
    this.tick();
    this.timer = setInterval(() => this.tick(), 620);
  }

  stopLoop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  playTone(freq, dur = 0.55, type = 'sine', vol = 0.22, delay = 0) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  playSfx(kind) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    if (kind === 'pop') {
      this.playTone(540, 0.12, 'triangle', 0.28);
      this.playTone(760, 0.14, 'triangle', 0.22, 0.06);
    } else if (kind === 'shock') {
      this.playTone(220, 0.18, 'sawtooth', 0.22);
      this.playTone(165, 0.35, 'sawtooth', 0.22, 0.12);
    } else if (kind === 'slash') {
      // Cartoon retro RPG swoosh + ding
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(780, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.22);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.28);
    } else if (kind === 'zap') {
      // Comedic angelic lightning zap
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.32);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.38);
    } else if (kind === 'bonk') {
      // Cartoon Looney-Tunes bonk/pow boing!
      this.playTone(320, 0.09, 'square', 0.22);
      this.playTone(180, 0.14, 'sawtooth', 0.2, 0.07);
      this.playTone(480, 0.1, 'triangle', 0.22, 0.16);
    } else if (kind === 'stamp') {
      this.playTone(160, 0.18, 'triangle', 0.3);
      this.playTone(523.25, 0.45, 'sine', 0.24, 0.08);
      this.playTone(659.25, 0.55, 'sine', 0.22, 0.16);
      this.playTone(783.99, 0.7, 'sine', 0.22, 0.24);
    } else if (kind === 'angel') {
      // Heavenly harp arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => this.playTone(f, 0.85, 'sine', 0.2, i * 0.08));
    }
  }

  tick() {
    if (!this.enabled) return;
    const scales = {
      meet:     [261.6, 329.6, 392.0, 493.9, 523.3, 392.0],
      chat:     [293.7, 370.0, 440.0, 554.4, 587.3, 440.0],
      confess:  [220.0, 261.6, 311.1, 392.0, 329.6, 261.6],
      betrayal: [196.0, 233.1, 293.7, 311.1, 233.1, 196.0],
      revenge:  [246.9, 329.6, 392.0, 493.9, 587.3, 493.9],
      heaven:   [329.6, 392.0, 493.9, 587.3, 659.3, 784.0],
    };
    const notes = scales[this.mood] || scales.meet;
    const n = notes[this.step % notes.length];
    const wave = this.mood === 'betrayal' ? 'triangle' : 'sine';
    this.playTone(n, 0.9, wave, 0.16);
    if (this.step % 2 === 0) {
      this.playTone(n * 0.5, 1.2, 'sine', 0.11);
    }
    if (this.mood === 'heaven' && this.step % 3 === 0) {
      this.playTone(n * 2, 0.7, 'sine', 0.08, 0.16);
    }
    this.step++;
  }
}
