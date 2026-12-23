(() => {
  "use strict";

  const STORAGE_KEY = "pyrotonin_app_v1";
  const CFG = window.PYRO_CONFIG;
  const QUESTIONS = window.PYRO_QUESTIONS;
  const CATEGORIES = window.PYRO_CATEGORIES;
  const ERRORS_DB = window.PYRO_ERRORS;
  const LEADERBOARD = window.PYRO_LEADERBOARD;

  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  let deferredInstallPrompt = null;

  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function dayDiff(a, b) {
    const da = new Date(a + "T00:00:00");
    const db = new Date(b + "T00:00:00");
    return Math.round((db - da) / 86400000);
  }

  function defaultState() {
    return {
      tab: "home",
      streak: 0,
      xp: 0,
      lastDailyDate: "",
      activeDays: [],
      totalAnswered: 0,
      totalCorrect: 0,
      streakProtectedDate: "",
      errorSearch: "",
      expandedError: "IndentationError",
      quiz: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed, quiz: null };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      const toSave = { ...state, quiz: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore storage quota errors in restricted webviews
    }
  }

  function isDailyCompletedToday() {
    return state.lastDailyDate === todayKey();
  }

  function getDailyQuestions() {
    // Stable rotation per calendar day so every day serves a fresh 5-question challenge
    const d = new Date();
    const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    const pool = [...QUESTIONS];
    const picked = [];
    let s = seed;
    while (picked.length < 5 && pool.length > 0) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const idx = s % pool.length;
      picked.push(pool.splice(idx, 1)[0]);
    }
    return picked;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightPython(code) {
    const escaped = escapeHtml(code);
    const tokenRe =
      /(#[^\n]*)|("[^"]*"|'[^']*')|\b(def|return|for|in|if|else|elif|is|True|False|None)\b|\b(print|len|range|type|bool|str|int|isdigit|get|append)\b|\b(\d+)\b/g;
    return escaped.replace(tokenRe, (m, comment, str, kw, fn, num) => {
      if (comment) return `<span class="tok-cm">${comment}</span>`;
      if (str) return `<span class="tok-str">${str}</span>`;
      if (kw) return `<span class="tok-kw">${kw}</span>`;
      if (fn) return `<span class="tok-fn">${fn}</span>`;
      if (num) return `<span class="tok-num">${num}</span>`;
      return m;
    });
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add("hidden"), 2200);
  }

  function showRewardedAd(title, onComplete) {
    // Hook point for real AdMob rewarded video when wrapped with Capacitor
    const modal = document.getElementById("adModal");
    const bar = document.getElementById("adProgressBar");
    const cd = document.getElementById("adCountdown");
    document.getElementById("adModalTitle").textContent = title;
    modal.classList.remove("hidden");
    bar.style.width = "0%";

    const total = CFG.ads.rewardedDurationMs || 2400;
    let elapsed = 0;
    const step = 100;
    const timer = setInterval(() => {
      elapsed += step;
      bar.style.width = Math.min(100, (elapsed / total) * 100) + "%";
      const secs = Math.max(1, Math.ceil((total - elapsed) / 800));
      cd.textContent =
        elapsed >= total
          ? "اكتمل الإعلان! جارٍ فتح المكافأة..."
          : `يرجى الانتظار ${secs} ثوانٍ لفتح المكافأة`;

      if (elapsed >= total) {
        clearInterval(timer);
        setTimeout(() => {
          modal.classList.add("hidden");
          onComplete();
        }, 200);
      }
    }, step);
  }

  function recordDailyCompletion() {
    const today = todayKey();
    if (state.lastDailyDate === today) return;

    if (!state.lastDailyDate) {
      state.streak = 1;
    } else {
      const diff = dayDiff(state.lastDailyDate, today);
      if (diff === 1 || state.streakProtectedDate === today) {
        state.streak += 1;
      } else if (diff > 1) {
        state.streak = 1;
      }
    }
    state.lastDailyDate = today;
    if (!state.activeDays.includes(today)) {
      state.activeDays.push(today);
      if (state.activeDays.length > 30) state.activeDays.shift();
    }
  }

  function startQuiz(category) {
    let items;
    let label;
    if (category === "daily") {
      items = getDailyQuestions();
      label = "تحدي اليوم";
    } else {
      items = QUESTIONS.filter((q) => q.cat === category);
      const found = CATEGORIES.find((c) => c.id === category);
      label = found ? found.title : "تحدٍ سريع";
    }
    state.quiz = {
      category,
      label,
      items,
      index: 0,
      selected: null,
      hintUnlocked: false,
      correctCount: 0,
      earnedXp: 0,
      finished: false
    };
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function updateChrome() {
    document.getElementById("hdrStreak").textContent = state.streak;
    document.getElementById("hdrXp").textContent = state.xp;
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      const active = !state.quiz && btn.dataset.tab === state.tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-current", active ? "page" : "false");
    });
  }

  function installBannerHtml() {
    if (isStandalone) return "";
    if (!deferredInstallPrompt && !isIos) return "";
    return `
      <button type="button" class="btn btn-install" data-action="install">
        <span aria-hidden="true">📲</span>
        <span>أضِف PYROTONIN إلى شاشة هاتفك</span>
      </button>
    `;
  }

  function renderHome() {
    const level = Math.floor(state.xp / 200) + 1;
    const xpInLevel = state.xp % 200;
    const pct = Math.min(100, Math.round((xpInLevel / 200) * 100));
    const dailyDone = isDailyCompletedToday();
    const previewCode = getDailyQuestions()[0].code.split("\n")[0];

    return `
      <div class="anim-in" style="display:flex;flex-direction:column;gap:14px;">
        <section class="hero-card">
          <div class="hero-top">
            <div>
              <span class="badge ${dailyDone ? "badge-ok" : "badge-orange"}">
                ${dailyDone ? "✓ أنجزتَ تحدي اليوم" : "🔥 تحدي اليوم الجديد"}
              </span>
              <h1 class="hero-title">ما ناتج هذا الكود؟</h1>
              <p class="hero-desc">5 أسئلة ذكية في بايثون تتجدّد يومياً مع شرح فوري بالعربية الفصحى.</p>
            </div>
            <div class="xp-chip">
              <strong>+75</strong>
              <span>نقطة</span>
            </div>
          </div>

          <div class="code-box" style="margin-top:12px;">
            <pre class="code-pre" style="font-size:13px;">${highlightPython(previewCode + "  # ما الناتج؟")}</pre>
          </div>

          <button type="button" class="btn btn-primary" style="margin-top:12px;" data-start="daily">
            ${dailyDone ? "أعد تحدي اليوم" : "ابدأ التحدي الآن"}
          </button>
        </section>

        ${installBannerHtml()}

        <section class="card" style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;">
            <strong style="color:#fff;">المستوى ${level} — متعلّم صاعد</strong>
            <span style="color:var(--muted);">${xpInLevel} / 200 نقطة</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%;"></div>
          </div>
        </section>

        <section>
          <div class="section-head">
            <h2>اختر موضوع التحدي</h2>
            <span>${QUESTIONS.length} سؤالاً</span>
          </div>
          <div class="cat-grid">
            ${CATEGORIES.map((c) => {
              const count = QUESTIONS.filter((q) => q.cat === c.id).length;
              return `
                <button type="button" class="cat-card" data-start="${c.id}">
                  <div class="cat-top">
                    <span class="cat-dot" style="background:${c.color};"></span>
                    <span class="badge" style="background:${c.bg};color:${c.color};">${count} أسئلة</span>
                  </div>
                  <div>
                    <div class="cat-title">${c.title}</div>
                    <div class="cat-desc">${c.desc}</div>
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderQuiz() {
    const qz = state.quiz;
    if (qz.finished) return renderResult();

    const item = qz.items[qz.index];
    const total = qz.items.length;
    const answered = qz.selected !== null;
    const isRight = qz.selected === item.answer;
    const pct = Math.round(((qz.index + (answered ? 1 : 0)) / total) * 100);

    return `
      <div class="anim-in" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <button type="button" class="btn btn-ghost" data-action="exit-quiz">← رجوع</button>
          <div style="font-size:12px;font-weight:700;color:var(--cyan);">${qz.label} • ${qz.index + 1} من ${total}</div>
          <span class="badge badge-orange">${item.level}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <h2 style="margin:0;font-size:16px;font-weight:700;line-height:1.45;">${item.title}</h2>
          <div class="code-box">
            <div class="code-chrome">
              <i style="background:#DF5138;"></i>
              <i style="background:#F59E0B;"></i>
              <i style="background:#34D399;"></i>
              <span>main.py</span>
            </div>
            <pre class="code-pre">${highlightPython(item.code)}</pre>
          </div>

          ${!answered ? (
            qz.hintUnlocked
              ? `<div class="hint-box"><strong>💡 تلميح:</strong> ${item.hint}</div>`
              : `<button type="button" class="btn btn-hint" data-action="hint">💡 إظهار تلميح (مشاهدة إعلان قصير)</button>`
          ) : ""}
        </div>

        <div class="options-grid">
          ${item.options.map((opt, idx) => {
            let cls = "opt-btn";
            if (answered) {
              if (idx === item.answer) cls += " correct";
              else if (idx === qz.selected) cls += " wrong";
              else cls += " dimmed";
            }
            return `<button type="button" class="${cls}" ${answered ? "disabled" : ""} data-opt="${idx}">${escapeHtml(opt)}</button>`;
          }).join("")}
        </div>

        ${answered ? `
          <div class="feedback-card ${isRight ? "ok" : "err"} anim-in">
            <strong style="font-size:14px;color:${isRight ? "var(--ok)" : "var(--err)"};">
              ${isRight ? "✓ إجابة صحيحة! +15 نقطة" : `✗ إجابة غير صحيحة — الصواب: ${escapeHtml(item.options[item.answer])}`}
            </strong>
            <p>${item.explain}</p>
            <button type="button" class="btn btn-primary" data-action="next-q">
              ${qz.index + 1 >= total ? "عرض بطاقة النتيجة" : "السؤال التالي ←"}
            </button>
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderResult() {
    const qz = state.quiz;
    const total = qz.items.length;
    const pct = Math.round((qz.correctCount / total) * 100);
    const title = pct >= 80 ? "أداء مذهل!" : pct >= 60 ? "نتيجة رائعة!" : "محاولة موفّقة!";
    const protectedToday = state.streakProtectedDate === todayKey();

    return `
      <div class="anim-in" style="display:flex;flex-direction:column;gap:12px;">
        <div class="result-card">
          <img src="./assets/logo-mark.webp" alt="PYROTONIN" class="result-logo" />
          <div>
            <div style="font-size:12px;font-weight:700;color:var(--cyan);">${qz.label} • ${CFG.appName}</div>
            <h2 style="margin:4px 0;font-size:24px;color:#fff;">${title}</h2>
            <p style="margin:0;font-size:12.5px;color:var(--text-soft);">شارك نتيجتك وتحدَّ أصدقاءك في تعلّم بايثون.</p>
          </div>

          <div class="stats-3">
            <div class="stat-tile">
              <strong style="color:#fff;">${qz.correctCount}/${total}</strong>
              <span>النتيجة</span>
            </div>
            <div class="stat-tile">
              <strong style="color:var(--cyan);">+${qz.earnedXp}</strong>
              <span>نقطة</span>
            </div>
            <div class="stat-tile">
              <strong style="color:var(--orange);">${pct}%</strong>
              <span>الدقة</span>
            </div>
          </div>

          <div style="font-family:var(--font-code);font-size:12px;color:var(--muted);" dir="ltr">tiktok.com/${CFG.tiktokHandle}</div>
        </div>

        <button type="button" class="btn btn-primary" data-action="share">
          مشاركة بطاقة النتيجة
        </button>

        ${pct < 80 && !protectedToday ? `
          <button type="button" class="btn btn-hint" data-action="protect-streak">
            🛡 حماية السلسلة اليومية (مشاهدة إعلان قصير)
          </button>
        ` : ""}

        <div class="row-2">
          <button type="button" class="btn btn-secondary" data-start="${qz.category}">إعادة التحدي</button>
          <button type="button" class="btn btn-secondary" data-action="exit-quiz">الرئيسية</button>
        </div>

        <a href="${CFG.tiktokUrl}" target="_blank" rel="noopener noreferrer"
           class="card" style="display:flex;align-items:center;justify-content:space-between;text-decoration:none;color:inherit;padding:12px 14px;">
          <span style="font-size:12.5px;color:var(--text-soft);">شاهد شرح التحديات يومياً على تيك توك</span>
          <span class="badge badge-cyan" dir="ltr">${CFG.tiktokHandle}</span>
        </a>
      </div>
    `;
  }

  function renderErrors() {
    const q = state.errorSearch.trim().toLowerCase();
    const list = ERRORS_DB.filter(
      (e) =>
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.short.includes(q) ||
        e.meaning.includes(q)
    );

    return `
      <div class="anim-in" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <h1 style="margin:0;font-size:18px;">مترجم أخطاء بايثون</h1>
          <p style="margin:4px 0 0;font-size:12.5px;color:var(--muted);">افهم الرسائل الحمراء ببساطة وباللغة العربية الفصحى.</p>
        </div>

        <input id="errSearchInput" type="search" class="search-input"
          value="${escapeHtml(state.errorSearch)}"
          placeholder="ابحث عن الخطأ مثل TypeError أو القوائم..." />

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${list.length ? list.map((e) => {
            const open = state.expandedError === e.name;
            return `
              <div class="error-item">
                <button type="button" class="error-head" data-err="${e.name}" aria-expanded="${open}">
                  <div>
                    <div class="error-name">${e.name}</div>
                    <div style="font-size:12.5px;color:var(--text-soft);margin-top:2px;">${e.short}</div>
                  </div>
                  <span style="font-size:11px;color:var(--muted);">${open ? "▲" : "▼"}</span>
                </button>
                ${open ? `
                  <div class="error-body">
                    <p>${e.meaning}</p>
                    <div>
                      <div style="font-size:12px;font-weight:700;color:var(--err);margin-bottom:4px;">✗ مثال خاطئ</div>
                      <div class="code-box" style="border-color:rgba(248,113,113,0.25);">
                        <pre class="code-pre" style="font-size:12.5px;">${highlightPython(e.bad)}</pre>
                      </div>
                    </div>
                    <div>
                      <div style="font-size:12px;font-weight:700;color:var(--ok);margin-bottom:4px;">✓ الحل الصحيح</div>
                      <div class="code-box" style="border-color:rgba(52,211,153,0.25);">
                        <pre class="code-pre" style="font-size:12.5px;">${highlightPython(e.fix)}</pre>
                      </div>
                    </div>
                  </div>
                ` : ""}
              </div>
            `;
          }).join("") : `<div class="card" style="text-align:center;font-size:13px;color:var(--muted);">لم يُعثر على خطأ مطابق لبحثك.</div>`}
        </div>
      </div>
    `;
  }

  function renderBoard() {
    const merged = [
      ...LEADERBOARD,
      { name: "أنت", handle: "@pyro_learner", xp: state.xp, streak: state.streak, me: true }
    ].sort((a, b) => b.xp - a.xp);

    return `
      <div class="anim-in" style="display:flex;flex-direction:column;gap:12px;">
        <div>
          <h1 style="margin:0;font-size:18px;">متصدرو هذا الأسبوع</h1>
          <p style="margin:4px 0 0;font-size:12.5px;color:var(--muted);">نافس متابعي pyrotonin وحافظ على سلسلتك اليومية.</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${merged.map((u, idx) => `
            <div class="leader-row ${u.me ? "me" : ""}">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                <span class="rank-num ${idx === 0 ? "top" : ""}">${idx + 1}</span>
                <div style="min-width:0;">
                  <div style="font-size:14px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${u.name}</div>
                  <div style="font-size:11.5px;font-family:var(--font-code);color:var(--muted);" dir="ltr">${u.handle}</div>
                </div>
              </div>
              <div style="text-align:left;flex-shrink:0;">
                <div style="font-size:14px;font-weight:700;color:var(--cyan);font-family:var(--font-code);">${u.xp}</div>
                <div style="font-size:11px;color:var(--amber);">🔥 ${u.streak}</div>
              </div>
            </div>
          `).join("")}
        </div>

        <div class="card" style="text-align:center;font-size:12px;color:var(--muted);">
          نسخة أولية محلية — ستتم إضافة لوحة صدارة حقيقية مشتركة لجميع المتابعين في التحديث القادم.
        </div>
      </div>
    `;
  }

  function renderProfile() {
    const acc = state.totalAnswered
      ? Math.round((state.totalCorrect / state.totalAnswered) * 100)
      : 0;
    const days = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
    const todayDow = new Date().getDay();
    const weekDates = days.map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (todayDow - i));
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    });

    return `
      <div class="anim-in" style="display:flex;flex-direction:column;gap:14px;">
        <div class="card" style="display:flex;align-items:center;gap:12px;">
          <div class="brand-mark" style="width:56px;height:56px;">
            <img src="./assets/logo-mark.webp" alt="PYROTONIN" />
          </div>
          <div>
            <div style="font-size:16px;font-weight:700;color:#fff;">متعلّم ${CFG.appName}</div>
            <div style="font-size:12.5px;color:var(--cyan);margin-top:2px;">المستوى ${Math.floor(state.xp / 200) + 1} • السلسلة ${state.streak} أيام</div>
          </div>
        </div>

        <div class="stats-3">
          <div class="stat-tile">
            <strong style="color:var(--orange);">${state.streak}</strong>
            <span>سلسلة</span>
          </div>
          <div class="stat-tile">
            <strong style="color:var(--cyan);">${state.xp}</strong>
            <span>نقطة</span>
          </div>
          <div class="stat-tile">
            <strong style="color:var(--ok);">${acc}%</strong>
            <span>الدقة</span>
          </div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:13px;font-weight:700;">نشاط الأسبوع الحالي</div>
          <div class="week-grid">
            ${days.map((label, i) => `
              <div class="day-pill ${state.activeDays.includes(weekDates[i]) ? "active" : ""}">${label}</div>
            `).join("")}
          </div>
        </div>

        ${installBannerHtml()}

        <a href="${CFG.tiktokUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="text-decoration:none;">
          متابعة ${CFG.tiktokHandle} على تيك توك
        </a>

        <button type="button" class="btn btn-secondary" data-action="reset">
          إعادة تعيين التقدّم المحفوظ
        </button>
      </div>
    `;
  }

  function render() {
    updateChrome();
    const main = document.getElementById("appMain");
    if (state.quiz) main.innerHTML = renderQuiz();
    else if (state.tab === "home") main.innerHTML = renderHome();
    else if (state.tab === "errors") main.innerHTML = renderErrors();
    else if (state.tab === "board") main.innerHTML = renderBoard();
    else main.innerHTML = renderProfile();

    const search = document.getElementById("errSearchInput");
    if (search) {
      search.addEventListener("input", (e) => {
        const val = e.target.value;
        const pos = e.target.selectionStart;
        state.errorSearch = val;
        render();
        const nextInput = document.getElementById("errSearchInput");
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }
  }

  function handleShare() {
    const qz = state.quiz;
    if (!qz) return;
    const text = `حصلتُ على ${qz.correctCount}/${qz.items.length} في ${qz.label} على تطبيق PYROTONIN 🔥\nهل تستطيع التغلب عليّ؟ تابع ${CFG.tiktokHandle} على تيك توك!`;
    if (navigator.share) {
      navigator.share({ title: "PYROTONIN", text }).catch(() => {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast("تم نسخ نص النتيجة للمشاركة!"))
        .catch(() => showToast("تعذّر النسخ التلقائي"));
    } else {
      showToast("تم تجهيز نص النتيجة");
    }
  }

  async function handleInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const res = await deferredInstallPrompt.userChoice;
      if (res.outcome === "accepted") showToast("تم تثبيت PYROTONIN بنجاح!");
      deferredInstallPrompt = null;
      render();
    } else if (isIos) {
      document.getElementById("iosModal").classList.remove("hidden");
    }
  }

  // Event delegation
  document.getElementById("appMain").addEventListener("click", (e) => {
    const startBtn = e.target.closest("[data-start]");
    if (startBtn) {
      startQuiz(startBtn.dataset.start);
      return;
    }

    const optBtn = e.target.closest("[data-opt]");
    if (optBtn && state.quiz && state.quiz.selected === null) {
      const idx = Number(optBtn.dataset.opt);
      const item = state.quiz.items[state.quiz.index];
      state.quiz.selected = idx;
      state.totalAnswered += 1;
      if (idx === item.answer) {
        state.quiz.correctCount += 1;
        state.quiz.earnedXp += 15;
        state.xp += 15;
        state.totalCorrect += 1;
      }
      saveState();
      render();
      return;
    }

    const errBtn = e.target.closest("[data-err]");
    if (errBtn) {
      const name = errBtn.dataset.err;
      state.expandedError = state.expandedError === name ? "" : name;
      render();
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    const action = actionBtn.dataset.action;

    if (action === "exit-quiz") {
      state.quiz = null;
      render();
    } else if (action === "next-q" && state.quiz) {
      if (state.quiz.index + 1 >= state.quiz.items.length) {
        state.quiz.finished = true;
        if (state.quiz.category === "daily") recordDailyCompletion();
        saveState();
      } else {
        state.quiz.index += 1;
        state.quiz.selected = null;
        state.quiz.hintUnlocked = false;
      }
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (action === "hint" && state.quiz) {
      showRewardedAd("جارٍ فتح التلميح...", () => {
        if (state.quiz) {
          state.quiz.hintUnlocked = true;
          render();
          showToast("تم فتح التلميح بنجاح!");
        }
      });
    } else if (action === "protect-streak") {
      showRewardedAd("جارٍ حماية السلسلة اليومية...", () => {
        state.streakProtectedDate = todayKey();
        saveState();
        render();
        showToast("تمت حماية سلسلتك اليومية!");
      });
    } else if (action === "share") {
      handleShare();
    } else if (action === "install") {
      handleInstall();
    } else if (action === "reset") {
      localStorage.removeItem(STORAGE_KEY);
      state = defaultState();
      render();
      showToast("تمت إعادة تعيين التقدّم");
    }
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.quiz = null;
      state.tab = btn.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  });

  document.getElementById("closeIosModal").addEventListener("click", () => {
    document.getElementById("iosModal").classList.add("hidden");
  });

  // PWA Install Prompt
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    render();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    render();
  });

  // Register Service Worker
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  render();
})();
