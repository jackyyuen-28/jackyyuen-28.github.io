/* ==========================================================================
   Full Bilingual Engine (中英對照: 'both' | 'zh' | 'en')
   ========================================================================== */

const I18n = (() => {
  let mode = 'both';
  let onChangeCb = null;

  try {
    const saved = localStorage.getItem('noir_lang_mode');
    if (saved === 'both' || saved === 'zh' || saved === 'en') mode = saved;
  } catch (e) {}

  function applyBodyClass() {
    document.body.classList.remove('lang-both', 'lang-zh', 'lang-en');
    document.body.classList.add(`lang-${mode}`);
  }

  function setMode(newMode) {
    if (newMode !== 'both' && newMode !== 'zh' && newMode !== 'en') return;
    mode = newMode;
    try { localStorage.setItem('noir_lang_mode', mode); } catch (e) {}
    applyBodyClass();
    if (onChangeCb) onChangeCb(mode);
  }

  function getMode() {
    return mode;
  }

  function onChange(cb) {
    onChangeCb = cb;
  }

  // Inline bilingual text helper (buttons, labels, toasts)
  function t(zh, en) {
    if (!en) return zh;
    if (mode === 'zh') return zh;
    if (mode === 'en') return en;
    return `${zh} / ${en}`;
  }

  // Stacked bilingual HTML block helper (paragraphs, dialogues, questions)
  function block(zh, en, enClass = 'text-slate-400 text-[0.86em] mt-1 font-normal block leading-relaxed') {
    if (!en) return zh;
    if (mode === 'zh') return zh;
    if (mode === 'en') return en;
    return `<span>${zh}</span><span class="${enClass}">${en}</span>`;
  }

  document.addEventListener('DOMContentLoaded', applyBodyClass);

  return { setMode, getMode, onChange, t, block };
})();
