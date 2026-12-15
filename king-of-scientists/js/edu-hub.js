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
        .map((f, idx) => {
          const disc = global.BioRegistry.getDiscipline(f.discipline);
          const keys = idx === 0
            ? { light: "J", heavy: "K", special: "L", super: "U / SPACE" }
            : { light: "1 / ,", heavy: "2 / .", special: "3 / /", super: "0 / ENTER" };
          return `
            <div class="dossier-detail" style="margin-bottom: 14px;">
              <div class="dossier-hero">
                <div>
                  <h3>${f.name} <small style="color:var(--text-muted);font-size:13px;">${f.enName}</small></h3>
                  <p class="sub">${disc.icon} ${f.discovery} (${f.year})</p>
                </div>
                <span class="disc-tag" style="color:${disc.color}">${disc.name}</span>
              </div>
              <div class="move-grid">
                ${this.renderMoveCard("輕擊 " + keys.light, f.moves.light)}
                ${this.renderMoveCard("重擊 " + keys.heavy, f.moves.heavy)}
                ${this.renderMoveCard("生技特招 " + keys.special, f.moves.special)}
                ${this.renderMoveCard("EUREKA 奧義 (100% 能量) " + keys.super, f.moves.super)}
              </div>
            </div>
          `;
        })
        .join("");
    }

    renderMoveCard(keyLabel, move) {
      return `
        <div class="move-card">
          <div class="move-key">${keyLabel} · DMG ${move.damage}</div>
          <strong>${move.name} (${move.enName})</strong>
          <p>${move.mechanism}</p>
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
      const fighters = reg.fighters.filter(
        (f) => this.filterDisc === "all" || f.discipline === this.filterDisc
      );
      if (!fighters.some((f) => f.id === this.selectedFighterId) && fighters[0]) {
        this.selectedFighterId = fighters[0].id;
      }
      const active = reg.getFighter(this.selectedFighterId);
      const disc = reg.getDiscipline(active.discipline);

      const filterHtml = [
        { id: "all", label: "全部領域 (" + reg.fighters.length + ")" },
        ...Object.values(reg.disciplines).map((d) => ({
          id: d.id,
          label: `${d.icon} ${d.name}`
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
              <div class="dossier-badge" style="background:${d.color}22;color:${d.color}">${d.icon}</div>
              <div class="dossier-item-meta">
                <strong>${f.name} · ${f.year}</strong>
                <span>${f.discovery}</span>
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
                <h3>${active.name} <small style="color:var(--text-muted);font-size:14px;">${active.enName}</small></h3>
                <p class="sub">${active.title} · ${active.discovery} (${active.year})</p>
              </div>
              <span class="disc-tag" style="color:${disc.color}">${disc.icon} ${disc.name}</span>
            </div>

            <div class="edu-section">
              <h4>🔬 核心成就與突破</h4>
              <p>${active.edu.summary}</p>
            </div>

            <div class="edu-section">
              <h4>⚙️ 科學機制：如何運作？</h4>
              <ol class="steps-list">
                ${active.edu.howItWorks.map((s) => `<li>${s}</li>`).join("")}
              </ol>
            </div>

            <div class="edu-section">
              <h4>🌍 現代醫學與生技影響</h4>
              <p>${active.edu.impact}</p>
            </div>

            <div class="edu-section">
              <h4>📖 關鍵專有名詞</h4>
              <div class="terms-grid">
                ${active.edu.keyTerms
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
              <h4>⚔️ 招式對應的科學原理</h4>
              <div class="move-grid">
                ${this.renderMoveCard("輕擊 J", active.moves.light)}
                ${this.renderMoveCard("重擊 K", active.moves.heavy)}
                ${this.renderMoveCard("特招 L", active.moves.special)}
                ${this.renderMoveCard("EUREKA 奧義 SPACE", active.moves.super)}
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
            <p style="color:var(--gfp-green);font-family:var(--font-mono);margin:0;">EVALUATION COMPLETE</p>
            <h3 style="font-size:28px;margin:10px 0;">測驗完成！得分 ${this.quizScore} / ${this.quizItems.length}</h3>
            <p style="color:var(--text-muted);">個人最佳紀錄：${this.bestScore} / ${this.quizItems.length}</p>
            <div class="quiz-actions" style="justify-content:center;margin-top:18px;">
              <button id="btn-quiz-restart" class="tb-btn tb-highlight" type="button">🔄 再挑戰一輪 (隨機抽題)</button>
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

      this.codexBody.innerHTML = `
        <div class="quiz-card">
          <div class="quiz-top">
            <span>題目 ${this.quizIndex + 1} / ${this.quizItems.length} · <strong style="color:${disc.color}">${disc.icon} ${disc.name}</strong> (${fighter ? fighter.name : ""})</span>
            <span>目前得分：<strong>${this.quizScore}</strong> · 最高紀錄：${this.bestScore}</span>
          </div>
          <div class="quiz-question">${item.question}</div>
          <div class="quiz-options">
            ${item.options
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
                  <strong>${this.quizSelected === item.answerIndex ? "✅ 回答正確！" : "❌ 再接再厲！"}</strong>
                  ${item.explanation}
                </div>
                <div class="quiz-actions">
                  <button id="btn-quiz-next" class="tb-btn tb-highlight" type="button">
                    ${this.quizIndex + 1 < this.quizItems.length ? "下一題 ➔" : "查看總成績"}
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
      const sorted = [...reg.fighters].sort((a, b) => a.year - b.year);
      this.codexBody.innerHTML = `
        <p style="margin:0 0 12px;color:var(--text-muted);font-size:13px;">點擊任一里程碑即可開啟該科學家的詳細研究檔案與實驗原理：</p>
        <div class="timeline-list">
          ${sorted
            .map((f) => {
              const d = reg.getDiscipline(f.discipline);
              return `
                <div class="timeline-row" data-tl-fid="${f.id}">
                  <div class="timeline-year">${f.year}</div>
                  <div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <strong style="font-size:15px;">${f.name} (${f.enName})</strong>
                      <span style="font-size:12px;color:${d.color};">${d.icon} ${d.name}</span>
                    </div>
                    <div style="font-size:13px;color:#cfe7f7;margin-top:2px;">${f.discovery}</div>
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
