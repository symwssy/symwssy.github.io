/* ==========================================================================
   PORTFOLIO_MOTION — Flagship Interactive Motion Engine (司宇萌 Portfolio)
   Synthesizes:
     1. Anime.js v4   (Physics springs, FlipWords, Floating Cards, KPI counters)
     2. ReactBits.dev (Fluid Aurora + Ribbon Cursor Trail, ClickSpark, Magnet,
                       DecryptedText, Scroll-Velocity Marquee)
     3. Aceternity UI (Tracing Beam, 3D Card Tilt + Glare, Floating Glass Dock)
     4. Uiverse.io    (Elastic Filter Glider, 3D Tactile Press, Copy Morph)
     5. MotionSites   (Scroll progress hairline, layered Hero parallax diorama)
   ========================================================================== */
(function () {
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const A = window.anime || null;
  const springSnappy = A && A.createSpring ? A.createSpring({ mass: 1, stiffness: 260, damping: 22 }) : "outQuad";
  const springBouncy = A && A.createSpring ? A.createSpring({ mass: 0.88, stiffness: 320, damping: 15 }) : "outBack";

  /* ------------------------------------------------------------------------
     1. Seoul Street Full-Screen Stepped Deck Engine (About -> Vibe -> Intern -> Ext)
        Exact Impulse/Sustained wheel detection, 1100ms cooldown + 1-deep queue,
        touch swipe, keyboard arrows, fixed sliding tab underline & per-slide build()
     ------------------------------------------------------------------------ */
  function runDecryptOnElement(el) {
    if (!el || reduceMotion) return;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·";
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
    }, 26);
  }

  function animateTextNumbers(el) {
    if (!el || reduceMotion || !A || !A.animate) return;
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
      onComplete: () => { el.textContent = template; }
    });
  }

  function initSteppedDeck(options) {
    const track = document.getElementById("ssTrack");
    const slides = Array.from(document.querySelectorAll(".ss-sec"));
    const tabsWrap = document.getElementById("ssTabs");
    const tabs = Array.from(document.querySelectorAll("[data-slide-tab]"));
    const tabLine = document.getElementById("ssTabLine");
    const dots = Array.from(document.querySelectorAll("[data-slide-dot]"));
    const navEl = document.getElementById("siteNav");
    if (!track || !slides.length) return null;

    const total = slides.length;
    let currentIdx = Math.max(0, Math.min(total - 1, options.initialSlide || 0));
    let isSliding = false;
    let lastStepAt = 0;
    let queuedDir = 0;
    let queueTimer = null;

    function syncTabUnderline() {
      if (!tabsWrap || !tabLine) return;
      const activeTab = tabs[currentIdx];
      if (!activeTab) return;
      const wrapRect = tabsWrap.getBoundingClientRect();
      const tabRect = activeTab.getBoundingClientRect();
      const left = tabRect.left - wrapRect.left;
      tabLine.style.width = `${tabRect.width.toFixed(1)}px`;
      tabLine.style.transform = `translate3d(${left.toFixed(1)}px, 0, 0)`;
    }

    function updateChrome(i) {
      tabs.forEach((t, idx) => t.classList.toggle("on", idx === i));
      dots.forEach((d, idx) => d.classList.toggle("on", idx === i));
      if (navEl) navEl.dataset.onSurface = String(i > 0);
      syncTabUnderline();
    }

    function build(i) {
      const slide = slides[i];
      if (!slide || slide.dataset.built === "true") return;
      slide.dataset.built = "true";

      if (i === 0) {
        if (options.skipDropIntro) setFinishedHeroState(options);
        else playCapyDropBuild(options);
        return;
      }

      slide.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
      slide.querySelectorAll("[data-decrypt]").forEach(el => runDecryptOnElement(el));

      if (i === 1) {
        setTimeout(() => updateFilterGlider(), 40);
      }

      const targets = slide.querySelectorAll(".ss-anim-item, .project-tile, .principle-cell, .ext-card");
      if (!reduceMotion && A && A.animate && targets.length) {
        A.animate(targets, {
          opacity: [0, 1],
          translateY: [22, 0],
          scale: [0.975, 1],
          delay: A.stagger(58),
          duration: 580,
          ease: springSnappy,
          onComplete: () => {
            targets.forEach(t => { t.style.transform = ""; });
          }
        });
      } else {
        targets.forEach(t => { t.style.opacity = "1"; t.style.transform = ""; });
      }

      slide.querySelectorAll("[data-count-text]").forEach(el => animateTextNumbers(el));
    }

    function goTo(i, goOpts) {
      const opts = goOpts || {};
      const next = Math.max(0, Math.min(total - 1, i));
      if (!opts.force && (next === currentIdx || isSliding)) return;

      currentIdx = next;
      updateChrome(currentIdx);

      const instant = Boolean(opts.instant || reduceMotion);
      if (instant) {
        track.classList.add("no-anim");
        track.style.transform = `translate3d(0, ${-currentIdx * 100}%, 0)`;
        void track.offsetHeight;
        track.classList.remove("no-anim");
        isSliding = false;
        build(currentIdx);
        return;
      }

      isSliding = true;
      track.style.transform = `translate3d(0, ${-currentIdx * 100}%, 0)`;
      setTimeout(() => {
        isSliding = false;
        build(currentIdx);
      }, 800);
    }

    function step(dir) {
      if (!dir) return;
      const target = currentIdx + (dir > 0 ? 1 : -1);
      if (target < 0 || target >= total) return;

      const now = performance.now();
      const elapsed = now - lastStepAt;
      if (elapsed < 1100 || isSliding) {
        queuedDir = dir > 0 ? 1 : -1;
        if (!queueTimer) {
          const wait = Math.max(120, 1100 - elapsed);
          queueTimer = setTimeout(() => {
            queueTimer = null;
            const d = queuedDir;
            queuedDir = 0;
            if (d) step(d);
          }, wait);
        }
        return;
      }

      lastStepAt = now;
      goTo(target);
    }

    function isModalOpen() {
      return Boolean(
        document.getElementById("modalBackdrop")?.classList.contains("open") ||
        document.getElementById("cmdBackdrop")?.classList.contains("open")
      );
    }

    function canInnerScroll(dir) {
      const box = slides[currentIdx]?.querySelector(".ss-scroll-box");
      if (!box) return false;
      if (box.scrollHeight <= box.clientHeight + 8) return false;
      if (dir > 0) return box.scrollTop + box.clientHeight < box.scrollHeight - 4;
      return box.scrollTop > 4;
    }

    // Exact Seoul Street Wheel Impulse / Sustained Detector
    const recentDeltas = [];
    let lastWheelTime = 0;
    let prevAbsDelta = 0;
    let armed = true;

    window.addEventListener("wheel", e => {
      if (isModalOpen()) return;
      const scale = e.deltaMode === 1 ? 33 : (e.deltaMode === 2 ? window.innerHeight : 1);
      const dy = e.deltaY * scale;
      const dx = e.deltaX * scale;
      const primary = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      if (Math.abs(primary) < 1) return;

      const dir = primary > 0 ? 1 : -1;
      if (canInnerScroll(dir)) return;

      e.preventDefault();

      const now = performance.now();
      const absD = Math.abs(primary);
      const isNewRun = (now - lastWheelTime) > 180;
      if (isNewRun) {
        recentDeltas.length = 0;
        armed = true;
      } else if (absD < prevAbsDelta * 0.97) {
        armed = true;
      }

      const avgPrev4 = recentDeltas.length
        ? recentDeltas.slice(-4).reduce((s, v) => s + v, 0) / Math.min(4, recentDeltas.length)
        : 0;

      const isImpulse = armed && (isNewRun || absD > 1.35 * avgPrev4 + 2);
      const isSustained =
        recentDeltas.length >= 2 &&
        absD >= 0.98 * avgPrev4 &&
        absD >= 8 &&
        (now - lastStepAt) >= 1100;

      if (isImpulse) {
        armed = false;
        step(dir);
      } else if (isSustained) {
        step(dir);
      }

      recentDeltas.push(absD);
      if (recentDeltas.length > 8) recentDeltas.shift();
      prevAbsDelta = absD;
      lastWheelTime = now;
    }, { passive: false });

    // Touch Swipe (>42px vertical, once per touch)
    let touchStartY = 0;
    let touchStartX = 0;
    let touchStepped = false;
    window.addEventListener("touchstart", e => {
      if (isModalOpen() || e.touches.length !== 1) return;
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
      touchStepped = false;
    }, { passive: true });

    window.addEventListener("touchmove", e => {
      if (touchStepped || isModalOpen() || e.touches.length !== 1) return;
      const dy = touchStartY - e.touches[0].clientY;
      const dx = touchStartX - e.touches[0].clientX;
      if (Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(dx)) {
        const dir = dy > 0 ? 1 : -1;
        if (canInnerScroll(dir)) return;
        touchStepped = true;
        step(dir);
      }
    }, { passive: true });

    // Keyboard Arrows / PageUp / PageDown / Space / 1-4
    document.addEventListener("keydown", e => {
      if (isModalOpen()) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goTo(total - 1);
      } else if (/^[1-4]$/.test(e.key)) {
        goTo(Number(e.key) - 1);
      }
    });

    // Tabs, Dots, Chevrons & Jump Controls
    tabs.forEach(tab => tab.addEventListener("click", () => goTo(Number(tab.dataset.slideTab))));
    dots.forEach(dot => dot.addEventListener("click", () => goTo(Number(dot.dataset.slideDot))));
    document.querySelectorAll("[data-slide-jump]").forEach(el => {
      el.addEventListener("click", e => {
        e.preventDefault();
        goTo(Number(el.dataset.slideJump));
      });
    });
    document.querySelectorAll("[data-slide-next]").forEach(btn => {
      btn.addEventListener("click", () => step(1));
    });

    window.addEventListener("resize", syncTabUnderline, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncTabUnderline);
    }

    // Initialize at starting slide (0 = About with Orange Drop, or hash slide if returning from inner page)
    goTo(currentIdx, { instant: true, force: true });

    window.__deck = {
      goTo,
      step,
      build,
      getIdx: () => currentIdx
    };
    return window.__deck;
  }

  /* ------------------------------------------------------------------------
     2. ReactBits.dev: Interactive Aurora Orbs + Fluid Ribbon Cursor Trail
     ------------------------------------------------------------------------ */
  function initHeroFluidCanvas() {
    if (reduceMotion) return;
    const canvas = document.getElementById("heroFluidCanvas");
    const hero = document.getElementById("heroStage");
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 1280;
    let h = 760;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    function resize() {
      const rect = hero.getBoundingClientRect();
      w = Math.max(rect.width, 320);
      h = Math.max(rect.height, 420);
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    let pointerX = w * 0.34;
    let pointerY = h * 0.48;
    const trail = [];
    const maxTrail = 24;

    hero.addEventListener("pointermove", e => {
      const rect = hero.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      trail.push({ x: pointerX, y: pointerY, life: 1 });
      if (trail.length > maxTrail) trail.shift();
    }, { passive: true });

    const orbs = [
      { bx: 0.16, by: 0.24, r: 290, color: "rgba(67, 83, 255, 0.115)", speed: 0.00075, phase: 0.2 },
      { bx: 0.42, by: 0.72, r: 260, color: "rgba(251, 146, 60, 0.105)", speed: 0.00062, phase: 2.1 },
      { bx: 0.28, by: 0.48, r: 240, color: "rgba(20, 184, 166, 0.085)", speed: 0.00084, phase: 4.3 }
    ];

    let visible = true;
    if ("IntersectionObserver" in window) {
      const visObs = new IntersectionObserver(entries => {
        visible = entries[0] ? entries[0].isIntersecting : true;
      }, { threshold: 0.02 });
      visObs.observe(hero);
    }

    function draw(now) {
      if (visible) {
        ctx.clearRect(0, 0, w, h);

        // Soft drifting iridescent studio aurora blobs attracted gently to cursor
        orbs.forEach((orb, idx) => {
          const driftX = Math.sin(now * orb.speed + orb.phase) * 58;
          const driftY = Math.cos(now * orb.speed * 0.85 + orb.phase) * 38;
          const pull = idx === 0 ? 0.16 : 0.08;
          const cx = orb.bx * w + driftX + (pointerX - orb.bx * w) * pull;
          const cy = orb.by * h + driftY + (pointerY - orb.by * h) * pull;
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, orb.r);
          grad.addColorStop(0, orb.color);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, orb.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Silky luminous ribbon cursor wake
        if (trail.length > 2) {
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const ratio = i / trail.length;
            ctx.strokeStyle =
              i % 2 === 0
                ? `rgba(67, 83, 255, ${(ratio * p1.life * 0.34).toFixed(3)})`
                : `rgba(240, 93, 66, ${(ratio * p1.life * 0.30).toFixed(3)})`;
            ctx.lineWidth = Math.max(1.2, ratio * 7.5 * p1.life);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= 0.036;
          if (trail[i].life <= 0) trail.splice(i, 1);
        }
      }
      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     3. Aceternity UI: FlipWords Kinetic Headline Cycler (Anime.js v4)
     ------------------------------------------------------------------------ */
  let flipTimer = null;
  function initFlipWords() {
    const prefixEl = document.getElementById("heroFlipPrefix");
    const wordEl = document.getElementById("heroFlipWord");
    if (!prefixEl || !wordEl || reduceMotion) return;

    const pairs = [
      { prefix: "用 Vibe Coding", word: "把想法变成作品" },
      { prefix: "为严肃场景打造", word: "可信 AI Agent" },
      { prefix: "用清晰规则设计", word: "高张力游戏与内容" }
    ];
    let idx = 0;

    clearInterval(flipTimer);
    flipTimer = setInterval(() => {
      idx = (idx + 1) % pairs.length;
      const next = pairs[idx];

      if (A && A.animate) {
        A.animate([prefixEl, wordEl], {
          opacity: [1, 0],
          translateY: [0, -14],
          duration: 240,
          ease: "inQuad",
          onComplete: () => {
            prefixEl.textContent = next.prefix;
            wordEl.textContent = next.word;
            A.animate(prefixEl, {
              opacity: [0, 1],
              translateY: [14, 0],
              duration: 420,
              ease: springSnappy
            });
            A.animate(wordEl, {
              opacity: [0, 1],
              translateY: [18, 0],
              scale: [0.92, 1],
              duration: 480,
              ease: springBouncy
            });
          }
        });
      } else {
        prefixEl.textContent = next.prefix;
        wordEl.textContent = next.word;
      }
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     4. MotionSites / Aceternity: Floating 3D Hero Cards (Levitation + Parallax)
     ------------------------------------------------------------------------ */
  function initFloatingHeroCards() {
    if (reduceMotion) return;
    const cards = Array.from(document.querySelectorAll(".hero-float-card"));
    if (!cards.length) return;

    let normX = 0;
    let normY = 0;
    let curX = 0;
    let curY = 0;

    if (finePointer) {
      window.addEventListener("mousemove", e => {
        normX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
        normY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      }, { passive: true });
    }

    function tick(now) {
      curX += (normX - curX) * 0.08;
      curY += (normY - curY) * 0.08;
      cards.forEach((card, i) => {
        const depth = parseFloat(card.dataset.parallax) || 18;
        const bobY = Math.sin(now * 0.0017 + i * 2.1) * 7;
        const px = -curX * depth;
        const py = -curY * (depth * 0.6) + bobY;
        const rot = curX * (i === 1 ? -2.2 : 1.8);
        card.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     5. ReactBits / MotionSites: Scroll-Velocity Kinetic Marquee
     ------------------------------------------------------------------------ */
  function initVelocityMarquee() {
    const bar = document.getElementById("heroMarqueeBar");
    const track = document.getElementById("heroMarqueeTrack");
    if (!bar || !track || reduceMotion) return;

    let offset = 0;
    let boost = 0;
    let lastScrollY = window.scrollY;
    let hovered = false;

    bar.addEventListener("mouseenter", () => { hovered = true; });
    bar.addEventListener("mouseleave", () => { hovered = false; });

    window.addEventListener("scroll", () => {
      const delta = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      boost = Math.min(8, boost + delta * 0.085);
    }, { passive: true });

    function tick() {
      const firstGroup = track.firstElementChild;
      const loopWidth = firstGroup ? firstGroup.offsetWidth : 1200;
      const baseSpeed = hovered ? 0.22 : 0.78;
      boost *= 0.92;
      offset += baseSpeed + boost;
      if (offset >= loopWidth) offset -= loopWidth;
      track.style.transform = `translate3d(${(-offset).toFixed(2)}px, 0, 0)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     6. ReactBits.dev: ClickSpark Full-Viewport Radial Burst Canvas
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
      const count = 10;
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
          duration: 420 + Math.random() * 120,
          radius: 24 + Math.random() * 16,
          len: 9 + Math.random() * 5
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
        const lineLen = s.len * (1 - eased * 0.84);
        const x1 = s.x + Math.cos(s.angle) * dist;
        const y1 = s.y + Math.sin(s.angle) * dist;
        const x2 = s.x + Math.cos(s.angle) * (dist + lineLen);
        const y2 = s.y + Math.sin(s.angle) * (dist + lineLen);

        ctx.strokeStyle = s.color;
        ctx.globalAlpha = Math.max(0, 1 - t) * 0.88;
        ctx.lineWidth = 2;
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
     7. ReactBits.dev: Magnet (Spring Magnetic Pull)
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
     8. ReactBits.dev: DecryptedText (Monospace Glyph Scramble Reveal)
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
     9. Aceternity UI: 3D Perspective Card Tilt + Specular Glare
     ------------------------------------------------------------------------ */
  function initTiltCards() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll("[data-tilt]").forEach(card => {
      const maxDeg = parseFloat(card.dataset.tilt) || 7;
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
     10. Aceternity / ReactBits: Floating Glass Dock + Gaussian Magnification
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
      const threshold = hero ? Math.max(hero.offsetHeight * 0.65, 360) : 400;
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
        targetScales[idx] = 1 + boost * 0.44;
      });
      if (!dockRaf) dockRaf = requestAnimationFrame(animateDock);
    });

    dock.addEventListener("pointerleave", () => {
      for (let i = 0; i < targetScales.length; i++) targetScales[i] = 1;
      if (!dockRaf) dockRaf = requestAnimationFrame(animateDock);
    });
  }

  /* ------------------------------------------------------------------------
     11. Uiverse.io: Elastic Sliding Glider for Segmented Filter Bar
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
     12. Seoul Street Inspired Drop-Build Choreography:
         Big Orange shrinks & drops -> lands on centered Capybara's head ->
         Squish + citrus burst + blink -> Capybara glides to right side ->
         SVG stroke-draws About panel & reveals copy!
     ------------------------------------------------------------------------ */
  let activeDropTimeline = null;

  function setFinishedHeroState(opts) {
    const hero = document.getElementById("heroStage");
    const dropStage = document.getElementById("capyDropStage");
    const dropOrange = document.getElementById("capyDropOrange");
    const finalImg = document.getElementById("capyFinalImg");
    const earRig = document.getElementById("capyEarRig");
    const orangeShadow = document.getElementById("capyOrangeShadow");
    const burstGroup = document.getElementById("capyBurstGroup");
    const aboutPanel = document.getElementById("heroAboutPanel");
    const badgeRig = document.getElementById("badgeRig");
    const vignette = document.getElementById("heroVignette");
    const floatStage = document.getElementById("heroFloatStage");
    const ticks = document.querySelectorAll(".about-tick");
    const drawPaths = document.querySelectorAll(".about-draw-path, .about-draw-line, .about-draw-accent");
    const staggers = document.querySelectorAll(".about-stagger");

    window.PORTFOLIO_EYE_OVERRIDE = { active: false, x: 939, y: 145 };
    if (hero) hero.classList.remove("is-dropping");
    if (dropStage) dropStage.style.transform = "translate3d(0px, 0px, 0px) scale(1)";
    if (dropOrange) {
      dropOrange.style.opacity = "0";
      dropOrange.style.transform = "";
    }
    if (finalImg) finalImg.setAttribute("opacity", "1");
    if (earRig) earRig.setAttribute("opacity", "1");
    if (orangeShadow) orangeShadow.setAttribute("opacity", "0");
    if (burstGroup) burstGroup.setAttribute("opacity", "0");
    if (vignette) vignette.style.opacity = "1";
    if (floatStage) floatStage.style.opacity = "1";
    if (badgeRig) {
      badgeRig.classList.add("visible");
      badgeRig.style.opacity = "1";
      badgeRig.style.transform = "";
    }
    const windStreaks = document.getElementById("capyWindStreaks");
    if (windStreaks) windStreaks.setAttribute("opacity", "0");
    const bodyGroup = document.getElementById("capyBodyGroup");
    if (bodyGroup) bodyGroup.style.transform = "";
    window.__LANYARD_WANTED_MODE = "settled";
    if (window.PORTFOLIO_LANYARD && window.PORTFOLIO_LANYARD.showSettled) {
      window.PORTFOLIO_LANYARD.showSettled();
    }
    if (aboutPanel) {
      aboutPanel.classList.remove("drawing");
      aboutPanel.classList.add("drawn");
      aboutPanel.style.opacity = "1";
    }
    drawPaths.forEach(p => { p.style.strokeDashoffset = "0"; });
    ticks.forEach(t => { t.style.opacity = "1"; });
    staggers.forEach(el => { el.style.opacity = "1"; el.style.transform = ""; });

    if (opts && opts.onAboutReveal) opts.onAboutReveal();
  }

  function playCapyDropBuild(opts) {
    const options = opts || {};
    const hero = document.getElementById("heroStage");
    const dropStage = document.getElementById("capyDropStage");
    const bodyGroup = document.getElementById("capyBodyGroup");
    const dropOrange = document.getElementById("capyDropOrange");
    const finalImg = document.getElementById("capyFinalImg");
    const earRig = document.getElementById("capyEarRig");
    const orangeShadow = document.getElementById("capyOrangeShadow");
    const burstGroup = document.getElementById("capyBurstGroup");
    const burstRing = document.getElementById("capyBurstRing");
    const burstRing2 = document.getElementById("capyBurstRing2");
    const windStreaks = document.getElementById("capyWindStreaks");
    const aboutPanel = document.getElementById("heroAboutPanel");
    const badgeRig = document.getElementById("badgeRig");
    const vignette = document.getElementById("heroVignette");
    const floatStage = document.getElementById("heroFloatStage");
    const floatCards = Array.from(document.querySelectorAll(".hero-float-card"));
    const drawOuter = document.querySelector(".about-draw-path");
    const drawLine = document.querySelector(".about-draw-line");
    const drawAccent = document.querySelector(".about-draw-accent");
    const ticks = Array.from(document.querySelectorAll(".about-tick"));
    const staggers = Array.from(document.querySelectorAll(".about-stagger"));

    if (activeDropTimeline && activeDropTimeline.pause) {
      activeDropTimeline.pause();
    }

    if (reduceMotion || !A || !A.createTimeline || !dropStage || !dropOrange) {
      setFinishedHeroState(options);
      return;
    }

    const isMobile = window.innerWidth <= 767;
    const centerShift = isMobile ? "0%" : (window.innerWidth <= 1080 ? "-14%" : "-19.5%");
    const startScale = isMobile ? 1.0 : 1.06;

    // 1. Reset Stage to Frame 0: Pure White Sky -> ONLY Big 3D Orange centered; Capybara waits off-screen below!
    if (hero) hero.classList.add("is-dropping");
    if (vignette) vignette.style.opacity = "0";
    if (floatStage) floatStage.style.opacity = "0";
    if (finalImg) finalImg.setAttribute("opacity", "0");
    if (earRig) earRig.setAttribute("opacity", "0");
    if (orangeShadow) orangeShadow.setAttribute("opacity", "0");
    if (burstGroup) burstGroup.setAttribute("opacity", "0");
    if (windStreaks) {
      windStreaks.setAttribute("opacity", "0");
      windStreaks.style.transform = "translateY(140px)";
    }

    dropStage.style.transform = `translateX(${centerShift}) scale(${startScale})`;
    if (bodyGroup) bodyGroup.style.transform = "translateY(780px) scaleX(1) scaleY(1)";
    dropOrange.style.opacity = "0";
    dropOrange.style.transform = "translateY(220px) scale(1.7) rotate(-22deg)";

    window.__LANYARD_WANTED_MODE = "hidden";
    if (window.PORTFOLIO_LANYARD && window.PORTFOLIO_LANYARD.hide) {
      window.PORTFOLIO_LANYARD.hide();
    }
    if (badgeRig) {
      badgeRig.classList.remove("visible");
      badgeRig.style.opacity = "0";
      badgeRig.style.transform = "translateY(-56px) rotate(-7deg)";
    }
    if (aboutPanel) {
      aboutPanel.classList.remove("drawn", "drawing");
      aboutPanel.style.opacity = "0";
    }
    [drawOuter, drawLine, drawAccent].forEach(p => {
      if (p) p.style.strokeDashoffset = "1000";
    });
    ticks.forEach(t => { t.style.opacity = "0"; t.style.transform = "scale(0.5)"; });
    staggers.forEach(el => { el.style.opacity = "0"; el.style.transform = "translateY(18px)"; });

    // Capybara's eyes look straight UP as it rises into camera frame!
    const eyeState = { y: -220 };
    window.PORTFOLIO_EYE_OVERRIDE = { active: true, x: 939, y: -220 };

    const tl = A.createTimeline({ autoplay: true });
    activeDropTimeline = tl;

    // BEAT 0 (60ms – 560ms): Big 3D Tangerine Appears Center-Screen in Pure White Sky!
    tl.add(dropOrange, {
      opacity: [0, 1],
      scale: [1.55, 2.75],
      rotate: [-22, -6],
      translateY: [240, 215],
      duration: 480,
      ease: "outBack"
    }, 60);

    // BEAT 1 (580ms – 1500ms): Camera Follows Falling Orange Downward -> Capybara Rises From Below to Catch It!
    tl.add(dropOrange, {
      translateY: [215, 0],
      scale: [2.75, 1],
      rotate: [-6, 0],
      duration: 920,
      ease: "inOutCubic"
    }, 580);

    if (bodyGroup) {
      tl.add(bodyGroup, {
        translateY: [780, 0],
        duration: 920,
        ease: "inOutCubic"
      }, 580);
    }

    if (windStreaks) {
      tl.add(windStreaks, {
        opacity: [0, 0.9, 0],
        translateY: [180, -340],
        duration: 840,
        ease: "inOutQuad"
      }, 600);
    }

    tl.add(eyeState, {
      y: [-220, 155],
      duration: 920,
      ease: "inOutCubic",
      onUpdate: () => {
        if (window.PORTFOLIO_EYE_OVERRIDE) {
          window.PORTFOLIO_EYE_OVERRIDE.y = eyeState.y;
        }
      }
    }, 580);

    if (orangeShadow) {
      tl.add(orangeShadow, {
        opacity: [0, 0.9],
        duration: 240,
        ease: "inQuad"
      }, 1280);
    }

    // BEAT 2 (1500ms – 1900ms): Smooth Landing Settle + Subtle Citrus Ring + Single Calm Blink
    tl.call(() => {
      if (options.onImpact) options.onImpact();
      if (burstGroup) burstGroup.setAttribute("opacity", "1");
    }, 1500);

    if (bodyGroup) {
      tl.add(bodyGroup, {
        translateY: [0, 7, 0],
        duration: 380,
        ease: "outQuad"
      }, 1500);
    }

    tl.add(dropOrange, {
      translateY: [0, -10, 0],
      duration: 340,
      ease: "outQuad",
      onComplete: () => {
        if (finalImg) finalImg.setAttribute("opacity", "1");
        if (earRig) earRig.setAttribute("opacity", "1");
        dropOrange.style.opacity = "0";
        if (orangeShadow) orangeShadow.setAttribute("opacity", "0");
      }
    }, 1500);

    if (burstGroup && burstRing && burstRing2) {
      tl.add(burstGroup, {
        scale: [0.45, 1.48],
        opacity: [1, 0],
        duration: 540,
        ease: "outExpo",
        onComplete: () => { burstGroup.setAttribute("opacity", "0"); }
      }, 1500);
    }

    // BEAT 3 (1960ms – 2840ms): Capybara Glides Smoothly from Center to Right Side (Seoul Street 0.88s curve!)
    tl.add(dropStage, {
      translateX: [centerShift, "0%"],
      scale: [startScale, 1],
      duration: 880,
      ease: "cubicBezier(0.65, 0, 0.35, 1)",
      onComplete: () => {
        window.PORTFOLIO_EYE_OVERRIDE = { active: false, x: 939, y: 145 };
        if (hero) hero.classList.remove("is-dropping");
      }
    }, 1960);

    if (vignette) {
      tl.add(vignette, {
        opacity: [0, 1],
        duration: 680,
        ease: "outQuad"
      }, 2140);
    }

    // BEAT 4 (2280ms – 3200ms): React Bits Three.js 3D Physics Lanyard ID Badge Swings Into Place on Left!
    tl.call(() => {
      window.__LANYARD_WANTED_MODE = "intro";
      if (window.PORTFOLIO_LANYARD && window.PORTFOLIO_LANYARD.triggerIntro) {
        window.PORTFOLIO_LANYARD.triggerIntro();
      }
      if (badgeRig) badgeRig.classList.add("visible");
      if (aboutPanel) {
        aboutPanel.classList.add("drawing");
        aboutPanel.style.opacity = "1";
      }
      if (options.onAboutReveal) options.onAboutReveal();
    }, 2280);

    if (badgeRig) {
      tl.add(badgeRig, {
        opacity: [0, 1],
        translateY: [-56, 0],
        duration: 620,
        ease: springSnappy
      }, 2280);
      tl.add(badgeRig, {
        rotate: [-7, 4.2, -2, 0.8, 0],
        duration: 1180,
        ease: "outQuad",
        onComplete: () => { badgeRig.style.transform = ""; }
      }, 2280);
    }

    if (drawOuter) {
      tl.add(drawOuter, {
        strokeDashoffset: [1000, 0],
        duration: 920,
        ease: "inOutCubic"
      }, 2280);
    }

    if (drawLine) {
      tl.add(drawLine, {
        strokeDashoffset: [1000, 0],
        duration: 620,
        ease: "outExpo"
      }, 2480);
    }

    if (drawAccent) {
      tl.add(drawAccent, {
        strokeDashoffset: [1000, 0],
        duration: 520,
        ease: "outExpo"
      }, 2560);
    }

    if (ticks.length) {
      tl.add(ticks, {
        opacity: [0, 1],
        scale: [0.4, 1],
        delay: A.stagger(55),
        duration: 360,
        ease: springBouncy
      }, 2520);
    }

    if (staggers.length) {
      tl.add(staggers, {
        opacity: [0, 1],
        translateY: [18, 0],
        delay: A.stagger(75),
        duration: 560,
        ease: springSnappy,
        onComplete: () => {
          if (aboutPanel) {
            aboutPanel.classList.remove("drawing");
            aboutPanel.classList.add("drawn");
          }
          staggers.forEach(el => { el.style.transform = ""; });
        }
      }, 2500);
    }

    // Float showcase cards settle in cleanly around the right-side Capybara
    if (floatStage) {
      tl.add(floatStage, {
        opacity: [0, 1],
        duration: 450,
        ease: "outQuad"
      }, 2380);
    }
    if (floatCards.length) {
      tl.add(floatCards, {
        scale: [0.88, 1],
        delay: A.stagger(85),
        duration: 620,
        ease: springBouncy
      }, 2380);
    }
  }

  function animateFilterCards(cards) {
    if (reduceMotion || !A || !A.animate || !cards || !cards.length) return;
    A.animate(cards, {
      opacity: [0, 1],
      translateY: [22, 0],
      scale: [0.96, 1],
      delay: A.stagger(68),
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
            translateY: [26, 0],
            scale: [0.97, 1],
            delay: A.stagger(72),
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
        duration: 1020,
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
     13. Playful Capybara Pet / Click Spring Reaction (Anime.js + Particles)
     ------------------------------------------------------------------------ */
  let petCount = 0;
  let moodResetTimer = null;
  const moodLines = [
    { emoji: "🍊", text: "稳稳顶住小橘子" },
    { emoji: "✨", text: "开心眨眼 +1" },
    { emoji: "🫧", text: "毛茸茸能量满格" },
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
    if (window.PORTFOLIO_LANYARD && window.PORTFOLIO_LANYARD.setMoodLabel) {
      window.PORTFOLIO_LANYARD.setMoodLabel(`${mood.emoji}  ${mood.text}`);
    }
    if (emojiEl && textEl) {
      emojiEl.textContent = mood.emoji;
      textEl.textContent = `${mood.text} (${petCount})`;
      clearTimeout(moodResetTimer);
      moodResetTimer = setTimeout(() => {
        emojiEl.textContent = "🍊";
        textEl.textContent = "摸摸水豚 · 眼神追踪中";
        if (window.PORTFOLIO_LANYARD && window.PORTFOLIO_LANYARD.setMoodLabel) {
          window.PORTFOLIO_LANYARD.setMoodLabel("🍊  稳稳接住橘子");
        }
      }, 2600);
    }

    if (reduceMotion) return;

    if (svgEl && A && A.animate) {
      A.animate(svgEl, {
        scaleX: [1, 1.026, 0.986, 1],
        scaleY: [1, 0.976, 1.016, 1],
        duration: 560,
        ease: springBouncy
      });
    }

    if (layer && hero) {
      const rect = hero.getBoundingClientRect();
      const baseX = ev && ev.clientX ? ev.clientX - rect.left : rect.width * 0.68;
      const baseY = ev && ev.clientY ? ev.clientY - rect.top : rect.height * 0.36;
      const icons = ["🍊", "✦", "˚", "✨", "🍊"];

      icons.forEach((sym, i) => {
        const node = document.createElement("span");
        node.className = "capy-float-particle";
        node.textContent = sym;
        node.style.left = `${baseX + (i - 2) * 14}px`;
        node.style.top = `${baseY}px`;
        node.style.color = i % 2 === 1 ? "#4353FF" : "#F05D42";
        layer.appendChild(node);

        if (A && A.animate) {
          A.animate(node, {
            translateY: [0, -(58 + i * 16 + Math.random() * 22)],
            translateX: [0, (i - 2) * (20 + Math.random() * 14)],
            scale: [0.4, 1.25, 0.65],
            opacity: [0, 1, 0],
            rotate: [0, (i - 2) * 28],
            duration: 940 + i * 85,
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
      const options = opts || {};
      initHeroFluidCanvas();
      initFlipWords();
      initFloatingHeroCards();
      initClickSpark();
      initMagnet();
      initDecryptedText();
      initTiltCards();
      initFilterGlider();
      const deck = initSteppedDeck(options);
      if (!deck) {
        if (options.skipDropIntro) setFinishedHeroState(options);
        else playCapyDropBuild(options);
        initScrollStaggers();
        initMetricCounters();
      }
    },
    playCapyDropBuild,
    updateFilterGlider,
    animateFilterCards,
    petCapybara
  };
})();
