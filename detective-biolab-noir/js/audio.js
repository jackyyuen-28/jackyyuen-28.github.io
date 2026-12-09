/* ==========================================================================
   Web Audio API Synthesized Sound Engine (No External Audio Dependencies)
   ========================================================================== */
const SoundFX = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.08, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    click() {
      playTone(720, 0.06, 'triangle', 0.05, 920);
    },
    pipette() {
      playTone(540, 0.09, 'sine', 0.07, 980);
    },
    wash() {
      playTone(320, 0.18, 'sine', 0.05, 190);
      setTimeout(() => playTone(440, 0.14, 'sine', 0.04, 260), 70);
    },
    clueFound() {
      playTone(587.33, 0.12, 'triangle', 0.08);
      setTimeout(() => playTone(880, 0.18, 'triangle', 0.08), 90);
      setTimeout(() => playTone(1174.66, 0.25, 'sine', 0.07), 180);
    },
    uvSwitch() {
      playTone(220, 0.22, 'sawtooth', 0.03, 440);
    },
    error() {
      playTone(210, 0.16, 'sawtooth', 0.07, 150);
      setTimeout(() => playTone(160, 0.22, 'sawtooth', 0.07, 120), 130);
    },
    cutIn() {
      // Dramatic anime "真相只有一個!" chord sting
      playTone(293.66, 0.35, 'sawtooth', 0.06);
      playTone(440, 0.35, 'triangle', 0.07);
      setTimeout(() => {
        playTone(587.33, 0.45, 'triangle', 0.09);
        playTone(880, 0.5, 'sine', 0.07);
      }, 110);
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => playTone(n, 0.28, 'triangle', 0.08), idx * 110);
      });
    }
  };
})();
