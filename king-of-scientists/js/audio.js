(function (global) {
  "use strict";

  const BGM_TRACKS = {
    dvorak_new_world_4: "./assets/bgm/dvorak_new_world_4.ogg",
    smetana_vltava: "./assets/bgm/smetana_vltava.ogg",
    bach_brandenburg_3: "./assets/bgm/bach_brandenburg_3.ogg",
    bach_toccata_fugue: "./assets/bgm/bach_toccata_fugue.ogg"
  };

  const SFX_FILES = {
    hit1: "./assets/sfx/hit1.flac",
    hit2: "./assets/sfx/hit2.flac",
    hit3: "./assets/sfx/hit3.flac",
    hit4: "./assets/sfx/hit4.flac",
    whiff1: "./assets/sfx/whiff1.wav",
    whiff2: "./assets/sfx/whiff2.wav",
    whiff3: "./assets/sfx/whiff3.wav",
    fight: "./assets/sfx/fight.ogg",
    ready: "./assets/sfx/ready.ogg",
    round_1: "./assets/sfx/round_1.ogg",
    round_2: "./assets/sfx/round_2.ogg",
    round_3: "./assets/sfx/round_3.ogg",
    combo: "./assets/sfx/combo.ogg",
    you_win: "./assets/sfx/you_win.ogg",
    you_lose: "./assets/sfx/you_lose.ogg",
    choose: "./assets/sfx/choose_your_character.ogg",
    flawless: "./assets/sfx/flawless_victory.ogg"
  };

  class BioAudio {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.bgmEnabled = true;
      this.currentTrack = "dvorak_new_world_4";
      this.bgmAudio = null;
      this.unlocked = false;
      this.sfxCache = Object.create(null);
    }

    ensureCtx() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    ensureBgmAudio() {
      if (!this.bgmAudio) {
        const a = new Audio(BGM_TRACKS[this.currentTrack] || BGM_TRACKS.dvorak_new_world_4);
        a.loop = true;
        a.volume = 0.42;
        a.preload = "auto";
        this.bgmAudio = a;
      }
      return this.bgmAudio;
    }

    unlock() {
      this.ensureCtx();
      if (!this.unlocked) {
        this.unlocked = true;
        if (this.bgmEnabled) {
          this.startBgm();
        }
      }
    }

    setSfx(enabled) {
      this.sfxEnabled = !!enabled;
    }

    setBgm(enabled) {
      this.bgmEnabled = !!enabled;
      if (this.bgmEnabled) {
        this.startBgm();
      } else if (this.bgmAudio) {
        this.bgmAudio.pause();
      }
    }

    setTrack(trackId) {
      if (!BGM_TRACKS[trackId]) return;
      this.currentTrack = trackId;
      const a = this.ensureBgmAudio();
      const wasPlaying = this.bgmEnabled && this.unlocked;
      a.pause();
      a.src = BGM_TRACKS[trackId];
      a.currentTime = 0;
      if (wasPlaying) {
        a.play().catch(() => {});
      }
    }

    startBgm() {
      if (!this.bgmEnabled) return;
      const a = this.ensureBgmAudio();
      a.play().catch(() => {});
    }

    playClip(key, vol = 0.65) {
      if (!this.sfxEnabled) return;
      const src = SFX_FILES[key];
      if (!src) return;
      try {
        const clip = new Audio(src);
        clip.volume = vol;
        clip.play().catch(() => {});
      } catch (_) {}
    }

    tone(freq, dur, type = "sine", vol = 0.08, slideTo = null, delay = 0) {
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
          this.tone(720, 0.045, "sine", 0.06, 980);
          break;
        case "confirm":
          this.tone(523.25, 0.06, "triangle", 0.08, 784);
          this.tone(784, 0.1, "sine", 0.08, 1046.5, 0.045);
          break;
        case "whiff": {
          const k = "whiff" + (1 + Math.floor(Math.random() * 3));
          this.playClip(k, 0.42);
          break;
        }
        case "light": {
          const k = Math.random() < 0.5 ? "hit1" : "hit2";
          this.playClip(k, 0.58);
          break;
        }
        case "heavy": {
          const k = Math.random() < 0.5 ? "hit3" : "hit4";
          this.playClip(k, 0.72);
          break;
        }
        case "special":
          this.playClip("hit3", 0.65);
          this.tone(360, 0.18, "triangle", 0.09, 720);
          break;
        case "super":
          this.playClip("hit4", 0.85);
          this.tone(220, 0.25, "sawtooth", 0.1, 880);
          this.tone(523.25, 0.35, "triangle", 0.1, 1046.5, 0.08);
          break;
        case "block":
          this.playClip("hit1", 0.32);
          this.tone(280, 0.08, "triangle", 0.06, 160);
          break;
        case "clash":
          this.playClip("combo", 0.72);
          this.tone(880, 0.14, "sine", 0.1, 1320);
          break;
        case "ko":
          this.playClip("hit4", 0.9);
          break;
        case "ready":
          this.playClip("ready", 0.72);
          break;
        case "fight":
          this.playClip("fight", 0.78);
          break;
        case "round_1":
          this.playClip("round_1", 0.74);
          break;
        case "round_2":
          this.playClip("round_2", 0.74);
          break;
        case "round_3":
          this.playClip("round_3", 0.74);
          break;
        case "choose":
          this.playClip("choose", 0.68);
          break;
        case "you_win":
          this.playClip("you_win", 0.78);
          break;
        case "you_lose":
          this.playClip("you_lose", 0.78);
          break;
        case "flawless":
          this.playClip("flawless", 0.8);
          break;
        case "correct":
          this.tone(523.25, 0.08, "sine", 0.09);
          this.tone(659.25, 0.08, "sine", 0.09, null, 0.07);
          this.tone(783.99, 0.15, "sine", 0.1, null, 0.14);
          break;
        case "wrong":
          this.tone(240, 0.14, "triangle", 0.08, 175);
          this.tone(175, 0.18, "triangle", 0.08, 130, 0.11);
          break;
      }
    }
  }

  global.BioAudio = new BioAudio();
})(typeof window !== "undefined" ? window : globalThis);
