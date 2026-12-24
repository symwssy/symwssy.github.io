/* ==========================================================================
   PORTFOLIO_MOTION — Unified Interactive Motion Engine (司宇萌 Portfolio)
   Synthesizes:
     1. Anime.js v4   (Physics springs, staggered timeline reveals, KPI count-up)
     2. ReactBits.dev (ClickSpark canvas, Magnet pull, DecryptedText scramble)
     3. Aceternity UI (3D Card Tilt + Glare, Floating Glass Dock magnification)
     4. Uiverse.io    (Elastic liquid-ink filter glider, tactile micro-states)
     5. MotionSites   (Scroll progress hairline, hero telemetry choreography)
   ========================================================================== */
(function () {
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const A = window.anime || null;
  const springSnappy = A && A.createSpring ? A.createSpring({ mass: 1, stiffness: 260, damping: 22 }) : "outQuad";
  const springBouncy = A && A.createSpring ? A.createSpring({ mass: 0.9, stiffness: 310, damping: 16 }) : "outBack";

  /* ------------------------------------------------------------------------
     1. MotionSites: Scroll Progress Hairline + Hero Subtle Parallax Fade
     ------------------------------------------------------------------------ */
  function initScrollProgress() {
    const bar = document.getElementById("scrollProgress");
    const metaStrip = document.getElementById("heroMetaStrip");
    const heroStage = document.getElementById("heroStage");
    if (!bar) return;

    let rafId = 0;
    function update() {
      rafId = 0;
      const docHeight = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / docHeight));
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;

      if (metaStrip && heroStage && !reduceMotion) {
        const heroH = Math.max(heroStage.offsetHeight, 500);
        const fade = Math.max(0, 1 - window.scrollY / (heroH * 0.45));
        metaStrip.style.opacity = fade.toFixed(3);
        metaStrip.style.transform = `translate3d(0, ${(window.scrollY * 0.14).toFixed(1)}px, 0)`;
      }
    }

    function schedule() {
      if (!rafId) rafId = requestAnimationFrame(update);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     2. ReactBits.dev: ClickSpark Full-Viewport Radial Burst Canvas
     ------------------------------------------------------------------------ */
  function initClickSpark() {
    if (reduceMotion) return;
    const canvas = document.getElementById("clickSparkCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const sparks = [];
    let running = false;

    function spawnSparks(x, y) {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      const palette = dark
        ? ["#F5F6FA", "#7C8BFF", "#FB923C", "#2DD4BF"]
        : ["#111216", "#4353FF", "#F05D42", "#0D9488"];
      const count = 8;
      const now = performance.now();
      const baseAngle = Math.random() * Math.PI * 0.25;
      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (i / count) * Math.PI * 2;
        sparks.push({
          x,
          y,
          angle,
          color: palette[i % palette.length],
          start: now,
          duration: 380 + Math.random() * 110,
          radius: 18 + Math.random() * 14,
          len: 7 + Math.random() * 4
        });
      }
      if (!running) {
        running = true;
        requestAnimationFrame(draw);
      }
    }

    function draw(now) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        const t = (now - s.start) / s.duration;
        if (t >= 1) {
          sparks.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - t, 3);
        const dist = eased * s.radius;
        const lineLen = s.len * (1 - eased * 0.85);
        const x1 = s.x + Math.cos(s.angle) * dist;
        const y1 = s.y + Math.sin(s.angle) * dist;
        const x2 = s.x + Math.cos(s.angle) * (dist + lineLen);
        const y2 = s.y + Math.sin(s.angle) * (dist + lineLen);

        ctx.strokeStyle = s.color;
        ctx.globalAlpha = Math.max(0, 1 - t) * 0.82;
        ctx.lineWidth = 1.65;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (sparks.length > 0) {
        requestAnimationFrame(draw);
      } else {
        running = false;
      }
    }

    window.addEventListener("pointerdown", e => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      spawnSparks(e.clientX, e.clientY);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     3. ReactBits.dev: Magnet (Spring Magnetic Pull on Buttons & Emblems)
     ------------------------------------------------------------------------ */
  function initMagnet() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll("[data-magnet]").forEach(el => {
      const strength = parseFloat(el.dataset.magnet) || 0.22;
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;
      let active = false;
      let raf = 0;

      function loop() {
        cx += (tx - cx) * 0.22;
        cy += (ty - cy) * 0.22;
        el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
        if (active || Math.abs(cx - tx) > 0.08 || Math.abs(cy - ty) > 0.08) {
          raf = requestAnimationFrame(loop);
        } else {
          el.style.transform = "";
          raf = 0;
        }
      }

      el.addEventListener("pointermove", e => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        tx = Math.max(-14, Math.min(14, relX * strength));
        ty = Math.max(-10, Math.min(10, relY * strength));
        active = true;
        if (!raf) raf = requestAnimationFrame(loop);
      });

      el.addEventListener("pointerleave", () => {
        tx = 0;
        ty = 0;
        active = false;
        if (!raf) raf = requestAnimationFrame(loop);
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. ReactBits.dev: DecryptedText (Monospace Glyph Scramble Reveal)
     ------------------------------------------------------------------------ */
  function initDecryptedText() {
    if (reduceMotion) return;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·";
    const els = Array.from(document.querySelectorAll("[data-decrypt]"));
    if (!els.length) return;

    function runDecrypt(el) {
      if (el._decryptTimer) clearInterval(el._decryptTimer);
      const target = el.dataset.decrypt || el.textContent;
      let frame = 0;
      const total = Math.max(12, target.length + 6);
      el._decryptTimer = setInterval(() => {
        frame++;
        const revealCount = Math.floor((frame / total) * target.length);
        let out = "";
        for (let i = 0; i < target.length; i++) {
          const ch = target[i];
          if (i < revealCount || ch === " " || ch === "/" || ch === "·" || /[\u4e00-\u9fa5]/.test(ch)) {
            out += ch;
          } else {
            out += glyphs[Math.floor(Math.random() * glyphs.length)];
          }
        }
        el.textContent = out;
        if (frame >= total) {
          clearInterval(el._decryptTimer);
          el._decryptTimer = null;
          el.textContent = target;
        }
      }, 28);
    }

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            runDecrypt(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      els.forEach(el => {
        obs.observe(el);
        el.addEventListener("mouseenter", () => runDecrypt(el));
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Aceternity UI: 3D Perspective Card Tilt + Specular Glare
     ------------------------------------------------------------------------ */
  function initTiltCards() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll("[data-tilt]").forEach(card => {
      const maxDeg = parseFloat(card.dataset.tilt) || 6;
      let targetRx = 0;
      let targetRy = 0;
      let curRx = 0;
      let curRy = 0;
      let hovering = false;
      let raf = 0;

      function tick() {
        curRx += (targetRx - curRx) * 0.16;
        curRy += (targetRy - curRy) * 0.16;
        const lift = hovering ? -4 : 0;
        card.style.transform = `perspective(1050px) translate3d(0, ${lift}px, 0) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
        if (hovering || Math.abs(curRx) > 0.05 || Math.abs(curRy) > 0.05) {
          raf = requestAnimationFrame(tick);
        } else {
          card.style.transform = "";
          raf = 0;
        }
      }

      card.addEventListener("pointermove", e => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
        const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
        targetRy = (px - 0.5) * maxDeg * 2;
        targetRx = -(py - 0.5) * maxDeg * 2;
        card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        hovering = true;
        card.classList.add("is-tilting");
        if (!raf) raf = requestAnimationFrame(tick);
      });

      card.addEventListener("pointerleave", () => {
        targetRx = 0;
        targetRy = 0;
        hovering = false;
        card.classList.remove("is-tilting");
        if (!raf) raf = requestAnimationFrame(tick);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Aceternity UI / ReactBits: Floating Glass Dock + Gaussian Magnification
     ------------------------------------------------------------------------ */
  function initFloatingDock() {
    const dock = document.getElementById("floatingDock");
    const hero = document.getElementById("heroStage");
    if (!dock) return;

    const items = Array.from(dock.querySelectorAll(".dock-item"));
    const scales = items.map(() => 1);
    const targetScales = items.map(() => 1);
    let dockRaf = 0;

    function updateDockVisibility() {
      const threshold = hero ? Math.max(hero.offsetHeight * 0.68, 360) : 400;
      const modalOpen =
        document.getElementById("modalBackdrop")?.classList.contains("open") ||
        document.getElementById("cmdBackdrop")?.classList.contains("open");
      dock.classList.toggle("visible", window.scrollY > threshold && !modalOpen);
    }

    window.addEventListener("scroll", updateDockVisibility, { passive: true });
    window.addEventListener("resize", updateDockVisibility, { passive: true });
    if ("MutationObserver" in window) {
      const modalObs = new MutationObserver(updateDockVisibility);
      const mb = document.getElementById("modalBackdrop");
      const cb = document.getElementById("cmdBackdrop");
      if (mb) modalObs.observe(mb, { attributes: true, attributeFilter: ["class"] });
      if (cb) modalObs.observe(cb, { attributes: true, attributeFilter: ["class"] });
    }
    updateDockVisibility();

    // Sync active dock indicator with viewport section
    const sections = ["vibecoding", "internship", "extensions", "about"]
      .map(id => document.getElementById(id))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            items.forEach(it => {
              if (it.dataset.dockTarget) {
                it.classList.toggle("active", it.dataset.dockTarget === entry.target.id);
              }
            });
          }
        });
      }, { rootMargin: "-32% 0px -56% 0px" });
      sections.forEach(sec => spy.observe(sec));
    }

    if (reduceMotion || !finePointer) return;

    function animateDock() {
      let needsMore = false;
      items.forEach((item, idx) => {
        scales[idx] += (targetScales[idx] - scales[idx]) * 0.24;
        const s = scales[idx];
        const lift = (s - 1) * 20;
        item.style.transform = `translate3d(0, ${(-lift).toFixed(2)}px, 0) scale(${s.toFixed(3)})`;
        if (Math.abs(s - targetScales[idx]) > 0.004) needsMore = true;
      });
      if (needsMore) {
        dockRaf = requestAnimationFrame(animateDock);
      } else {
        dockRaf = 0;
      }
    }

    dock.addEventListener("pointermove", e => {
      const sigma = 68;
      items.forEach((item, idx) => {
        const rect = item.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const dist = Math.abs(e.clientX - centerX);
        const boost = Math.exp(-(dist * dist) / (2 * sigma * sigma));
        targetScales[idx] = 1 + boost * 0.42;
      });
      if (!dockRaf) dockRaf = requestAnimationFrame(animateDock);
    });

    dock.addEventListener("pointerleave", () => {
      for (let i = 0; i < targetScales.length; i++) targetScales[i] = 1;
      if (!dockRaf) dockRaf = requestAnimationFrame(animateDock);
    });
  }

  /* ------------------------------------------------------------------------
     7. Uiverse.io: Elastic Sliding Glider for Segmented Filter Bar
     ------------------------------------------------------------------------ */
  function updateFilterGlider(activeBtn) {
    const bar = document.getElementById("vcFilters");
    const glider = document.getElementById("vcFilterGlider");
    if (!bar || !glider) return;
    const target = activeBtn || bar.querySelector(".filter-pill.active");
    if (!target) return;

    const barRect = bar.getBoundingClientRect();
    const btnRect = target.getBoundingClientRect();
    const x = btnRect.left - barRect.left - 4;
    const y = btnRect.top - barRect.top - 4;
    glider.style.width = `${btnRect.width.toFixed(1)}px`;
    glider.style.height = `${btnRect.height.toFixed(1)}px`;
    glider.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    bar.classList.add("glider-ready");
  }

  function initFilterGlider() {
    updateFilterGlider();
    window.addEventListener("resize", () => updateFilterGlider(), { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => updateFilterGlider());
    }
  }

  /* ------------------------------------------------------------------------
     8. Anime.js v4: Hero Choreography, Scroll Spring Staggers & KPI Counters
     ------------------------------------------------------------------------ */
  function initHeroChoreography() {
    if (reduceMotion || !A || !A.createTimeline) return;
    const tl = A.createTimeline({
      defaults: { duration: 680, ease: "outExpo" }
    });

    const statusEl = document.getElementById("heroStatusRow");
    const introEl = document.getElementById("heroBlurredIntro");
    const pills = document.querySelectorAll("#heroPills > *");
    const metaItems = document.querySelectorAll("#heroMetaStrip .mf-meta-item");
    const capySvg = document.getElementById("capySvg");

    if (capySvg) {
      tl.add(capySvg, {
        scale: [1.08, 1],
        duration: 920,
        ease: "outExpo",
        onComplete: () => { capySvg.style.transform = ""; }
      }, 0);
    }

    if (statusEl) {
      tl.add(statusEl, {
        opacity: [0, 1],
        translateY: [14, 0],
        duration: 560,
        ease: springSnappy
      }, 120);
    }

    if (introEl) {
      tl.add(introEl, {
        opacity: [0, 0.62],
        translateY: [16, 0],
        duration: 620
      }, 220);
    }

    if (pills.length) {
      tl.add(pills, {
        opacity: [0, 1],
        translateY: [14, 0],
        scale: [0.95, 1],
        delay: A.stagger(58),
        ease: springSnappy,
        onComplete: () => {
          pills.forEach(p => { p.style.transform = ""; });
        }
      }, 360);
    }

    if (metaItems.length) {
      tl.add(metaItems, {
        opacity: [0, 1],
        translateY: [10, 0],
        delay: A.stagger(55),
        duration: 520
      }, 540);
    }
  }

  function animateFilterCards(cards) {
    if (reduceMotion || !A || !A.animate || !cards || !cards.length) return;
    A.animate(cards, {
      opacity: [0, 1],
      translateY: [18, 0],
      scale: [0.97, 1],
      delay: A.stagger(65),
      ease: springSnappy,
      onComplete: () => {
        cards.forEach(c => { c.style.transform = ""; });
      }
    });
  }

  function initScrollStaggers() {
    if (reduceMotion || !A || !A.animate || !("IntersectionObserver" in window)) return;

    const groups = [
      { container: "#vcContainer", items: ".project-tile" },
      { container: "#vcPrinciples", items: ".principle-cell" },
      { container: "#internshipMetrics", items: ".takeaway-cell" },
      { container: "#internshipNotesList", items: ".note-row" },
      { container: "#extHighlightsGrid", items: ".ext-card" },
      { container: "#extNotesList", items: ".note-row" },
      { container: "#extNowList", items: ".now-item" }
    ];

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const selector = entry.target.dataset.staggerSelector;
        const targets = entry.target.querySelectorAll(selector);
        if (targets.length) {
          A.animate(targets, {
            opacity: [0, 1],
            translateY: [22, 0],
            scale: [0.98, 1],
            delay: A.stagger(68),
            ease: springSnappy,
            onComplete: () => {
              targets.forEach(t => { t.style.transform = ""; });
            }
          });
        }
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    groups.forEach(g => {
      const container = document.querySelector(g.container);
      if (container) {
        container.dataset.staggerSelector = g.items;
        obs.observe(container);
      }
    });
  }

  /* Anime.js v4 Numeric KPI Count-Up (Preserves formatting like "65% → 86%" & "10W+") */
  function initMetricCounters() {
    if (reduceMotion || !A || !A.animate || !("IntersectionObserver" in window)) return;
    const els = Array.from(document.querySelectorAll("[data-count-text]"));
    if (!els.length) return;

    function animateTextNumbers(el) {
      const template = el.dataset.countText || el.textContent;
      const matches = [...template.matchAll(/\d+(?:\.\d+)?/g)];
      if (!matches.length) return;

      const targets = matches.map(m => parseFloat(m[0]));
      const state = { t: 0 };

      A.animate(state, {
        t: [0, 1],
        duration: 980,
        ease: "outExpo",
        onUpdate: () => {
          let idx = 0;
          el.textContent = template.replace(/\d+(?:\.\d+)?/g, raw => {
            const target = targets[idx++];
            const hasDot = raw.includes(".");
            const val = target * state.t;
            return hasDot ? val.toFixed(1) : String(Math.round(val));
          });
        },
        onComplete: () => {
          el.textContent = template;
        }
      });
    }

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateTextNumbers(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.45 });

    els.forEach(el => obs.observe(el));
  }

  /* ------------------------------------------------------------------------
     9. Playful Capybara Pet / Click Spring Reaction (Anime.js + Particles)
     ------------------------------------------------------------------------ */
  let petCount = 0;
  let moodResetTimer = null;
  const moodLines = [
    { emoji: "🍊", text: "稳稳顶住小橘子" },
    { emoji: "✨", text: "开心眨眼 +1" },
    { emoji: "🫧", text: "毛茸茸已充能" },
    { emoji: "👀", text: "继续锁定你的指针" }
  ];

  function petCapybara(ev) {
    petCount++;
    const svgEl = document.getElementById("capySvg");
    const layer = document.getElementById("capyPetLayer");
    const emojiEl = document.getElementById("capyMoodEmoji");
    const textEl = document.getElementById("capyMoodText");
    const hero = document.getElementById("heroStage");

    const mood = moodLines[(petCount - 1) % moodLines.length];
    if (emojiEl && textEl) {
      emojiEl.textContent = mood.emoji;
      textEl.textContent = `${mood.text} (${petCount})`;
      clearTimeout(moodResetTimer);
      moodResetTimer = setTimeout(() => {
        emojiEl.textContent = "👀";
        textEl.textContent = "眼神追踪中 · 点我互动";
      }, 2600);
    }

    if (reduceMotion) return;

    // Gentle Anime.js v4 spring squish-bounce on the Capybara SVG
    if (svgEl && A && A.animate) {
      A.animate(svgEl, {
        scaleX: [1, 1.018, 0.992, 1],
        scaleY: [1, 0.984, 1.01, 1],
        duration: 520,
        ease: springBouncy
      });
    }

    // Spawn 3 floating playful particles from click or Capybara head position
    if (layer && hero) {
      const rect = hero.getBoundingClientRect();
      const baseX = ev && ev.clientX ? ev.clientX - rect.left : rect.width * 0.7;
      const baseY = ev && ev.clientY ? ev.clientY - rect.top : rect.height * 0.36;
      const icons = ["🍊", "✦", "˚"];

      icons.forEach((sym, i) => {
        const node = document.createElement("span");
        node.className = "capy-float-particle";
        node.textContent = sym;
        node.style.left = `${baseX + (i - 1) * 16}px`;
        node.style.top = `${baseY}px`;
        node.style.color = i === 1 ? "#4353FF" : "#F05D42";
        layer.appendChild(node);

        if (A && A.animate) {
          A.animate(node, {
            translateY: [0, -(46 + i * 16 + Math.random() * 18)],
            translateX: [0, (i - 1) * (18 + Math.random() * 14)],
            scale: [0.5, 1.15, 0.7],
            opacity: [0, 1, 0],
            rotate: [0, (i - 1) * 24],
            duration: 880 + i * 90,
            ease: "outCubic",
            onComplete: () => node.remove()
          });
        } else {
          setTimeout(() => node.remove(), 600);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Public Init API
     ------------------------------------------------------------------------ */
  window.PORTFOLIO_MOTION = {
    init(opts) {
      const deferHero = opts && opts.deferHero;
      initScrollProgress();
      initClickSpark();
      initMagnet();
      initDecryptedText();
      initTiltCards();
      initFloatingDock();
      initFilterGlider();
      if (!deferHero) initHeroChoreography();
      initScrollStaggers();
      initMetricCounters();
    },
    playHeroReveal: initHeroChoreography,
    updateFilterGlider,
    animateFilterCards,
    petCapybara
  };
})();
