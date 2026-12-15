/* ==========================================================================
   Japanese Anime Mystery BGM Synthesizer & Forensic SFX Engine (Web Audio API)
   3 Dynamic Themes:
     - 'noir'      : Detective Conan-style Smooth Jazz-Noir (Hub & Crime Scene)
     - 'lab'       : Sleek Anime Science Lab Pulse (Biochemical Forensics)
     - 'deduction' : High-Tempo Anime Truth Showdown (Deduction Phase)
   ========================================================================== */

const SoundFX = (() => {
  let ctx = null;
  let sfxMuted = false;
  let bgmEnabled = true;
  let currentTheme = 'noir';
  let schedulerTimer = null;
  let stepIndex = 0;
  let bgmMasterGain = null;

  function ensureCtx() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
      bgmMasterGain = ctx.createGain();
      bgmMasterGain.gain.value = 0.22;
      bgmMasterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // Unlock audio on first user interaction
  function unlockAndStart() {
    const c = ensureCtx();
    if (c && bgmEnabled && !schedulerTimer) {
      startLoop();
    }
  }
  window.addEventListener('pointerdown', unlockAndStart, { once: true });
  window.addEventListener('keydown', unlockAndStart, { once: true });

  // Helper: MIDI note to frequency
  function mtof(note) {
    return 440 * Math.pow(2, (note - 69) / 12);
  }

  // --- BGM Instrument Voices ---
  function playEPianoChord(notes, time, dur, vol = 0.14) {
    if (!ctx || !bgmMasterGain) return;
    notes.forEach(n => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(mtof(n), time);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(vol / notes.length, time + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);
      osc.connect(gain);
      gain.connect(bgmMasterGain);
      osc.start(time);
      osc.stop(time + dur + 0.03);
    });
  }

  function playBass(note, time, dur, vol = 0.26, type = 'triangle') {
    if (!ctx || !bgmMasterGain) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(mtof(note), time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bgmMasterGain);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  function playLead(note, time, dur, vol = 0.14, type = 'sawtooth', cutoff = 1600) {
    if (!ctx || !bgmMasterGain) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(mtof(note), time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, time);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 0.45, time + dur);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bgmMasterGain);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  function playHat(time, vol = 0.055, dur = 0.045) {
    if (!ctx || !bgmMasterGain) return;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6500, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.0005, time + dur);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(bgmMasterGain);
    src.start(time);
  }

  function playKick(time, vol = 0.25) {
    if (!ctx || !bgmMasterGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    osc.connect(gain);
    gain.connect(bgmMasterGain);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  // --- 16-step Pattern Sequencers for 3 Anime Themes ---
  const THEMES = {
    // Theme 1: Conan-style Smooth Detective Jazz-Noir (Dm9 - G13 - Bbmaj7 - A7alt)
    noir: {
      stepMs: 225,
      tick(step, now) {
        const bar = Math.floor(step / 8) % 4;
        const beat = step % 8;
        const chords = [
          [62, 65, 69, 72, 76], // Dm9
          [55, 59, 65, 69, 74], // G13
          [58, 62, 65, 69, 72], // Bbmaj7
          [57, 61, 67, 70, 76]  // A7b9
        ];
        const walkBass = [
          [38, 41, 45, 43],
          [43, 47, 50, 48],
          [46, 50, 53, 48],
          [45, 49, 52, 43]
        ];
        const melody = [
          74, 0, 77, 76, 72, 0, 69, 0,
          71, 0, 74, 72, 69, 0, 67, 0,
          70, 0, 74, 72, 69, 0, 65, 0,
          69, 70, 73, 0, 76, 0, 73, 0
        ];
        if (beat === 0 || beat === 5) playEPianoChord(chords[bar], now, 0.72, 0.15);
        if (beat % 2 === 0) playBass(walkBass[bar][beat / 2], now, 0.42, 0.25);
        if (beat % 2 === 1) playHat(now, 0.04, 0.04);
        if (beat === 0) playKick(now, 0.18);
        const mNote = melody[step % 32];
        if (mNote) playLead(mNote, now, 0.36, 0.11, 'triangle', 2200);
      }
    },

    // Theme 2: Sleek Anime Science Lab Pulse (Em9 - Cmaj7 - Am9 - B7)
    lab: {
      stepMs: 185,
      tick(step, now) {
        const bar = Math.floor(step / 8) % 4;
        const beat = step % 8;
        const arps = [
          [64, 67, 71, 74, 76, 74, 71, 67],
          [60, 64, 67, 71, 72, 71, 67, 64],
          [57, 60, 64, 67, 69, 67, 64, 60],
          [59, 63, 66, 69, 71, 69, 66, 63]
        ];
        const bassRoots = [40, 36, 33, 35];
        playLead(arps[bar][beat], now, 0.22, 0.085, 'sine', 2800);
        if (beat === 0 || beat === 4) playBass(bassRoots[bar], now, 0.65, 0.22, 'sine');
        if (beat === 2 || beat === 6) playHat(now, 0.032, 0.03);
      }
    },

    // Theme 3: High-Tempo Anime Truth Showdown! (D minor Detective Climax)
    deduction: {
      stepMs: 145,
      tick(step, now) {
        const bar = Math.floor(step / 8) % 4;
        const beat = step % 8;
        const bassLine = [
          [38, 38, 45, 38, 41, 38, 43, 41],
          [34, 34, 41, 34, 38, 34, 41, 38],
          [36, 36, 43, 36, 40, 36, 43, 40],
          [33, 33, 40, 33, 37, 40, 45, 43]
        ];
        const leadLine = [
          74, 0, 74, 77, 79, 0, 77, 76,
          74, 0, 70, 74, 77, 0, 74, 0,
          72, 0, 72, 76, 79, 0, 76, 74,
          73, 0, 76, 79, 81, 0, 79, 76
        ];
        playBass(bassLine[bar][beat], now, 0.16, 0.24, 'sawtooth');
        if (beat % 2 === 0) playKick(now, 0.26);
        if (beat % 2 === 1) playHat(now, 0.06, 0.04);
        const lNote = leadLine[step % 32];
        if (lNote) playLead(lNote, now, 0.24, 0.13, 'sawtooth', 2400);
      }
    }
  };

  function startLoop() {
    stopLoop();
    if (!bgmEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const theme = THEMES[currentTheme] || THEMES.noir;
    schedulerTimer = setInterval(() => {
      if (!bgmEnabled || !ctx || ctx.state !== 'running') return;
      theme.tick(stepIndex, ctx.currentTime + 0.02);
      stepIndex++;
    }, theme.stepMs);
  }

  function stopLoop() {
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
  }

  // --- SFX Voice ---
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
    const buffer = ctx.createBuffer(1, bufSize, c.sampleRate);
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
      if (!THEMES[themeName]) return;
      if (currentTheme === themeName && schedulerTimer) return;
      currentTheme = themeName;
      stepIndex = 0;
      if (bgmEnabled && ctx && ctx.state === 'running') {
        startLoop();
      }
    },
    toggleBGM() {
      bgmEnabled = !bgmEnabled;
      if (bgmEnabled) {
        ensureCtx();
        startLoop();
      } else {
        stopLoop();
      }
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
      // Dramatic anime brass + whoosh sting ("真相永遠只有一個!")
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
