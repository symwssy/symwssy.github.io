(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = str => String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const list = window.PORTFOLIO_DATA.internships || [];
  const reqId = new URLSearchParams(location.search).get("id");
  const item = list.find(x => x.id === reqId) || list[0];
  if (!item) return;

  const pageUrl = x => "./internship.html?id=" + encodeURIComponent(x.id);
  document.title = `${item.shortTitle} · 实习复盘 · 司宇萌`;
  document.body.dataset.internTone = item.tone || "amber";

  /* --- Shared Theme Sync --- */
  const themeKey = "portfolio-theme";
  function applyTheme(value) {
    const t = value === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    $("theme").textContent = t === "dark" ? "☀" : "◐";
  }
  function syncTheme() {
    try { applyTheme(localStorage.getItem(themeKey)); } catch {}
  }
  syncTheme();
  window.addEventListener("pageshow", syncTheme);
  window.addEventListener("storage", e => { if (e.key === themeKey) applyTheme(e.newValue); });
  $("theme").onclick = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(themeKey, next); } catch {}
  };
  document.addEventListener("keydown", e => {
    if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && e.key.toLowerCase() === "t"
        && !e.target.closest?.("input,textarea,[contenteditable]")) {
      $("theme").click();
    }
  });

  /* --- Top Switcher & Compact Hero --- */
  $("internSwitcher").innerHTML = list.map(x =>
    `<a href="${pageUrl(x)}" ${x.id === item.id ? 'aria-current="page"' : ""}>${esc(x.shortTitle)}</a>`
  ).join("");

  $("internIntro").innerHTML = `
    <div class="hero-meta">
      <span class="org-pill">${esc(item.index)} / ${esc(item.org)}</span>
      <span class="stage-pill">${esc(item.stageBadge)}</span>
      <span class="mono">${esc(item.period)}</span>
    </div>
    <h1>${esc(item.role)}</h1>
    <p class="tagline">${esc(item.tagline)}</p>
  `;

  /* --- WHY / HOW / WHAT Sections --- */
  const { why, how, what } = item;
  $("internBody").innerHTML = `
    <section id="sec-why" class="whw-section">
      <div class="sec-head">
        <span class="sec-kicker">Why</span>
        <h2>背景与业务需求</h2>
      </div>
      <p class="sec-lead">${esc(why.lead)}</p>
      <div class="why-grid">
        ${why.points.map(pt => `
          <div class="why-card">
            <span class="why-lbl">${esc(pt.label)}</span>
            <h3>${esc(pt.title)}</h3>
            <p>${esc(pt.desc)}</p>
          </div>
        `).join("")}
      </div>
    </section>

    <section id="sec-how" class="whw-section">
      <div class="sec-head">
        <span class="sec-kicker">How</span>
        <h2>个人责任与贡献</h2>
      </div>
      <p class="sec-lead">${esc(how.roleNote)}</p>
      <div class="how-stack">
        ${how.contributions.map(c => `
          <div class="how-card">
            <span class="how-num">${esc(c.num)}</span>
            <div>
              <h3>${esc(c.title)}</h3>
              <p>${esc(c.desc)}</p>
              <span class="how-deliv">${esc(c.deliverable)}</span>
            </div>
          </div>
        `).join("")}
      </div>
    </section>

    <section id="sec-what" class="whw-section">
      <div class="sec-head">
        <span class="sec-kicker">What</span>
        <h2>阶段成果与复盘思考</h2>
      </div>
      <div class="what-metrics">
        ${what.metrics.map(m => `
          <div class="m-card">
            <strong>${esc(m.value)}</strong>
            <b>${esc(m.label)}</b>
            <small>${esc(m.note)}</small>
          </div>
        `).join("")}
      </div>
      <p class="status-note">${esc(what.statusNote)}</p>
      <div class="reflect-grid">
        ${what.reflections.map(r => `
          <div class="reflect-card">
            <h3>${esc(r.title)}</h3>
            <p>${esc(r.body)}</p>
          </div>
        `).join("")}
      </div>
    </section>
  `;

  /* --- Bottom Switcher --- */
  const other = list.find(x => x.id !== item.id);
  $("internMore").innerHTML = `
    <a href="./index.html#internship">
      <small>← 返回首页</small>
      02 / 实习小结
    </a>
    ${other ? `
      <a href="${pageUrl(other)}">
        <small>下一段实习复盘 →</small>
        ${esc(other.org)} · ${esc(other.shortTitle)}
      </a>
    ` : ""}
  `;
})();
