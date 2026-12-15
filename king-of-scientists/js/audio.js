(function (global) {
  "use strict";

  class BioAudio {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.bgmEnabled = true;
      this.bgmTimer = null;
      this.bgmStep = 0;
    }

    ensureCtx() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlock() {
      const ctx = this.ensureCtx();
      if (ctx && this.bgmEnabled && !this.bgmTimer) {
        this.startBgm();
      }
    }

    setSfx(enabled) {
      this.sfxEnabled = !!enabled;
    }

    setBgm(enabled) {
      this.bgmEnabled = !!enabled;
      if (this.bgmEnabled) {
        this.startBgm();
      } else {
        this.stopBgm();
      }
    }

    tone(freq, dur, type = "triangle", vol = 0.14, slideTo = null, delay = 0) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    play(name) {
      if (!this.sfxEnabled) return;
      switch (name) {
        case "ui":
          this.tone(680, 0.06, "sine", 0.08, 920);
          break;
        case "confirm":
          this.tone(520, 0.07, "triangle", 0.11, 780);
          this.tone(780, 0.11, "triangle", 0.11, 1040, 0.05);
          break;
        case "light":
          this.tone(310, 0.08, "square", 0.12, 120);
          break;
        case "heavy":
          this.tone(190, 0.15, "sawtooth", 0.17, 62);
          this.tone(95, 0.18, "triangle", 0.16, 42);
          break;
        case "special":
          this.tone(420, 0.16, "sawtooth", 0.14, 880);
          this.tone(640, 0.22, "sine", 0.12, 320, 0.05);
          break;
        case "super":
          this.tone(330, 0.14, "sawtooth", 0.16, 660);
          this.tone(523, 0.18, "square", 0.14, 1046, 0.08);
          this.tone(784, 0.32, "triangle", 0.16, 1568, 0.16);
          break;
        case "block":
          this.tone(240, 0.09, "square", 0.1, 180);
          break;
        case "clash":
          this.tone(880, 0.12, "triangle", 0.16, 440);
          this.tone(1180, 0.16, "sine", 0.14, 1560, 0.03);
          break;
        case "ko":
          this.tone(260, 0.35, "sawtooth", 0.2, 48);
          this.tone(180, 0.45, "triangle", 0.18, 36, 0.1);
          break;
        case "correct":
          this.tone(523, 0.09, "sine", 0.12);
          this.tone(659, 0.09, "sine", 0.12, null, 0.08);
          this.tone(784, 0.16, "sine", 0.13, null, 0.16);
          break;
        case "wrong":
          this.tone(220, 0.15, "sawtooth", 0.11, 165);
          this.tone(165, 0.2, "sawtooth", 0.11, 120, 0.12);
          break;
      }
    }

    startBgm() {
      if (this.bgmTimer || !this.bgmEnabled) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;

      // Subtle cyberpunk bio-lab arpeggio (D minor pentatonic)
      const bassNotes = [146.83, 146.83, 174.61, 196.0, 146.83, 130.81, 174.61, 220.0];
      const leadNotes = [587.33, 698.46, 523.25, 659.25, 587.33, 440.0, 523.25, 698.46];

      this.bgmTimer = global.setInterval(() => {
        if (!this.bgmEnabled || !this.ctx || this.ctx.state !== "running") return;
        const step = this.bgmStep % bassNotes.length;
        this.bgmStep++;

        const now = this.ctx.currentTime;
        // Soft bass pulse
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = "triangle";
        bOsc.frequency.setValueAtTime(bassNotes[step], now);
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.linearRampToValueAtTime(0.032, now + 0.02);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        bOsc.connect(bGain);
        bGain.connect(this.ctx.destination);
        bOsc.start(now);
        bOsc.stop(now + 0.26);

        // Occasional crystalline arpeggio blip
        if (step % 2 === 0) {
          const lOsc = this.ctx.createOscillator();
          const lGain = this.ctx.createGain();
          lOsc.type = "sine";
          lOsc.frequency.setValueAtTime(leadNotes[step], now + 0.04);
          lGain.gain.setValueAtTime(0.0001, now + 0.04);
          lGain.gain.linearRampToValueAtTime(0.018, now + 0.06);
          lGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
          lOsc.connect(lGain);
          lGain.connect(this.ctx.destination);
          lOsc.start(now + 0.04);
          lOsc.stop(now + 0.24);
        }
      }, 260);
    }

    stopBgm() {
      if (this.bgmTimer) {
        global.clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  global.BioAudio = new BioAudio();
})(typeof window !== "undefined" ? window : globalThis);
