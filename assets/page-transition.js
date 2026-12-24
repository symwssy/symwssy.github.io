/* ==========================================================================
   PAGE_TRANSITION — Unmissable Cinematic Opening Curtain & 5-Column Transitions
   Powered by Anime.js v4 with graceful fallback & BFCache safety.
   ========================================================================== */
(function () {
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const A = window.anime || null;

  function clearCurtain() {
    const curtain = document.getElementById("pageCurtain");
    if (curtain) {
      curtain.classList.add("idle");
      curtain.classList.remove("is-exit", "is-enter");
      curtain.querySelectorAll(".curtain-col").forEach(c => {
        c.style.transform = "";
      });
      const badge = curtain.querySelector(".curtain-badge");
      if (badge) badge.style.opacity = "0";
    }
  }

  /* ------------------------------------------------------------------------
     1. Homepage Opening Cinematic Splash Curtain (#pageIntro) — ~2.0s
     ------------------------------------------------------------------------ */
  function runOpeningIntro(options) {
    const opts = options || {};
    const intro = document.getElementById("pageIntro");
    const onRevealStart = opts.onRevealStart || function () {};
    const onComplete = opts.onComplete || function () {};

    if (!intro || reduceMotion) {
      if (intro) intro.classList.add("done");
      onRevealStart();
      onComplete();
      return;
    }

    const cols = Array.from(intro.querySelectorAll(".intro-col"));
    const stage = document.getElementById("introStage");
    const ring = document.getElementById("introRing");
    const asterisk = document.getElementById("introAsterisk");
    const chars = Array.from(intro.querySelectorAll(".intro-char"));
    const sub = document.getElementById("introSub");
    const fill = document.getElementById("introProgressFill");
    const counter = document.getElementById("introCounter");
    const status = document.getElementById("introStatus");
    const aurora = intro.querySelector(".intro-aurora");
    const grid = intro.querySelector(".intro-grid-overlay");

    // Reset state cleanly (also powers ↻ Replay button)
    intro.classList.remove("done");
    intro.style.pointerEvents = "auto";
    cols.forEach(c => { c.style.transform = "translateY(0%)"; });
    if (stage) {
      stage.style.opacity = "1";
      stage.style.transform = "translateY(0px)";
    }
    if (aurora) aurora.style.opacity = "1";
    if (grid) grid.style.opacity = "1";
    if (ring) {
      ring.style.opacity = "0";
      ring.style.transform = "scale(0.45)";
    }
    if (fill) fill.style.transform = "scaleX(0)";
    if (counter) counter.textContent = "00%";
    if (status) status.textContent = "01 · INITIALIZING CAPY STUDIO";

    let lifted = false;
    let finished = false;
    let activeTimeline = null;

    // Fast curtain lift when returning directly from detail pages to an anchor section
    const isHashJump = !opts.forceFull && Boolean(window.location.hash && window.location.hash !== "#top");

    function liftCurtain() {
      if (lifted) return;
      lifted = true;
      if (activeTimeline && activeTimeline.pause) activeTimeline.pause();
      if (status) status.textContent = "03 · READY · ENTERING STUDIO";
      if (counter) counter.textContent = "100%";
      if (fill) fill.style.transform = "scaleX(1)";

      intro.style.pointerEvents = "none";
      onRevealStart();

      if (A && A.animate) {
        if (stage) {
          A.animate(stage, {
            opacity: [1, 0],
            translateY: [0, -32],
            scale: [1, 0.96],
            duration: 320,
            ease: "inOutCubic"
          });
        }
        if (aurora) A.animate(aurora, { opacity: [1, 0], duration: 300, ease: "outQuad" });
        if (grid) A.animate(grid, { opacity: [1, 0], duration: 260, ease: "outQuad" });
        A.animate(cols, {
          translateY: ["0%", "-106%"],
          duration: 740,
          delay: A.stagger(62, { from: "center" }),
          ease: "inOutExpo",
          onComplete: () => {
            if (finished) return;
            finished = true;
            intro.classList.add("done");
            onComplete();
          }
        });
      } else {
        intro.classList.add("done");
        finished = true;
        onComplete();
      }
    }

    intro.addEventListener("click", () => liftCurtain(), { once: true });

    // Failsafe timeout so intro can never stay stuck
    setTimeout(() => {
      if (!lifted) liftCurtain();
      setTimeout(() => {
        if (!finished) {
          finished = true;
          intro.classList.add("done");
          onComplete();
        }
      }, 1050);
    }, 2600);

    if (isHashJump) {
      if (stage) stage.style.opacity = "0";
      setTimeout(liftCurtain, 80);
      return;
    }

    if (A && A.createTimeline) {
      const countState = { pct: 0 };
      const tl = A.createTimeline({ autoplay: true });
      activeTimeline = tl;

      if (ring) {
        tl.add(ring, {
          scale: [0.45, 1.38],
          opacity: [0.95, 0],
          duration: 950,
          ease: "outExpo"
        }, 60);
      }

      if (asterisk) {
        tl.add(asterisk, {
          rotate: [-180, 0],
          scale: [0.35, 1],
          opacity: [0, 1],
          duration: 680,
          ease: "outExpo"
        }, 40);
      }

      if (chars.length) {
        tl.add(chars, {
          translateY: ["115%", "0%"],
          opacity: [0, 1],
          duration: 620,
          delay: A.stagger(70),
          ease: "outExpo"
        }, 110);
      }

      if (sub) {
        tl.add(sub, {
          translateY: ["110%", "0%"],
          opacity: [0, 1],
          duration: 540,
          ease: "outCubic"
        }, 320);
      }

      if (fill) {
        tl.add(fill, {
          scaleX: [0, 1],
          duration: 1120,
          ease: "inOutQuart"
        }, 80);
      }

      tl.add(countState, {
        pct: [0, 100],
        duration: 1120,
        ease: "inOutQuart",
        onUpdate: () => {
          const v = Math.round(countState.pct);
          if (counter) counter.textContent = `${String(v).padStart(2, "0")}%`;
          if (status) {
            if (v >= 88) status.textContent = "03 · READY · ENTERING STUDIO";
            else if (v >= 42) status.textContent = "02 · CALIBRATING CAPY EYE TRACKING";
          }
        },
        onComplete: () => {
          setTimeout(liftCurtain, 170);
        }
      }, 80);
    } else {
      setTimeout(liftCurtain, 320);
    }
  }

  /* ------------------------------------------------------------------------
     2. Inner Page Entrance Curtain (project.html & internship.html)
     ------------------------------------------------------------------------ */
  function runInnerPageEnter() {
    const curtain = document.getElementById("pageCurtain");
    if (!curtain) return;
    if (reduceMotion) {
      clearCurtain();
      return;
    }

    const cols = Array.from(curtain.querySelectorAll(".curtain-col"));
    const mainEl = document.querySelector("main");

    if (A && A.animate) {
      if (mainEl) {
        A.animate(mainEl, {
          opacity: [0, 1],
          translateY: [22, 0],
          duration: 600,
          delay: 140,
          ease: "outExpo",
          onComplete: () => { mainEl.style.transform = ""; }
        });
      }
      A.animate(cols, {
        translateY: ["0%", "-106%"],
        duration: 580,
        delay: A.stagger(48, { from: "center" }),
        ease: "inOutExpo",
        onComplete: clearCurtain
      });
      setTimeout(clearCurtain, 1200);
    } else {
      clearCurtain();
    }
  }

  /* ------------------------------------------------------------------------
     3. Internal Link Exit Curtain Sweep
     ------------------------------------------------------------------------ */
  function ensureCurtainEl() {
    let curtain = document.getElementById("pageCurtain");
    if (!curtain) {
      curtain = document.createElement("div");
      curtain.id = "pageCurtain";
      curtain.className = "page-curtain idle";
      curtain.setAttribute("aria-hidden", "true");
      curtain.innerHTML = `
        <div class="curtain-columns">
          <span class="curtain-col"></span>
          <span class="curtain-col"></span>
          <span class="curtain-col"></span>
          <span class="curtain-col"></span>
          <span class="curtain-col"></span>
        </div>
        <div class="curtain-badge"><span>✳︎</span><span>司宇萌®</span></div>
      `;
      document.body.appendChild(curtain);
    }
    return curtain;
  }

  function navigateWithCurtain(href) {
    if (reduceMotion || !A || !A.animate) {
      window.location.href = href;
      return;
    }
    const curtain = ensureCurtainEl();
    const cols = Array.from(curtain.querySelectorAll(".curtain-col"));
    const badge = curtain.querySelector(".curtain-badge");

    curtain.classList.remove("idle", "is-enter");
    curtain.classList.add("is-exit");
    cols.forEach(c => { c.style.transform = "translateY(102%)"; });

    if (badge) {
      A.animate(badge, {
        opacity: [0, 1],
        scale: [0.92, 1],
        duration: 240,
        delay: 80,
        ease: "outCubic"
      });
    }

    A.animate(cols, {
      translateY: ["102%", "0%"],
      duration: 360,
      delay: A.stagger(30, { from: "start" }),
      ease: "inOutQuart",
      onComplete: () => {
        window.location.href = href;
      }
    });
  }

  function wirePageLinkTransitions() {
    document.addEventListener("click", e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = e.target.closest("a[href]");
      if (!link) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;

      const rawHref = link.getAttribute("href") || "";
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      let dest;
      try {
        dest = new URL(link.href, window.location.href);
      } catch {
        return;
      }

      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
        return;
      }

      e.preventDefault();
      navigateWithCurtain(dest.href);
    });
  }

  window.addEventListener("pageshow", e => {
    if (e.persisted) {
      clearCurtain();
      const intro = document.getElementById("pageIntro");
      if (intro) intro.classList.add("done");
    }
  });

  window.PORTFOLIO_TRANSITION = {
    runOpeningIntro,
    runInnerPageEnter,
    navigateWithCurtain,
    wirePageLinkTransitions
  };

  if (!document.getElementById("pageIntro")) {
    wirePageLinkTransitions();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", runInnerPageEnter, { once: true });
    } else {
      runInnerPageEnter();
    }
  }
})();
