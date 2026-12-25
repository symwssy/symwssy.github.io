(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const projects = window.PORTFOLIO_DATA.vibeCodingProjects;
  const id = new URLSearchParams(location.search).get("id");
  const p = projects.find(item => item.id === id) || projects[0];
  const url = item => "./project.html?id=" + encodeURIComponent(item.id);
  document.title = p.title + " · 司宇萌";
  document.body.dataset.project = p.tone;

  const key = "portfolio-theme";
  function theme(value) {
    document.documentElement.dataset.theme = value === "dark" ? "dark" : "light";
    $("theme").textContent = value === "dark" ? "☀" : "◐";
  }
  function restore() {
    try { theme(localStorage.getItem(key)); } catch {}
  }
  restore();
  window.addEventListener("pageshow", restore);
  window.addEventListener("storage", e => { if (e.key === key) theme(e.newValue); });
  $("theme").onclick = () => {
    theme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    try { localStorage.setItem(key, document.documentElement.dataset.theme); } catch {}
  };
  document.addEventListener("keydown", e => {
    if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && e.key.toLowerCase() === "t"
        && !e.target.closest?.("input,textarea,[contenteditable]")) $("theme").click();
  });

  let timer;
  function toast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => $("toast").classList.remove("show"), 2100);
  }
  $("switcher").innerHTML = projects.map(item =>
    `<a href="${url(item)}" ${item === p ? 'aria-current="page"' : ""}>${item.shortTitle}</a>`).join("");
  const links = [[p.demoUrl, p.demoLabel || "在线演示"], [p.repoUrl, "GitHub"]]
    .filter(([href]) => href && href !== "#")
    .map(([href, label]) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`).join("");
  const coreBadge = p.featured ? `<span class="core-flag">★ 核心项目</span>` : "";
  $("intro").innerHTML = `
    <div class="row"><b>${p.index} / ${p.categoryLabel}</b>${coreBadge} ${p.year} · ${p.role}</div>
    <h1>${p.title}</h1><div class="subtitle">${p.subtitle}</div>
    <p>${p.tagline}</p>
    <div class="row">${p.tech.map(t => `<small>${t}</small>`).join("")}</div>
    <div class="row actions"><a class="solid" href="#sandbox">体验交互演示 ↓</a>${links}</div>`;
  $("metrics").innerHTML = p.detailMetrics.map(m =>
    `<div><strong>${m.value}</strong><b>${m.label}</b><small>${m.note}</small></div>`).join("");

  const study = p.caseStudy;
  const sections = [
    ["背景与核心痛点", `<p>${study.background}</p>`],
    ["系统架构与核心闭环", `<p>${study.solution}</p><div class="four pipeline">${p.architectureSteps.map(s =>
      `<div><em>${s.code} →</em><h3>${s.name}</h3>${s.desc}</div>`).join("")}</div>`],
    ["核心模块亮点", `<div class="two">${study.features.map(f =>
      `<div><h3>${f.title}</h3>${f.desc}</div>`).join("")}</div>`],
    ["关键取舍与复盘思考", study.tradeoffs.map(t => `<p class="choice">${t}</p>`).join("")
      + `<blockquote>${study.reflection}</blockquote>`]
  ];
  $("toc").innerHTML = '<div class="eyebrow">CASE STUDY</div>' + sections.map(([title], i) =>
    `<a href="#part${i}">0${i+1}　${title}</a>`).join("");
  $("story").innerHTML = sections.map(([title, body], i) =>
    `<section id="part${i}"><h2><em>0${i+1}</em> ${title}</h2>${body}</section>`).join("");
  $("more").innerHTML = [-1, 1].map(step => {
    const item = projects[(projects.indexOf(p) + projects.length + step) % projects.length];
    return `<a href="${url(item)}"><small>${step < 0 ? "← 上一个项目" : "下一个项目 →"}</small>${item.shortTitle}</a>`;
  }).join("");

  const live = $("live");
  function civic() {
    $("demoTitle").textContent = "从来电到工单 · Fixed DAG";
    const stages = [
      ["① 要素抽取", [["诉求", "公共照明故障报修"], ["地点", "春晖路公交站旁"], ["检索改写", "市政道路照明设施故障 · 受理范围与维修职责"]]],
      ["② 混合 RAG 核验", [["双路召回", "关键词 BM25 + 语义向量 → RRF 融合排序"], ["模拟证据", "道路照明设施维护目录 · 公共道路路灯"], ["版本核验", "剔除旧版条目，保留生效版本"]]],
      ["③ 坐席人工审核", [["工单草稿", "春晖路公交站旁路灯连续三晚不亮，请核查维修。"], ["坐席待核", "确认路灯编号及具体方向，再由人工派单"], ["Reflect", "保存坐席修订差异，供离线回放"]]]
    ];
    live.innerHTML = `<p>“春晖路公交站旁的路灯三晚上都没亮了，能找人来看看吗？”</p>
      <div class="row" id="stages">${stages.map(([label]) => `<button>${label}</button>`).join("")}</div>
      <div id="nodes">${["Intent","Rewrite","Retrieval","Verifier","Answer","Reflect"].map(n => `<span>${n}</span>`).join("")}</div>
      <div id="trace" aria-live="polite"></div>
      <div class="row kpis">答复准确率 82.6%→93.1%　·　政策引用 96.1%　·　路由 94.2%　·　拒答 97.3%　·　单部门 P95 3.6s</div>`;
    function select(i) {
      Array.from($("stages").children).forEach((el,j) => el.setAttribute("aria-pressed", i === j));
      Array.from($("nodes").children).forEach((el,j) => el.classList.toggle("on", Math.floor(j/2) === i));
      $("trace").innerHTML = stages[i][1].map(([label, value]) =>
        `<div class="line"><b>${label}</b><span>${value}</span></div>`).join("");
    }
    Array.from($("stages").children).forEach((el,i) => el.onclick = () => select(i));
    select(0);
  }

  function canvas() {
    $("demoTitle").textContent = "自研变换工具体验 · Drag / Scale / Rotate";
    let selectedId = 1;
    let nextId = 3;
    const initialShapes = () => ([
      { id: 1, kind: "rect", label: "RectShape", x: 52, y: 62, w: 148, h: 96, rot: 0 },
      { id: 2, kind: "circle", label: "CircleShape", x: 268, y: 78, w: 124, h: 108, rot: 0 }
    ]);
    let shapes = initialShapes();

    live.innerHTML = `
      <div class="row">
        <button class="solid" id="cvAddRect" type="button">+ 矩形</button>
        <button id="cvAddCircle" type="button">+ 圆形/椭圆</button>
        <button id="cvReset" type="button">重置画布</button>
      </div>
      <div class="canvas-stage" id="cvStage"></div>
      <div class="canvas-controls">
        <label>RotateTool 旋转 <input id="cvRot" type="range" min="-180" max="180" value="0" /> <span id="cvRotVal">0°</span></label>
        <span>｜ 拖主体：DragTool · 拖右下角：等比缩放 · 拖右侧中点：轴向拉伸</span>
      </div>
      <div class="canvas-status" id="cvStatus" aria-live="polite"></div>
    `;

    const stage = $("cvStage");
    const rotInput = $("cvRot");
    const rotVal = $("cvRotVal");
    const status = $("cvStatus");

    function updateStatus() {
      const cur = shapes.find(s => s.id === selectedId) || shapes[0];
      if (!cur) return;
      rotInput.value = cur.rot;
      rotVal.textContent = cur.rot + "°";
      status.textContent = `选中 ${cur.label} · 场景坐标 (${Math.round(cur.x)}, ${Math.round(cur.y)}) · 尺寸 ${Math.round(cur.w)}×${Math.round(cur.h)} · 旋转 ${cur.rot}°`;
    }

    function renderCanvas() {
      stage.replaceChildren();
      for (const s of shapes) {
        const el = document.createElement("div");
        el.className = `canvas-shape ${s.kind}${s.id === selectedId ? " selected" : ""}`;
        el.style.left = s.x + "px";
        el.style.top = s.y + "px";
        el.style.width = s.w + "px";
        el.style.height = s.h + "px";
        el.style.transform = `rotate(${s.rot}deg)`;
        el.innerHTML = `<span>${s.label}</span>` + (s.id === selectedId
          ? `<i class="canvas-handle br" data-mode="scale" title="角点缩放"></i><i class="canvas-handle mr" data-mode="stretch" title="中点拉伸"></i>`
          : "");

        el.addEventListener("pointerdown", e => {
          e.preventDefault();
          const mode = e.target.dataset.mode || "drag";
          if (selectedId !== s.id) {
            selectedId = s.id;
            renderCanvas();
          }
          const startX = e.clientX, startY = e.clientY;
          const orig = { x: s.x, y: s.y, w: s.w, h: s.h };
          const activeEl = stage.children[shapes.indexOf(s)];
          if (!activeEl) return;
          activeEl.setPointerCapture(e.pointerId);
          const onMove = ev => {
            const dx = ev.clientX - startX, dy = ev.clientY - startY;
            if (mode === "drag") {
              s.x = Math.max(6, Math.min(stage.clientWidth - s.w - 6, orig.x + dx));
              s.y = Math.max(6, Math.min(stage.clientHeight - s.h - 6, orig.y + dy));
            } else if (mode === "stretch") {
              s.w = Math.max(64, Math.min(260, orig.w + dx));
            } else {
              s.w = Math.max(64, Math.min(260, orig.w + dx));
              s.h = Math.max(52, Math.min(200, orig.h + dy));
            }
            activeEl.style.left = s.x + "px";
            activeEl.style.top = s.y + "px";
            activeEl.style.width = s.w + "px";
            activeEl.style.height = s.h + "px";
            updateStatus();
          };
          const onUp = () => {
            activeEl.removeEventListener("pointermove", onMove);
            activeEl.removeEventListener("pointerup", onUp);
          };
          activeEl.addEventListener("pointermove", onMove);
          activeEl.addEventListener("pointerup", onUp);
          updateStatus();
        });
        stage.append(el);
      }
      updateStatus();
    }

    rotInput.oninput = () => {
      const cur = shapes.find(s => s.id === selectedId);
      if (!cur) return;
      cur.rot = Number(rotInput.value);
      const el = stage.children[shapes.indexOf(cur)];
      if (el) el.style.transform = `rotate(${cur.rot}deg)`;
      updateStatus();
    };

    function addShape(kind) {
      if (shapes.length >= 6) return toast("演示画布最多添加 6 个图形");
      const id = nextId++;
      shapes.push({
        id,
        kind,
        label: kind === "rect" ? `Rect #${id}` : `Circle #${id}`,
        x: 36 + ((id * 54) % 280),
        y: 32 + ((id * 38) % 130),
        w: kind === "rect" ? 132 : 104,
        h: kind === "rect" ? 84 : 104,
        rot: 0
      });
      selectedId = id;
      renderCanvas();
      toast(`已新增 ${kind === "rect" ? "矩形" : "圆形"} 元素`);
    }

    $("cvAddRect").onclick = () => addShape("rect");
    $("cvAddCircle").onclick = () => addShape("circle");
    $("cvReset").onclick = () => {
      shapes = initialShapes();
      selectedId = 1;
      nextId = 3;
      renderCanvas();
      toast("已重置演示画布");
    };
    renderCanvas();
  }

  function memo() {
    $("demoTitle").textContent = "一句话记住物品去向";
    live.innerHTML = `<form id="record"><input id="sentence" maxlength="120" aria-label="物品与位置或借用人" placeholder="例如，钥匙放在玄关抽屉"><button class="solid">记录</button></form>
      <div class="row samples"><button>护照和户口本都在书房左二抽屉</button><button>充电宝借给小李了</button></div>
      <div class="row" id="filters"><button>全部</button><button>在位</button><button>借出</button></div>
      <div id="items"></div><small>仅供试用，刷新页面后恢复初始记录。</small>`;
    const items = [{name:"备用钥匙", place:"玄关托盘"}, {name:"相机", place:"书柜", borrower:"阿宁"}];
    let filter = 0;
    const filters = Array.from($("filters").children);
    function draw() {
      filters.forEach((btn,i) => btn.setAttribute("aria-pressed", filter === i));
      $("items").replaceChildren();
      for (const item of items) {
        if (filter && filter !== (item.borrower ? 2 : 1)) continue;
        const row = document.createElement("div");
        row.className = "line";
        row.innerHTML = "<b></b><span></span><button></button>";
        const [name, status, action] = row.children;
        name.textContent = item.name;
        status.textContent = item.borrower ? "借出 · " + item.borrower : "在位 · " + item.place;
        action.textContent = item.borrower ? "归位 ↩" : "借出";
        action.onclick = () => {
          item.borrower = item.borrower ? "" : "未指定借用人";
          toast(item.name + (item.borrower ? " 已借出" : " 已归位"));
          draw();
        };
        $("items").append(row);
      }
      if (!$("items").childElementCount) $("items").textContent = "暂无相关物品";
    }
    filters.forEach((btn,i) => btn.onclick = () => { filter = i; draw(); });
    $("record").onsubmit = e => {
      e.preventDefault();
      const raw = $("sentence").value.trim().replace(/[。！!]+$/, "");
      const match = raw.match(/^(.+?)(?:都)?(放在|收在|在|借给)(.+?)了?$/);
      const names = [...new Set((match?.[1] || "").split(/[和、与,，]/).map(s => s.trim()).filter(Boolean))];
      const target = match?.[3].trim();
      if (!names.length || !target) return toast("试试「物品在位置」或「物品借给某人」");
      for (const name of names) {
        const item = items.find(x => x.name === name) || {name, place:"位置待补充"};
        if (!items.includes(item)) items.unshift(item);
        item.borrower = match[2] === "借给" ? target : "";
        if (!item.borrower) item.place = target;
      }
      $("sentence").value = "";
      filter = 0;
      draw();
      toast("已记录 " + names.length + " 件物品");
    };
    live.querySelectorAll(".samples button").forEach(btn => btn.onclick = () => {
      $("sentence").value = btn.textContent;
      $("record").requestSubmit();
    });
    draw();
  }

  function mart() {
    $("demoTitle").textContent = "白昼 · 防弹柜台";
    const visitors = [
      ["雷弧·拾电者", "#68eaff", "偏执", 35, "EMP 瘫痪炮台 5 秒"],
      ["灼焰·焚行者", "#ff794d", "易怒", 60, "防线耐久 −25"],
      ["念力·引路人", "#cf9aff", "冷静", 15, "夜袭增援疾行者"]
    ];
    live.innerHTML = `<div id="stats" class="four"></div>
      <div class="two counter">
        <svg viewBox="0 0 400 260" role="img" aria-label="防弹玻璃后的异能者">
          <defs>
            <radialGradient id="aura"><stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
            <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#fff" opacity=".14"/></pattern>
          </defs>
          <rect width="400" height="260" fill="#121522"/>
          <circle cx="200" cy="125" r="152" fill="url(#aura)"/>
          <path fill="#252436" d="M0 64h52v53h30V90h34v140H0M400 80h-70v60h-27V95h-40v140h137"/>
          <rect width="400" height="240" fill="url(#grid)"/>
          <g stroke="currentColor" fill="none"><circle cx="200" cy="110" r="80" stroke-dasharray="80 8 4 8"/><path d="M18 45h28M32 31v28M354 45h28M368 31v28"/></g>
          <path fill="#10111d" stroke="currentColor" stroke-width="2" d="M70 230l25-58 52-24-9-53 22-46 40-17 40 17 22 46-9 53 52 24 25 58Z"/>
          <path fill="#29293a" d="M149 100l19-45 32-13 34 15 18 43-52-30ZM145 126l55 36 55-36-16 42-39 34-39-34Z"/>
          <path fill="currentColor" style="filter:drop-shadow(0 0 6px currentColor)" d="M165 99l26 7-5 5-16-3ZM235 99l-26 7 5 5 16-3Z"/>
          <path fill="#fff" opacity=".09" d="M55 0h44L20 220H0v-70ZM340 0h14l-80 220h-14Z"/>
          <path fill="#292938" stroke="#828296" d="M0 222h400v38H0Z"/><rect x="134" y="232" width="132" height="14" rx="4" fill="#090912"/>
        </svg>
        <div><h3 id="visitor"></h3><div id="risk"></div>
          <button id="supply"></button><button id="pay">花 ₵35 安抚 · 零风险，热度 −1</button>
          <button id="deny">强硬拒绝</button>
        </div>
      </div>
      <p role="status" id="result"></p>
      <div class="row mart-foot-actions">
        <button id="reset">重新开始</button>
        ${p.demoUrl && p.demoUrl !== "#" ? `<a class="play-full-link" href="${p.demoUrl}" target="_blank" rel="noopener">进入完整版在线试玩 ↗</a>` : ""}
      </div>`;
    let cash, cores, hull, heat, turn, misses;
    const visitor = () => visitors[turn % visitors.length];
    function draw(message) {
      const [name,color,mood,rate,effect] = visitor();
      live.style.setProperty("--glow", color);
      $("stats").innerHTML = ["Cash ₵"+cash,"Cores ◈"+cores,"Hull "+hull,"Heat "+heat].map(s => `<b>${s}</b>`).join("");
      $("visitor").textContent = "DAY " + (turn+1) + " / " + name;
      $("risk").textContent = mood + " · 拒绝有 " + rate + "% 概率触发" + effect + "，热度 +1";
      $("supply").textContent = "交付物资 · +₵45，" + (misses === 2 ? "保底晶核" : "35% 得晶核") + "（"+misses+"/3）";
      $("pay").disabled = cash < 35 || !hull;
      $("deny").disabled = $("supply").disabled = !hull;
      $("result").textContent = message + (hull ? "" : " · 防线失守，请重新开始。");
    }
    function next(message) {
      const name = visitor()[0];
      turn++;
      draw(name + " · " + message);
    }
    $("supply").onclick = () => {
      cash += 45;
      const hit = misses === 2 || Math.random() < .35;
      misses = hit ? 0 : misses + 1;
      if (hit) cores++;
      next(hit ? "收到 ₵45 和 1 枚晶核" : "收到 ₵45，本次未获得晶核");
    };
    $("pay").onclick = () => {
      cash -= 35;
      heat = Math.max(0, heat-1);
      next("安抚成功，花费 ₵35");
    };
    $("deny").onclick = () => {
      const [, , , rate, effect] = visitor();
      const trigger = Math.random() * 100 < rate;
      if (trigger) {
        heat++;
        if (turn % visitors.length === 1) hull = Math.max(0, hull - 25);
      }
      next(trigger ? effect + "，热度 +1" : "平静离开");
    };
    $("reset").onclick = () => {
      cash = hull = 100;
      cores = turn = heat = misses = 0;
      draw("每天接待一位异能者。连续两次交付未获晶核，第三次必得。");
    };
    $("reset").click();
  }
  ({civic, canvas, memo, mart})[p.tone]();
})();
