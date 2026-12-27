/* ==========================================================================
   Anime & Open-License Crime Scene Backdrops + UV/Luminol Forensic Overlays
   ========================================================================== */

const AnimeArtwork = {
  SCENE_META: {
    banquet: { img: 'assets/scene_banquet.jpg', credit: '' },
    biolab: { img: 'assets/scene_biolab.jpg', credit: '' },
    observatory: { img: 'assets/scene_observatory.jpg', credit: '' },
    harbor: { img: 'assets/scene_harbor.jpg', credit: 'Wikimedia Commons · CC BY-SA 4.0' },
    study: { img: 'assets/scene_study.jpg', credit: 'Wikimedia Commons · CC0' },
    train: { img: 'assets/scene_train.jpg', credit: 'Wikimedia Commons · CC BY-SA 3.0' },
    controlroom: { img: 'assets/scene_controlroom.jpg', credit: 'Public Domain' },
    cleanroom: { img: 'assets/scene_cleanroom.jpg', credit: '' },
    greenhouse: { img: 'assets/scene_greenhouse.jpg', credit: '' },
    summit: { img: 'assets/scene_summit.jpg', credit: '' }
  },

  renderForensicOverlay(sceneKey, mode) {
    const isUV = mode === 'uv';
    const isLum = mode === 'luminol';
    if (!isUV && !isLum) return '';

    let shapes = '';
    if (sceneKey === 'banquet' && isUV) {
      shapes = `
        <g class="animate-luminol">
          <circle cx="715" cy="382" r="42" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="6 4"/>
          <text x="715" y="330" text-anchor="middle" fill="#7dd3fc" font-size="13" font-weight="bold">${I18n.t('UV 365nm：糖霜螢光殘留！', 'UV 365nm: Glaze Fluorescence!')}</text>
          <rect x="780" y="458" width="110" height="52" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="835" y="450" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="bold">SWEET-X #01</text>
        </g>
      `;
    } else if (sceneKey === 'biolab') {
      if (isLum) {
        shapes = `
          <g class="animate-luminol">
            <ellipse cx="498" cy="445" rx="95" ry="36" fill="rgba(14,165,233,0.45)" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="430" cy="415" r="8" fill="#38bdf8"/>
            <circle cx="565" cy="462" r="9" fill="#7dd3fc"/>
            <text x="498" y="450" text-anchor="middle" fill="#e0f2fe" font-size="14" font-weight="900">${I18n.t('Fe²⁺ 催化藍光：隱形血跡！', 'Fe²⁺ Blue Glow: Hidden Blood!')}</text>
            <circle cx="748" cy="292" r="14" fill="rgba(56,189,248,0.5)" stroke="#7dd3fc" stroke-width="2"/>
            <text x="748" y="270" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="bold">${I18n.t('殘留微量血跡', 'Trace Blood Sample')}</text>
          </g>
        `;
      } else if (isUV) {
        shapes = `<text x="480" y="505" text-anchor="middle" fill="#c084fc" font-size="13" font-weight="bold">${I18n.t('UV 提示：漂白血跡需切換「魯米諾噴霧」顯影！', 'UV Hint: Switch to Luminol Spray for bleached blood!')}</text>`;
      }
    } else if (sceneKey === 'observatory' && isUV) {
      shapes = `
        <g class="animate-luminol">
          <circle cx="240" cy="470" r="32" fill="rgba(16,185,129,0.22)" stroke="#34d399" stroke-width="2.5" stroke-dasharray="4 3"/>
          <circle cx="765" cy="455" r="30" fill="rgba(16,185,129,0.22)" stroke="#34d399" stroke-width="2.5" stroke-dasharray="4 3"/>
          <text x="765" y="416" text-anchor="middle" fill="#6ee7b7" font-size="12" font-weight="bold">${I18n.t('UV：黑鴉袖扣螢光毒粉！', 'UV: Fluorescent Toxin Powder!')}</text>
        </g>
      `;
    } else if (sceneKey === 'harbor') {
      if (isLum) {
        shapes = `
          <g class="animate-luminol">
            <circle cx="538" cy="312" r="28" fill="rgba(56,189,248,0.45)" stroke="#7dd3fc" stroke-width="2"/>
            <circle cx="740" cy="442" r="26" fill="rgba(56,189,248,0.45)" stroke="#7dd3fc" stroke-width="2"/>
            <text x="740" y="408" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="bold">${I18n.t('魯米諾藍光：沾血繃帶！', 'Luminol: Bloodied Bandage!')}</text>
          </g>
        `;
      } else if (isUV) {
        shapes = `
          <g class="animate-luminol">
            <rect x="130" y="382" width="90" height="86" rx="8" fill="rgba(168,85,247,0.22)" stroke="#c084fc" stroke-width="2"/>
            <text x="175" y="370" text-anchor="middle" fill="#e9d5ff" font-size="12" font-weight="bold">NOIR-BLD</text>
          </g>
        `;
      }
    } else if (sceneKey === 'study' && isUV) {
      shapes = `
        <g class="animate-luminol">
          <circle cx="748" cy="382" r="36" fill="rgba(163,230,53,0.2)" stroke="#a3e635" stroke-width="2.5" stroke-dasharray="5 3"/>
          <text x="748" y="338" text-anchor="middle" fill="#bef264" font-size="12" font-weight="bold">${I18n.t('UV：實驗室 HCl 標準批號！', 'UV: Lab HCl Lot Label!')}</text>
        </g>
      `;
    } else if (sceneKey === 'train' && isUV) {
      shapes = `
        <g class="animate-luminol">
          <ellipse cx="480" cy="65" rx="90" ry="28" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5 3"/>
          <text x="480" y="112" text-anchor="middle" fill="#7dd3fc" font-size="13" font-weight="bold">${I18n.t('UV：出風口揮發性油霧殘留！', 'UV: Volatile Aerosol Film!')}</text>
        </g>
      `;
    } else if (sceneKey === 'controlroom' && isUV) {
      shapes = `
        <g class="animate-luminol">
          <rect x="596" y="388" width="112" height="72" rx="6" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>
          <text x="652" y="376" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="bold">Km' = Km(1+[I]/Ki)</text>
        </g>
      `;
    } else if (sceneKey === 'cleanroom' && isUV) {
      shapes = `
        <g class="animate-luminol">
          <circle cx="725" cy="435" r="34" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="5 3"/>
          <text x="725" y="392" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="bold">${I18n.t('UV：門禁卡殘留蛋白印記 (42 kDa)！', 'UV: Badge Protein Trace (42 kDa)!')}</text>
        </g>
      `;
    } else if (sceneKey === 'greenhouse' && isUV) {
      shapes = `
        <g class="animate-luminol">
          <circle cx="520" cy="445" r="40" fill="rgba(34,197,94,0.24)" stroke="#4ade80" stroke-width="2.5" stroke-dasharray="5 3"/>
          <text x="520" y="396" text-anchor="middle" fill="#86efac" font-size="12" font-weight="bold">${I18n.t('UV：GFP 螢光工程菌外洩！', 'UV: GFP Engineered Bacteria Spill!')}</text>
        </g>
      `;
    } else if (sceneKey === 'summit' && isUV) {
      shapes = `
        <g class="animate-luminol">
          <circle cx="745" cy="360" r="34" fill="rgba(244,63,94,0.24)" stroke="#fb7185" stroke-width="2.5" stroke-dasharray="4 3"/>
          <text x="745" y="316" text-anchor="middle" fill="#fda4af" font-size="12" font-weight="bold">${I18n.t('UV：黑鴉羽毛暗記 [α] = −42°', 'UV: Raven Feather Code [α] = −42°')}</text>
        </g>
      `;
    }

    return `
      <svg viewBox="0 0 960 540" class="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        ${shapes}
      </svg>
    `;
  },

  renderSceneBackdrop(sceneKey, mode = 'normal') {
    const meta = this.SCENE_META[sceneKey] || this.SCENE_META.banquet;
    return `
      <div class="relative w-full h-full">
        <img src="${meta.img}" alt="${sceneKey}" class="anime-scene-img" />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/35 pointer-events-none"></div>
        ${this.renderForensicOverlay(sceneKey, mode)}
        ${meta.credit ? `
          <div class="absolute bottom-2 right-3 px-2 py-0.5 rounded bg-slate-950/75 text-[10px] text-slate-300/85 font-mono-sci pointer-events-none">
            ${meta.credit}
          </div>
        ` : ''}
      </div>
    `;
  }
};
