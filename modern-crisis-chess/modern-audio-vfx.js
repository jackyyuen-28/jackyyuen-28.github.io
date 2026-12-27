// modern-audio-vfx.js — Public-Domain Classical Orchestral Music + Procedural Battlefield SFX & Canvas VFX
(function (global) {
  'use strict';

  const CLASSICAL_PLAYLIST = [
    {
      key: 'world',
      title: '貝多芬 · 第七號交響曲〈第二樂章〉',
      titleEn: 'Beethoven — Symphony No. 7 (Allegretto)',
      url: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/JOHN_MICHEL_CELLO-BEETHOVEN_SYMPHONY_7_Allegretto.ogg'
    },
    {
      key: 'ch1',
      title: '貝多芬 · 第五號〈命運〉交響曲',
      titleEn: 'Beethoven — Symphony No. 5 (Allegro con brio)',
      url: 'https://upload.wikimedia.org/wikipedia/commons/5/5b/Ludwig_van_Beethoven_-_Symphonie_5_c-moll_-_1._Allegro_con_brio.ogg'
    },
    {
      key: 'ch2',
      title: '華格納 · 〈女武神的騎行〉',
      titleEn: 'Wagner — Ride of the Valkyries',
      url: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Richard_Wagner_-_Ride_of_the_Valkyries.ogg'
    },
    {
      key: 'ch3',
      title: '穆索斯基 · 〈荒山之夜〉',
      titleEn: 'Mussorgsky — Night on Bald Mountain',
      url: 'https://upload.wikimedia.org/wikipedia/commons/c/ca/Modest_Mussorgsky_-_night_on_bald_mountain.ogg'
    },
    {
      key: 'ch4',
      title: '霍爾斯特 · 行星組曲〈火星：戰爭使者〉',
      titleEn: 'Holst — The Planets: Mars',
      url: 'https://upload.wikimedia.org/wikipedia/commons/5/54/Gustav_Holst_-_the_planets%2C_op._32_-_i._mars%2C_the_bringer_of_war.ogg'
    },
    {
      key: 'ch5',
      title: '德伏札克 · 第九號〈新世界〉交響曲',
      titleEn: 'Dvorak — Symphony No. 9 (Molto vivace)',
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/bd/Antonin_Dvorak_-_symphony_no._9_in_e_minor_%27from_the_new_world%27%2C_op._95_-_iii._molto_vivace.ogg'
    },
    {
      key: 'ch6',
      title: '柴可夫斯基 · 〈1812 序曲〉',
      titleEn: 'Tchaikovsky — 1812 Overture',
      url: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Pyotr_Ilyich_Tchaikovsky_-_1812_overture.ogg'
    }
  ];

  class ModernAudioVFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.musicEnabled = true;
      this.unlocked = false;
      this.currentTrackIdx = 0;
      this.bgmAudio = null;
      this.usingSynthFallback = false;
      this.synthTimer = null;
      this.synthStep = 0;
      this.masterMusicGain = null;

      this.projectiles = [];
      this.explosions = [];
      this.floatingTexts = [];
      this.smokeParticles = [];
      this._bindUnlock();
    }

    _bindUnlock() {
      if (typeof window === 'undefined') return;
      const unlock = () => {
        if (this.unlocked) return;
        this.unlocked = true;
        this.initAudio();
        if (this.musicEnabled && !this.muted) {
          this.playClassicalIndex(this.currentTrackIdx);
        }
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }

    initAudio() {
      if (this.muted) return;
      if (!this.ctx && typeof window !== 'undefined') {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          try {
            this.ctx = new AC();
            this.masterMusicGain = this.ctx.createGain();
            this.masterMusicGain.gain.value = 0.14;
            this.masterMusicGain.connect(this.ctx.destination);
          } catch (_) {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        try { this.ctx.resume(); } catch (_) {}
      }
    }

    updateTrackPills() {
      if (typeof document === 'undefined') return;
      const tr = CLASSICAL_PLAYLIST[this.currentTrackIdx] || CLASSICAL_PLAYLIST[0];
      const label = (!this.musicEnabled || this.muted)
        ? '♪ 音樂已暫停'
        : (this.usingSynthFallback ? `♪ ${tr.title} (合成備援)` : `♪ ${tr.title}`);
      ['musicTrackWorld', 'musicTrackBattle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          el.textContent = label;
          el.title = tr.titleEn;
        }
      });
      ['btnMusicToggleWorld', 'btnMusicToggleBattle'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = (this.musicEnabled && !this.muted) ? '⏸' : '▶';
      });
    }

    stopSynthFallback() {
      if (this.synthTimer) {
        clearInterval(this.synthTimer);
        this.synthTimer = null;
      }
    }

    startSynthFallback() {
      this.usingSynthFallback = true;
      this.stopSynthFallback();
      this.updateTrackPills();
      if (!this.musicEnabled || this.muted || typeof window === 'undefined') return;

      // Subtle classical minor chord progression fallback (A minor -> F -> Dm -> E)
      const chords = [
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
        [146.83, 174.61, 220.0],
        [164.81, 207.65, 246.94]
      ];
      this.synthTimer = setInterval(() => {
        if (!this.musicEnabled || this.muted) return;
        this.initAudio();
        if (!this.ctx || !this.masterMusicGain || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;
        const chord = chords[this.synthStep++ % chords.length];
        for (const freq of chord) {
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(700, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.09, now + 0.35);
          g.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
          osc.connect(filter).connect(g).connect(this.masterMusicGain);
          osc.start(now);
          osc.stop(now + 2.25);
        }
      }, 2400);
    }

    playClassicalIndex(idx) {
      this.currentTrackIdx = ((idx % CLASSICAL_PLAYLIST.length) + CLASSICAL_PLAYLIST.length) % CLASSICAL_PLAYLIST.length;
      const track = CLASSICAL_PLAYLIST[this.currentTrackIdx];
      this.updateTrackPills();
      if (typeof window === 'undefined' || !this.musicEnabled || this.muted || !this.unlocked) return;

      this.stopSynthFallback();
      this.usingSynthFallback = false;

      try {
        if (!this.bgmAudio) {
          this.bgmAudio = new Audio();
          this.bgmAudio.loop = true;
          this.bgmAudio.preload = 'auto';
          this.bgmAudio.crossOrigin = 'anonymous';
          this.bgmAudio.addEventListener('error', () => {
            if (this.musicEnabled && !this.muted) this.startSynthFallback();
          });
        }
        this.bgmAudio.volume = 0.28;
        if (this.bgmAudio.src !== track.url) {
          this.bgmAudio.src = track.url;
        }
        const p = this.bgmAudio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (this.musicEnabled && !this.muted) this.startSynthFallback();
          });
        }
      } catch (_) {
        this.startSynthFallback();
      }
      this.updateTrackPills();
    }

    setChapterMusic(chapter) {
      const idx = (chapter >= 1 && chapter <= 6) ? chapter : 0;
      if (idx !== this.currentTrackIdx || (this.unlocked && this.musicEnabled && !this.muted && this.bgmAudio && this.bgmAudio.paused && !this.synthTimer)) {
        this.playClassicalIndex(idx);
      } else {
        this.currentTrackIdx = idx;
        this.updateTrackPills();
      }
    }

    toggleMusic() {
      this.unlocked = true;
      this.musicEnabled = !this.musicEnabled;
      if (this.musicEnabled && !this.muted) {
        this.playClassicalIndex(this.currentTrackIdx);
      } else {
        this.stopSynthFallback();
        if (this.bgmAudio) {
          try { this.bgmAudio.pause(); } catch (_) {}
        }
      }
      this.updateTrackPills();
      return this.musicEnabled;
    }

    nextTrack() {
      this.unlocked = true;
      this.musicEnabled = true;
      this.playClassicalIndex(this.currentTrackIdx + 1);
    }

    prevTrack() {
      this.unlocked = true;
      this.musicEnabled = true;
      this.playClassicalIndex(this.currentTrackIdx - 1);
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.muted) {
        this.stopSynthFallback();
        if (this.bgmAudio) {
          try { this.bgmAudio.pause(); } catch (_) {}
        }
      } else if (this.musicEnabled && this.unlocked) {
        this.playClassicalIndex(this.currentTrackIdx);
      }
      this.updateTrackPills();
      return this.muted;
    }

    play(type) {
      if (this.muted) return;
      this.initAudio();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      try {
        switch (type) {
          case 'ping': this._radarPing(now); break;
          case 'lock': this._missileLock(now); break;
          case 'helo': this._heloRotor(now); break;
          case 'jet': this._jetBoom(now); break;
          case 'ew': this._ewNoise(now); break;
          case 'explosion': this._explosion(now); break;
          case 'armor': this._armorClang(now); break;
          case 'news': this._teletype(now); break;
          case 'move': this._tacticalClick(now); break;
          case 'tunnel': this._tunnelWhoosh(now); break;
          default: this._tacticalClick(now);
        }
      } catch (_) {}
    }

    _radarPing(now) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1480, now);
      osc.frequency.exponentialRampToValueAtTime(1420, now + 0.18);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 0.23);
    }

    _missileLock(now) {
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(980 + i * 180, now + i * 0.065);
        gain.gain.setValueAtTime(0.07, now + i * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.055);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + i * 0.065); osc.stop(now + i * 0.065 + 0.06);
      }
    }

    _heloRotor(now) {
      for (let i = 0; i < 4; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(85, now + i * 0.06);
        osc.frequency.exponentialRampToValueAtTime(42, now + i * 0.06 + 0.045);
        gain.gain.setValueAtTime(0.14, now + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.05);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.055);
      }
    }

    _jetBoom(now) {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.35, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.45));
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + 0.32);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now);
    }

    _ewNoise(now) {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.25, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2400, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now);
    }

    _explosion(now) {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.42, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.3));
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(55, now + 0.4);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now);
    }

    _armorClang(now) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.16);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 0.18);
    }

    _teletype(now) {
      for (let i = 0; i < 6; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1200 + (i % 2) * 320, now + i * 0.045);
        gain.gain.setValueAtTime(0.06, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.03);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now + i * 0.045); osc.stop(now + i * 0.045 + 0.035);
      }
    }

    _tacticalClick(now) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 0.065);
    }

    _tunnelWhoosh(now) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.15);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now); osc.stop(now + 0.19);
    }

    // VFX Spawners
    spawnMissile(r1, c1, r2, c2, color) {
      this.projectiles.push({ r1, c1, r2, c2, t: 0, dur: 0.42, color: color || '#fbbf24' });
    }

    spawnExplosion(r, c, color) {
      this.explosions.push({ r, c, t: 0, dur: 0.48, color: color || '#f97316' });
    }

    spawnText(r, c, text, color) {
      this.floatingTexts.push({ r, c, text, color: color || '#fde047', t: 0, dur: 1.0 });
    }

    update(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        this.projectiles[i].t += dt;
        if (this.projectiles[i].t >= this.projectiles[i].dur) this.projectiles.splice(i, 1);
      }
      for (let i = this.explosions.length - 1; i >= 0; i--) {
        this.explosions[i].t += dt;
        if (this.explosions[i].t >= this.explosions[i].dur) this.explosions.splice(i, 1);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        this.floatingTexts[i].t += dt;
        if (this.floatingTexts[i].t >= this.floatingTexts[i].dur) this.floatingTexts.splice(i, 1);
      }
    }

    render(ctx, cellSize) {
      for (const p of this.projectiles) {
        const prog = Math.min(1, p.t / p.dur);
        const x1 = (p.c1 + 0.5) * cellSize;
        const y1 = (p.r1 + 0.5) * cellSize;
        const x2 = (p.c2 + 0.5) * cellSize;
        const y2 = (p.r2 + 0.5) * cellSize;
        const mx = (x1 + x2) * 0.5;
        const my = (y1 + y2) * 0.5 - cellSize * 0.85;
        const cx = (1 - prog) * (1 - prog) * x1 + 2 * (1 - prog) * prog * mx + prog * prog * x2;
        const cy = (1 - prog) * (1 - prog) * y1 + 2 * (1 - prog) * prog * my + prog * prog * y2;

        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(mx, my, cx, cy);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const e of this.explosions) {
        const prog = Math.min(1, e.t / e.dur);
        const x = (e.c + 0.5) * cellSize;
        const y = (e.r + 0.5) * cellSize;
        const rad = cellSize * (0.18 + prog * 0.55);
        ctx.save();
        ctx.globalAlpha = 1 - prog;
        const grad = ctx.createRadialGradient(x, y, 2, x, y, rad);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.4, e.color);
        grad.addColorStop(1, 'rgba(220,38,38,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const f of this.floatingTexts) {
        const prog = Math.min(1, f.t / f.dur);
        const x = (f.c + 0.5) * cellSize;
        const y = (f.r + 0.35) * cellSize - prog * 22;
        ctx.save();
        ctx.globalAlpha = 1 - prog * 0.85;
        ctx.font = `800 ${Math.max(11, Math.round(cellSize * 0.19))}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 3;
        ctx.strokeText(f.text, x, y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, x, y);
        ctx.restore();
      }
    }
  }

  global.ModernAudioVFX = ModernAudioVFX;
  global.CLASSICAL_PLAYLIST = CLASSICAL_PLAYLIST;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ModernAudioVFX, CLASSICAL_PLAYLIST };
  }
})(typeof window !== 'undefined' ? window : globalThis);
