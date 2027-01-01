/* ==========================================================================
   Royalty-Free Music Player (Wikimedia Commons CC / Public Domain) & SFX Engine
   3 Real Atmospheric Tracks:
     - 'noir'      : Erik Satie - Gnossienne No. 1 (CC BY-SA 3.0)
     - 'lab'       : Alex-Productions - Deep (Dark Ambient, CC BY 3.0)
     - 'deduction' : Edvard Grieg - In the Hall of the Mountain King (Public Domain)
   ========================================================================== */

const SoundFX = (() => {
  const TRACKS = {
    noir: {
      src: 'assets/audio/bgm_noir.ogg',
      title: 'Erik Satie – Gnossienne No. 1',
      license: 'CC BY-SA 3.0 (Wikimedia Commons)'
    },
    lab: {
      src: 'assets/audio/bgm_lab.ogg',
      title: 'Alex-Productions – Deep (Dark Ambient)',
      license: 'CC BY 3.0 (Wikimedia Commons)'
    },
    deduction: {
      src: 'assets/audio/bgm_deduction.ogg',
      title: 'Edvard Grieg – In the Hall of the Mountain King (Musopen)',
      license: 'Public Domain (Wikimedia Commons)'
    }
  };

  let ctx = null;
  let sfxMuted = false;
  let bgmEnabled = true;
  let unlocked = false;
  let currentTheme = 'noir';
  const targetVol = 0.36;
  const players = {};
  let fadeTimer = null;
  let iosFallbackTimer = null;
  let iosStep = 0;

  // Detect whether browser supports OGG Vorbis (Chrome/Edge/Firefox/Android = yes, iOS Safari = no)
  const supportsOgg = (() => {
    try {
      const a = document.createElement('audio');
      return !!(a.canPlayType && a.canPlayType('audio/ogg; codecs="vorbis"').replace(/no/, ''));
    } catch (e) { return false; }
  })();

  function stopIosFallback() {
    if (iosFallbackTimer) { clearInterval(iosFallbackTimer); iosFallbackTimer = null; }
  }

  function startIosFallback(themeName) {
    stopIosFallback();
    if (!bgmEnabled || !unlocked) return;
    const c = ensureCtx();
    if (!c) return;
    const patterns = {
      noir: [293.66, 349.23, 440, 329.63, 261.63, 329.63, 392, 349.23],
      lab: [329.63, 392, 493.88, 587.33, 493.88, 392, 329.63, 293.66],
      deduction: [293.66, 329.63, 349.23, 392, 440, 349.23, 440, 523.25]
    };
    const notes = patterns[themeName] || patterns.noir;
    const stepMs = themeName === 'deduction' ? 240 : 420;
    iosFallbackTimer = setInterval(() => {
      if (!bgmEnabled || !ctx || ctx.state !== 'running') return;
      const freq = notes[iosStep % notes.length];
      iosStep++;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    }, stepMs);
  }

  try {
    if (localStorage.getItem('noir_bgm_enabled') === 'false') bgmEnabled = false;
  } catch (e) {}

  function getPlayer(themeName) {
    if (!players[themeName] && TRACKS[themeName]) {
      const a = new Audio(TRACKS[themeName].src);
      a.loop = true;
      a.preload = 'auto';
      a.volume = 0;
      players[themeName] = a;
    }
    return players[themeName];
  }

  function crossfadeTo(themeName) {
    if (!supportsOgg) {
      if (bgmEnabled && unlocked) startIosFallback(themeName);
      else stopIosFallback();
      return;
    }
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
    const target = getPlayer(themeName);
    if (!target) return;

    if (bgmEnabled && unlocked) {
      target.play().catch(() => {});
    }

    fadeTimer = setInterval(() => {
      let allSettled = true;
      Object.keys(players).forEach(k => {
        const p = players[k];
        if (!p) return;
        if (k === themeName && bgmEnabled && unlocked) {
          if (p.volume < targetVol - 0.02) {
            p.volume = Math.min(targetVol, p.volume + 0.03);
            allSettled = false;
          } else {
            p.volume = targetVol;
          }
        } else {
          if (p.volume > 0.02) {
            p.volume = Math.max(0, p.volume - 0.04);
            allSettled = false;
          } else {
            p.volume = 0;
            if (!p.paused) p.pause();
          }
        }
      });
      if (allSettled) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, 55);
  }

  function ensureCtx() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function unlockAndStart() {
    unlocked = true;
    ensureCtx();
    if (bgmEnabled) {
      crossfadeTo(currentTheme);
    }
  }
  window.addEventListener('pointerdown', unlockAndStart, { once: true });
  window.addEventListener('keydown', unlockAndStart, { once: true });

  // --- Crisp Forensic SFX ---
  function playTone(freq, duration, type = 'sine', gainVal = 0.09, slideTo = null) {
    if (sfxMuted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst(duration, hpFreq, gainVal = 0.07) {
    if (sfxMuted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const bufSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(hpFreq, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  return {
    setTheme(themeName) {
      if (!TRACKS[themeName]) return;
      currentTheme = themeName;
      if (unlocked && bgmEnabled) {
        crossfadeTo(themeName);
      }
    },
    getTrackInfo() {
      return TRACKS[currentTheme] || TRACKS.noir;
    },
    toggleBGM() {
      unlocked = true;
      bgmEnabled = !bgmEnabled;
      try { localStorage.setItem('noir_bgm_enabled', String(bgmEnabled)); } catch (e) {}
      crossfadeTo(currentTheme);
      return bgmEnabled;
    },
    isBGMEnabled() {
      return bgmEnabled;
    },
    toggleMute() {
      sfxMuted = !sfxMuted;
      return sfxMuted;
    },
    isMuted() {
      return sfxMuted;
    },
    click() {
      playTone(760, 0.055, 'triangle', 0.06, 980);
    },
    pipette() {
      playTone(520, 0.09, 'sine', 0.08, 1020);
    },
    wash() {
      playNoiseBurst(0.22, 1800, 0.06);
      playTone(340, 0.16, 'sine', 0.05, 190);
    },
    clueFound() {
      playTone(587.33, 0.12, 'triangle', 0.09);
      setTimeout(() => playTone(880, 0.16, 'triangle', 0.09), 85);
      setTimeout(() => playTone(1174.66, 0.28, 'sine', 0.08), 170);
    },
    uvSwitch() {
      playNoiseBurst(0.18, 3400, 0.045);
      playTone(260, 0.2, 'sawtooth', 0.035, 520);
    },
    error() {
      playTone(210, 0.16, 'sawtooth', 0.08, 145);
      setTimeout(() => playTone(155, 0.24, 'sawtooth', 0.08, 115), 130);
    },
    cutIn() {
      playNoiseBurst(0.32, 1200, 0.08);
      playTone(293.66, 0.36, 'sawtooth', 0.075);
      playTone(440, 0.36, 'triangle', 0.08);
      setTimeout(() => {
        playTone(587.33, 0.45, 'sawtooth', 0.085);
        playTone(880, 0.52, 'triangle', 0.08);
      }, 100);
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => playTone(n, 0.3, 'triangle', 0.09), idx * 105);
      });
    }
  };
})();
