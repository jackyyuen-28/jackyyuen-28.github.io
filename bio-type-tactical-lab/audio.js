// Bio-Type: Tactical Lab — Web Audio Manga SFX Synthesizer
(function () {
  const STORAGE_KEY = 'biotype_sfx_muted';
  let ctx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(STORAGE_KEY) === 'true';
  } catch (_) {
    muted = false;
  }

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, endFreq, duration, type = 'triangle', gainVal = 0.14, delay = 0) {
    if (muted) return;
    const ac = getCtx();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration = 0.12, gainVal = 0.12, filterFreq = 1200, delay = 0) {
    if (muted) return;
    const ac = getCtx();
    if (!ac) return;
    const sampleRate = ac.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ac.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, ac.currentTime + delay);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(gainVal, ac.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + delay + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(ac.currentTime + delay);
  }

  const EFFECTS = {
    click() {
      tone(540, 720, 0.06, 'triangle', 0.09);
    },
    cardDraw() {
      noiseBurst(0.09, 0.08, 2200);
      tone(420, 680, 0.08, 'sine', 0.07, 0.02);
    },
    equip() {
      tone(280, 560, 0.08, 'square', 0.08);
      tone(740, 920, 0.09, 'triangle', 0.1, 0.06);
    },
    plasmidComplete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, f * 1.01, 0.22, 'triangle', 0.12, idx * 0.07);
      });
    },
    gradeS() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, idx) => {
        tone(f, f * 1.015, idx === 5 ? 0.42 : 0.2, 'triangle', 0.13, idx * 0.065);
      });
      noiseBurst(0.12, 0.06, 3200, 0.28);
    },
    flurry() {
      [0, 0.07, 0.14].forEach((d, i) => {
        noiseBurst(0.08, 0.13, 1400 + i * 350, d);
        tone(340 + i * 90, 120, 0.09, 'sawtooth', 0.12, d);
      });
    },
    pierce() {
      noiseBurst(0.12, 0.16, 2600);
      tone(1280, 320, 0.16, 'sawtooth', 0.14);
      tone(1760, 2200, 0.12, 'triangle', 0.1, 0.05);
    },
    attack() {
      noiseBurst(0.14, 0.16, 900);
      tone(220, 65, 0.18, 'sawtooth', 0.16);
    },
    superEffective() {
      noiseBurst(0.18, 0.2, 1600);
      tone(880, 220, 0.14, 'sawtooth', 0.14);
      tone(190, 48, 0.28, 'square', 0.18, 0.08);
      tone(1046, 1318, 0.2, 'triangle', 0.1, 0.12);
    },
    heal() {
      [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
        tone(f, f, 0.2, 'sine', 0.09, idx * 0.06);
      });
    },
    debuff() {
      tone(340, 140, 0.22, 'sawtooth', 0.11);
      tone(250, 110, 0.24, 'triangle', 0.1, 0.08);
    },
    mbtiSkill() {
      tone(330, 990, 0.22, 'sawtooth', 0.11);
      tone(660, 1320, 0.25, 'triangle', 0.12, 0.08);
      noiseBurst(0.16, 0.1, 2400, 0.06);
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        tone(f, f, i === notes.length - 1 ? 0.45 : 0.16, 'triangle', 0.14, i * 0.1);
      });
    },
    defeat() {
      const notes = [392, 349.23, 311.13, 246.94];
      notes.forEach((f, i) => {
        tone(f, f * 0.96, 0.28, 'sawtooth', 0.1, i * 0.14);
      });
    }
  };

  window.SFX = {
    play(name) {
      if (muted || !EFFECTS[name]) return;
      try {
        EFFECTS[name]();
      } catch (_) {}
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      try {
        localStorage.setItem(STORAGE_KEY, String(muted));
      } catch (_) {}
      if (!muted) this.play('click');
      return muted;
    }
  };

  // Royalty-free Classical Background Music Controller
  const BGM_STORAGE_KEY = 'biotype_bgm_track';
  const BGM_TRACKS = [
    {
      id: 'mute',
      src: '',
      zh: '🔇 靜音 (無背景音樂)',
      en: '🔇 Mute BGM'
    },
    {
      id: 'dvorak_new_world',
      src: '../king-of-scientists/assets/bgm/dvorak_new_world_4.ogg',
      zh: '🎼 德弗札克《新世界》第四樂章',
      en: '🎼 Dvořák: New World IV'
    },
    {
      id: 'bach_brandenburg_3',
      src: '../king-of-scientists/assets/bgm/bach_brandenburg_3.ogg',
      zh: '🎻 巴赫《布蘭登堡協奏曲》No.3',
      en: '🎻 Bach: Brandenburg No.3'
    },
    {
      id: 'smetana_vltava',
      src: '../king-of-scientists/assets/bgm/smetana_vltava.ogg',
      zh: '🌊 史麥塔納《莫爾道河》',
      en: '🌊 Smetana: Vltava (Moldau)'
    },
    {
      id: 'bach_toccata_fugue',
      src: '../king-of-scientists/assets/bgm/bach_toccata_fugue.ogg',
      zh: '🎹 巴赫《D小調觸技曲與賦格》',
      en: '🎹 Bach: Toccata & Fugue'
    }
  ];

  let currentTrackId = 'dvorak_new_world';
  try {
    const saved = localStorage.getItem(BGM_STORAGE_KEY);
    if (saved && BGM_TRACKS.some((t) => t.id === saved)) {
      currentTrackId = saved;
    }
  } catch (_) {}

  let bgmAudio = null;

  function ensureBgmElement() {
    if (!bgmAudio) {
      bgmAudio = new Audio();
      bgmAudio.loop = true;
      bgmAudio.volume = 0.28;
      bgmAudio.preload = 'none';
    }
    return bgmAudio;
  }

  function playTrack(trackId) {
    const track = BGM_TRACKS.find((t) => t.id === trackId) || BGM_TRACKS[0];
    if (track.id === 'mute' || !track.src) {
      if (bgmAudio) {
        bgmAudio.pause();
        bgmAudio.removeAttribute('src');
        bgmAudio.load();
      }
      return;
    }
    const el = ensureBgmElement();
    if (el.getAttribute('data-track') !== track.id) {
      el.setAttribute('data-track', track.id);
      el.src = track.src;
    }
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  }

  window.BGM = {
    getTracks() {
      return BGM_TRACKS;
    },
    getCurrentId() {
      return currentTrackId;
    },
    select(trackId) {
      const valid = BGM_TRACKS.find((t) => t.id === trackId);
      currentTrackId = valid ? valid.id : 'mute';
      try {
        localStorage.setItem(BGM_STORAGE_KEY, currentTrackId);
      } catch (_) {}
      playTrack(currentTrackId);
      return currentTrackId;
    },
    ensureStarted() {
      if (currentTrackId !== 'mute') {
        playTrack(currentTrackId);
      }
    }
  };
})();
