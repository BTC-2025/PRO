export class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.started = false;
    this.padGain = null;
    this.osc1 = null;
    this.osc2 = null;
  }

  start() {
    if (this.started) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.14;
      this.master.connect(this.ctx.destination);

      // Soft warm ambient drone (C4 + G4 filtered sine/triangle)
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;
      filter.connect(this.master);

      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.001;
      this.padGain.connect(filter);

      this.osc1 = this.ctx.createOscillator();
      this.osc1.type = "sine";
      this.osc1.frequency.value = 196.0; // G3
      this.osc1.connect(this.padGain);

      this.osc2 = this.ctx.createOscillator();
      this.osc2.type = "triangle";
      this.osc2.frequency.value = 293.66; // D4
      this.osc2.connect(this.padGain);

      this.osc1.start();
      this.osc2.start();
      this.padGain.gain.exponentialRampToValueAtTime(0.35, this.ctx.currentTime + 2.2);
      this.started = true;
    } catch {
      // Ignore Web Audio errors on restricted devices
    }
  }

  setMood(mood) {
    if (!this.started || !this.ctx || !this.osc1 || !this.osc2) return;
    const now = this.ctx.currentTime;
    const freqs = {
      sky: [196.0, 293.66],
      campus: [220.0, 329.63],
      food: [246.94, 369.99],
      theatre: [174.61, 261.63]
    }[mood] || [196.0, 293.66];

    this.osc1.frequency.setTargetAtTime(freqs[0], now, 1.2);
    this.osc2.frequency.setTargetAtTime(freqs[1], now, 1.2);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.14, this.ctx.currentTime, 0.15);
    }
    return this.muted;
  }
}

