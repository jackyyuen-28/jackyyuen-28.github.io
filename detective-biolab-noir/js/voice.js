/* ==========================================================================
   Character-Tuned Anime Voice Acting Engine (Web Speech API, Bilingual ZH/EN)
   - White-haired prodigy detective Soma: calm, analytical male cadence
   - Biochemist Rin: bright, energetic female cadence
   - Syndicate operative Absinthe: deep, ominous villain cadence
   ========================================================================== */

const VoiceActor = (() => {
  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  let enabled = true;
  let voices = [];
  let lastSpoken = null;

  try {
    const saved = localStorage.getItem('noir_voice_enabled');
    if (saved === 'false') enabled = false;
  } catch (e) {}

  const PROFILES = {
    soma: { pitch: 0.92, rate: 1.06, preferFemale: false },
    rin: { pitch: 1.24, rate: 1.08, preferFemale: true },
    absinthe: { pitch: 0.72, rate: 0.90, preferFemale: false }
  };

  function loadVoices() {
    if (!synth) return;
    voices = synth.getVoices() || [];
  }
  if (synth) {
    loadVoices();
    synth.onvoiceschanged = loadVoices;
  }

  function pickVoice(langCode, preferFemale) {
    if (!voices.length) loadVoices();
    const prefix = langCode.toLowerCase().slice(0, 2);
    const matching = voices.filter(v => (v.lang || '').toLowerCase().startsWith(prefix));
    if (!matching.length) return null;

    // Prefer Traditional Chinese (zh-TW / zh-HK) when speaking Chinese
    const pool = prefix === 'zh'
      ? (matching.filter(v => /tw|hk/i.test(v.lang)) .length ? matching.filter(v => /tw|hk/i.test(v.lang)) : matching)
      : matching;

    const femaleHint = /female|hsiaochen|yating|meijia|zira|samantha|aria|jenny|huihui|xiaoxiao|ting/i;
    const maleHint = /male|yunjhe|yunxi|david|mark|daniel|guy|kangkang|zhiwei/i;
    const targetHint = preferFemale ? femaleHint : maleHint;
    return pool.find(v => targetHint.test(v.name)) || pool[0];
  }

  function stop() {
    if (synth) {
      try { synth.cancel(); } catch (e) {}
    }
  }

  function speak(speakerId, textZh, textEn) {
    lastSpoken = { speakerId, textZh, textEn };
    if (!enabled || !synth) return;
    stop();

    const mode = typeof I18n !== 'undefined' ? I18n.getMode() : 'zh';
    const useEn = mode === 'en' && textEn;
    const rawText = useEn ? textEn : (textZh || textEn || '');
    if (!rawText) return;

    // Clean parenthetical stage directions or symbols for natural speech
    const cleanText = rawText.replace(/[「」『』]/g, '').replace(/\s+/g, ' ').trim();
    const profile = PROFILES[speakerId] || PROFILES.soma;
    const lang = useEn ? 'en-US' : 'zh-TW';

    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = lang;
    utter.pitch = profile.pitch;
    utter.rate = profile.rate;
    utter.volume = 0.92;

    const chosen = pickVoice(lang, profile.preferFemale);
    if (chosen) utter.voice = chosen;

    try {
      synth.speak(utter);
    } catch (e) {}
  }

  function replay() {
    if (lastSpoken) {
      speak(lastSpoken.speakerId, lastSpoken.textZh, lastSpoken.textEn);
    }
  }

  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem('noir_voice_enabled', String(enabled)); } catch (e) {}
    if (!enabled) stop();
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  return { speak, replay, stop, toggle, isEnabled };
})();
