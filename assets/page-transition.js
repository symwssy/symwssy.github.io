/* ==========================================================================
   PAGE_TRANSITION — Opening Editorial Curtain & 5-Column Page Transitions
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
     1. Homepage Opening Splash Curtain (#pageIntro)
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
    const asterisk = document.getElementById("introAsterisk");
    const word = document.getElementById("introWord");
    const sub = document.getElementById("introSub");
    const fill = document.getElementById("introProgressFill");
    const counter = document.getElementById("introCounter");
    const status = document.getElementById("introStatus");

    // Reset state (supports replay from ⌘K command palette)
    intro.classList.remove("done");
    intro.style.pointerEvents = "auto";
    cols.forEach(c => { c.style.transform = "translateY(0%)"; });
    if (stage) {
      stage.style.opacity = "1";
      stage.style.transform = "translateY(0px)";
    }
    if (fill) fill.style.transform = "scaleX(0)";
    if (counter) counter.textContent = "00%";
    if (status) status.textContent = "LOADING STUDIO";

    let lifted = false;
    let finished = false;
    let activeTimeline = null;

    // Fast curtain lift when returning directly to an anchor section (#vibecoding, #internship...)
    const isHashJump = !opts.forceFull && Boolean(window.location.hash && window.location.hash !== "#top");

    function liftCurtain() {
      if (lifted) return;
      lifted = true;
      if (activeTimeline && activeTimeline.pause) activeTimeline.pause();
      if (status) status.textContent = "READY · ENTERING";
      if (counter) counter.textContent = "100%";
      if (fill) fill.style.transform = "scaleX(1)";

      intro.style.pointerEvents = "none";
      onRevealStart();

      if (A && A.animate) {
        if (stage) {
          A.animate(stage, {
            opacity: [1, 0],
            translateY: [0, -24],
            duration: 280,
            ease: "inOutCubic"
          });
        }
        A.animate(cols, {
          translateY: ["0%", "-104%"],
          duration: 620,
          delay: A.stagger(50, { from: "center" }),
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

    // Allow clicking anywhere during intro to skip immediately
    const skipHandler = () => liftCurtain();
    intro.addEventListener("click", skipHandler, { once: true });

    // Failsafe: never allow intro curtain to remain stuck (e.g. background tab throttling)
    setTimeout(() => {
      if (!lifted) liftCurtain();
      setTimeout(() => {
        if (!finished) {
          finished = true;
          intro.classList.add("done");
          onComplete();
        }
      }, 900);
    }, 1900);

    if (isHashJump) {
      if (stage) stage.style.opacity = "0";
      setTimeout(liftCurtain, 80);
      return;
    }

    if (A && A.createTimeline) {
      const countState = { pct: 0 };
      const tl = A.createTimeline({ autoplay: true });
      activeTimeline = tl;

      if (asterisk) {
        tl.add(asterisk, {
          rotate: [-110, 0],
          scale: [0.45, 1],
          opacity: [0, 1],
          duration: 540,
          ease: "outExpo"
        }, 0);
      }

      if (word) {
        tl.add(word, {
          translateY: ["108%", "0%"],
          opacity: [0, 1],
          duration: 580,
          ease: "outExpo"
        }, 40);
      }

      if (sub) {
        tl.add(sub, {
          translateY: ["110%", "0%"],
          opacity: [0, 1],
          duration: 500,
          ease: "outCubic"
        }, 160);
      }

      if (fill) {
        tl.add(fill, {
          scaleX: [0, 1],
          duration: 660,
          ease: "inOutQuart"
        }, 40);
      }

      tl.add(countState, {
        pct: [0, 100],
        duration: 660,
        ease: "inOutQuart",
        onUpdate: () => {
          if (counter) {
            const v = Math.round(countState.pct);
            counter.textContent = `${String(v).padStart(2, "0")}%`;
          }
        },
        onComplete: () => {
          setTimeout(liftCurtain, 90);
        }
      }, 40);
    } else {
      setTimeout(liftCurtain, 280);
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
          translateY: [18, 0],
          duration: 560,
          delay: 140,
          ease: "outExpo",
          onComplete: () => { mainEl.style.transform = ""; }
        });
      }
      A.animate(cols, {
        translateY: ["0%", "-104%"],
        duration: 540,
        delay: A.stagger(44, { from: "center" }),
        ease: "inOutExpo",
        onComplete: clearCurtain
      });
      setTimeout(clearCurtain, 1100);
    } else {
      clearCurtain();
    }
  }

  /* ------------------------------------------------------------------------
     3. Internal Link Exit Curtain Sweep (Seamless Page-to-Page Navigation)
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
      duration: 340,
      delay: A.stagger(28, { from: "start" }),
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

      // Only intercept same-origin HTML page navigations within the portfolio
      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
        return;
      }

      e.preventDefault();
      navigateWithCurtain(dest.href);
    });
  }

  // Handle browser Back/Forward cache cleanly so curtains never stay stuck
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

  // Auto-init on inner pages (project.html / internship.html) where #pageIntro is absent
  if (!document.getElementById("pageIntro")) {
    wirePageLinkTransitions();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", runInnerPageEnter, { once: true });
    } else {
      runInnerPageEnter();
    }
  }
})();
