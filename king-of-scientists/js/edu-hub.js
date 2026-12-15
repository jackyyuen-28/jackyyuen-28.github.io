(function (global) {
  "use strict";

  class BioEduHub {
    constructor() {
      this.activeTab = "dossier";
      this.filterDisc = "all";
      this.selectedFighterId = null;

      this.quizIndex = 0;
      this.quizScore = 0;
      this.quizAnswered = false;
      this.quizSelected = -1;
      this.quizFinished = false;
      this.quizItems = [];
      this.bestScore = Number(localStorage.getItem("kos_quiz_best") || 0);
    }

    init(onModalToggle) {
      this.onModalToggle = onModalToggle;
      this.backdrop = document.getElementById("modal-backdrop");
      this.modalCodex = document.getElementById("modal-codex");
      this.modalMovelist = document.getElementById("modal-movelist");
      this.modalControls = document.getElementById("modal-controls");
      this.codexBody = document.getElementById("codex-body");
      this.movelistBody = document.getElementById("movelist-body");

      const first = global.BioRegistry.fighters[0];
      if (first) this.selectedFighterId = first.id;

      document.querySelectorAll("[data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", () => this.closeAll());
      });

      this.backdrop.addEventListener("click", (e) => {
        if (e.target === this.backdrop) this.closeAll();
      });

      document.querySelectorAll(".codex-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          global.BioAudio.play("ui");
          this.activeTab = tab.dataset.tab;
          document.querySelectorAll(".codex-tab").forEach((t) => {
            t.classList.toggle("active", t === tab);
          });
          this.renderCodex();
        });
      });

      global.BioI18n.onChange(() => {
        if (!this.modalCodex.classList.contains("hidden")) {
          this.renderCodex();
        }
        if (!this.modalMovelist.classList.contains("hidden")) {
          this.openMoveList(this._lastF1, this._lastF2);
        }
      });
    }

    isOpen() {
      return !this.backdrop.classList.contains("hidden");
    }

    closeAll() {
      this.backdrop.classList.add("hidden");
      this.modalCodex.classList.add("hidden");
      this.modalMovelist.classList.add("hidden");
      this.modalControls.classList.add("hidden");
      if (this.onModalToggle) this.onModalToggle(false);
    }

    openCodex(fighterId = null, tab = "dossier") {
      if (fighterId) this.selectedFighterId = fighterId;
      this.activeTab = tab;
      document.querySelectorAll(".codex-tab").forEach((t) => {
        t.classList.toggle("active", t.dataset.tab === tab);
      });
      this.closeAll();
      this.backdrop.classList.remove("hidden");
      this.modalCodex.classList.remove("hidden");
      if (this.onModalToggle) this.onModalToggle(true);
      this.renderCodex();
    }

    openControls() {
      this.closeAll();
      this.backdrop.classList.remove("hidden");
      this.modalControls.classList.remove("hidden");
      if (this.onModalToggle) this.onModalToggle(true);
    }

    openMoveList(p1Fighter, p2Fighter) {
      this._lastF1 = p1Fighter;
      this._lastF2 = p2Fighter;
      const i18n = global.BioI18n;
      this.closeAll();
      this.backdrop.classList.remove("hidden");
      this.modalMovelist.classList.remove("hidden");
      if (this.onModalToggle) this.onModalToggle(true);

      const list = [p1Fighter, p2Fighter].filter(Boolean);
      const unique = [];
      const seen = new Set();
      for (const f of list) {
        if (!seen.has(f.id)) {
          seen.add(f.id);
          unique.push(f);
        }
      }
      if (unique.length === 0 && global.BioRegistry.fighters[0]) {
        unique.push(global.BioRegistry.fighters[0]);
      }

      this.movelistBody.innerHTML = unique
        .map((f) => {
          const disc = global.BioRegistry.getDiscipline(f.discipline);
          const fName = i18n.pick(f.name, f.enName);
          const discName = i18n.pick(disc.name, disc.enName);
          const discov = i18n.pick(f.discovery, f.enDiscovery);
          return `
            <div class="dossier-detail" style="margin-bottom: 14px;">
              <div class="dossier-hero">
                <div>
                  <h3>${fName} <small style="color:var(--text-muted);font-size:13px;">(${f.year})</small></h3>
                  <p class="sub">${disc.icon} ${discov}</p>
                </div>
                <span class="disc-tag" style="color:${disc.color}">${discName}</span>
              </div>
              <div class="move-grid">
                ${this.renderMoveCard(i18n.t("lightLabel"), f.moves.light)}
                ${this.renderMoveCard(i18n.t("heavyLabel"), f.moves.heavy)}
                ${this.renderMoveCard(i18n.t("sp1Label"), f.moves.special)}
                ${f.moves.special2 ? this.renderMoveCard(i18n.t("sp2Label"), f.moves.special2) : ""}
                ${this.renderMoveCard(i18n.t("superLabel"), f.moves.super)}
              </div>
            </div>
          `;
        })
        .join("");
    }

    renderMoveCard(keyLabel, move) {
      const i18n = global.BioI18n;
      const mName = i18n.pick(move.name, move.enName);
      const mech = i18n.pick(move.mechanism, move.enMechanism);
      return `
        <div class="move-card">
          <div class="move-key">${keyLabel} · DMG ${move.damage}</div>
          <strong>${mName}</strong>
          <p>${mech}</p>
        </div>
      `;
    }

    renderCodex() {
      if (this.activeTab === "dossier") {
        this.renderDossier();
      } else if (this.activeTab === "quiz") {
        this.renderQuiz();
      } else {
        this.renderTimeline();
      }
    }

    renderDossier() {
      const reg = global.BioRegistry;
      const i18n = global.BioI18n;
      const fighters = reg.fighters.filter(
        (f) => this.filterDisc === "all" || f.discipline === this.filterDisc
      );
      if (!fighters.some((f) => f.id === this.selectedFighterId) && fighters[0]) {
        this.selectedFighterId = fighters[0].id;
      }
      const active = reg.getFighter(this.selectedFighterId);
      const disc = reg.getDiscipline(active.discipline);
      const edu = i18n.lang === "en" && active.eduEn ? active.eduEn : active.edu;

      const filterHtml = [
        { id: "all", label: `${i18n.t("allDisciplines")} (${reg.fighters.length})` },
        ...Object.values(reg.disciplines).map((d) => ({
          id: d.id,
          label: `${d.icon} ${i18n.pick(d.name, d.enName)}`
        }))
      ]
        .map(
          (item) => `
          <button class="filter-pill ${this.filterDisc === item.id ? "active" : ""}" data-disc="${item.id}" type="button">
            ${item.label}
          </button>`
        )
        .join("");

      const listHtml = fighters
        .map((f) => {
          const d = reg.getDiscipline(f.discipline);
          return `
            <button class="dossier-item ${f.id === active.id ? "active" : ""}" data-fid="${f.id}" type="button">
              <div class="dossier-badge" style="background:${d.color}18;color:${d.color}">${d.icon}</div>
              <div class="dossier-item-meta">
                <strong>${i18n.pick(f.name, f.enName)} · ${f.year}</strong>
                <span>${i18n.pick(f.discovery, f.enDiscovery)}</span>
              </div>
            </button>
          `;
        })
        .join("");

      this.codexBody.innerHTML = `
        <div class="codex-filters">${filterHtml}</div>
        <div class="dossier-layout">
          <div class="dossier-list">${listHtml}</div>
          <div class="dossier-detail">
            <div class="dossier-hero">
              <div>
                <h3>${i18n.pick(active.name, active.enName)} <small style="color:var(--text-muted);font-size:14px;">${i18n.pick(active.enName, active.name)}</small></h3>
                <p class="sub">${i18n.pick(active.title, active.enTitle)} · ${i18n.pick(active.discovery, active.enDiscovery)} (${active.year})</p>
              </div>
              <span class="disc-tag" style="color:${disc.color}">${disc.icon} ${i18n.t("discShort_" + disc.id)}</span>
            </div>

            <div class="edu-section">
              <h4>${i18n.t("coreBreakthrough")}</h4>
              <p>${edu.summary}</p>
            </div>

            <div class="edu-section">
              <h4>${i18n.t("howItWorks")}</h4>
              <ol class="steps-list">
                ${edu.howItWorks.map((s) => `<li>${s}</li>`).join("")}
              </ol>
            </div>

            ${
              edu.clinicalApp
                ? `
                  <div class="edu-section clinical-box">
                    <h4>${i18n.t("clinicalApp")}</h4>
                    <p>${edu.clinicalApp}</p>
                  </div>
                `
                : ""
            }

            <div class="edu-section">
              <h4>${i18n.t("impact")}</h4>
              <p>${edu.impact}</p>
            </div>

            <div class="edu-section">
              <h4>${i18n.t("keyTerms")}</h4>
              <div class="terms-grid">
                ${edu.keyTerms
                  .map(
                    (t) => `
                    <div class="term-card">
                      <strong>${t.term}</strong>
                      <span>${t.def}</span>
                    </div>`
                  )
                  .join("")}
              </div>
            </div>

            <div class="edu-section">
              <h4>${i18n.t("moveScience")}</h4>
              <div class="move-grid">
                ${this.renderMoveCard(i18n.t("lightLabel"), active.moves.light)}
                ${this.renderMoveCard(i18n.t("heavyLabel"), active.moves.heavy)}
                ${this.renderMoveCard(i18n.t("sp1Label"), active.moves.special)}
                ${active.moves.special2 ? this.renderMoveCard(i18n.t("sp2Label"), active.moves.special2) : ""}
                ${this.renderMoveCard(i18n.t("superLabel"), active.moves.super)}
              </div>
            </div>
          </div>
        </div>
      `;

      this.codexBody.querySelectorAll("[data-disc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          global.BioAudio.play("ui");
          this.filterDisc = btn.dataset.disc;
          this.renderDossier();
        });
      });

      this.codexBody.querySelectorAll("[data-fid]").forEach((btn) => {
        btn.addEventListener("click", () => {
          global.BioAudio.play("ui");
          this.selectedFighterId = btn.dataset.fid;
          this.renderDossier();
        });
      });
    }

    startQuiz() {
      const bank = [...global.BioRegistry.quizzes];
      for (let i = bank.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bank[i], bank[j]] = [bank[j], bank[i]];
      }
      this.quizItems = bank.slice(0, Math.min(8, bank.length));
      this.quizIndex = 0;
      this.quizScore = 0;
      this.quizAnswered = false;
      this.quizSelected = -1;
      this.quizFinished = false;
    }

    renderQuiz() {
      const i18n = global.BioI18n;
      if (this.quizItems.length === 0) {
        this.startQuiz();
      }

      if (this.quizFinished) {
        if (this.quizScore > this.bestScore) {
          this.bestScore = this.quizScore;
          localStorage.setItem("kos_quiz_best", String(this.bestScore));
        }
        this.codexBody.innerHTML = `
          <div class="quiz-card" style="text-align:center;">
            <p style="color:var(--teal);font-family:var(--font-mono);margin:0;">${i18n.pick("測驗評估完成", "EVALUATION COMPLETE")}</p>
            <h3 style="font-size:28px;margin:10px 0;">${i18n.t("quizDoneTitle")} ${this.quizScore} / ${this.quizItems.length}</h3>
            <p style="color:var(--text-muted);">${i18n.t("quizBestLine")}：${this.bestScore} / ${this.quizItems.length}</p>
            <div class="quiz-actions" style="justify-content:center;margin-top:18px;">
              <button id="btn-quiz-restart" class="tb-btn tb-highlight" type="button">${i18n.t("quizRetry")}</button>
            </div>
          </div>
        `;
        document.getElementById("btn-quiz-restart").addEventListener("click", () => {
          global.BioAudio.play("confirm");
          this.startQuiz();
          this.renderQuiz();
        });
        return;
      }

      const item = this.quizItems[this.quizIndex];
      const disc = global.BioRegistry.getDiscipline(item.discipline);
      const fighter = global.BioRegistry.getFighter(item.fighterId);
      const question = i18n.pick(item.question, item.enQuestion);
      const options = i18n.lang === "en" && item.enOptions ? item.enOptions : item.options;
      const explain = i18n.pick(item.explanation, item.enExplanation);

      this.codexBody.innerHTML = `
        <div class="quiz-card">
          <div class="quiz-top">
            <span>${i18n.t("quizQuestionPrefix")} ${this.quizIndex + 1} / ${this.quizItems.length} · <strong style="color:${disc.color}">${disc.icon} ${i18n.pick(disc.name, disc.enName)}</strong> (${fighter ? i18n.pick(fighter.name, fighter.enName) : ""})</span>
            <span>${i18n.t("quizScore")}: <strong>${this.quizScore}</strong> · ${i18n.t("quizBest")}: ${this.bestScore}</span>
          </div>
          <div class="quiz-question">${question}</div>
          <div class="quiz-options">
            ${options
              .map((opt, idx) => {
                let cls = "quiz-opt";
                if (this.quizAnswered) {
                  if (idx === item.answerIndex) cls += " correct";
                  else if (idx === this.quizSelected) cls += " wrong";
                }
                return `<button class="${cls}" data-qopt="${idx}" ${this.quizAnswered ? "disabled" : ""} type="button">${String.fromCharCode(65 + idx)}. ${opt}</button>`;
              })
              .join("")}
          </div>
          ${
            this.quizAnswered
              ? `
                <div class="quiz-explain">
                  <strong>${this.quizSelected === item.answerIndex ? i18n.t("quizCorrect") : i18n.t("quizWrong")}</strong>
                  ${explain}
                </div>
                <div class="quiz-actions">
                  <button id="btn-quiz-next" class="tb-btn tb-highlight" type="button">
                    ${this.quizIndex + 1 < this.quizItems.length ? i18n.t("quizNext") : i18n.t("quizResult")}
                  </button>
                </div>
              `
              : ""
          }
        </div>
      `;

      this.codexBody.querySelectorAll("[data-qopt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (this.quizAnswered) return;
          this.quizSelected = Number(btn.dataset.qopt);
          this.quizAnswered = true;
          if (this.quizSelected === item.answerIndex) {
            this.quizScore++;
            global.BioAudio.play("correct");
          } else {
            global.BioAudio.play("wrong");
          }
          this.renderQuiz();
        });
      });

      const nextBtn = document.getElementById("btn-quiz-next");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          global.BioAudio.play("ui");
          if (this.quizIndex + 1 < this.quizItems.length) {
            this.quizIndex++;
            this.quizAnswered = false;
            this.quizSelected = -1;
          } else {
            this.quizFinished = true;
          }
          this.renderQuiz();
        });
      }
    }

    renderTimeline() {
      const reg = global.BioRegistry;
      const i18n = global.BioI18n;
      const sorted = [...reg.fighters].sort((a, b) => a.year - b.year);
      this.codexBody.innerHTML = `
        <p style="margin:0 0 12px;color:var(--text-muted);font-size:13px;">${i18n.t("timelineHint")}</p>
        <div class="timeline-list">
          ${sorted
            .map((f) => {
              const d = reg.getDiscipline(f.discipline);
              return `
                <div class="timeline-row" data-tl-fid="${f.id}">
                  <div class="timeline-year">${f.year}</div>
                  <div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <strong style="font-size:15px;">${i18n.pick(f.name, f.enName)}</strong>
                      <span style="font-size:12px;color:${d.color};">${d.icon} ${i18n.pick(d.name, d.enName)}</span>
                    </div>
                    <div style="font-size:13px;color:var(--text-muted);margin-top:2px;">${i18n.pick(f.discovery, f.enDiscovery)}</div>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;

      this.codexBody.querySelectorAll("[data-tl-fid]").forEach((row) => {
        row.addEventListener("click", () => {
          global.BioAudio.play("confirm");
          this.openCodex(row.dataset.tlFid, "dossier");
        });
      });
    }
  }

  global.BioEduHub = new BioEduHub();
})(typeof window !== "undefined" ? window : globalThis);
