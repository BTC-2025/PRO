/**
 * Synthesizes gentle morning wind ambience and occasional distant bird chirps
 * using Web Audio API, activated safely on first user gesture.
 */
export class MorningAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.started = false;
  }

  start() {
    if (this.started) {
      if (this.ctx?.state === "suspended") this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.started = true;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.master.gain.exponentialRampToValueAtTime(0.22, this.ctx.currentTime + 2.4);
    this.master.connect(this.ctx.destination);

    // Filtered pink-ish breeze noise
    const bufSize = this.ctx.sampleRate * 3;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.25;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    noise.connect(filter);
    filter.connect(this.master);
    noise.start();

    this._scheduleChirp();
  }

  playChirp(pitch = 2200) {
    if (!this.ctx || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.38, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.92, now + 0.16);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  _scheduleChirp() {
    setTimeout(() => {
      if (this.ctx && !document.hidden) {
        this.playChirp(2000 + Math.random() * 800);
        if (Math.random() > 0.45) {
          setTimeout(() => this.playChirp(2350 + Math.random() * 600), 190);
        }
      }
      this._scheduleChirp();
    }, 3500 + Math.random() * 4500);
  }
}

