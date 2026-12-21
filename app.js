/* ==========================================================================
   Noteluge: Official Website Interactive Engine
   Vanilla ES6 JavaScript + optional GSAP 3 / ScrollTrigger enhancements
   ========================================================================== */

const CONFIG = {
  // YouTube video ID from https://youtu.be/MaG91CF5e4k
  YOUTUBE_VIDEO_ID: "MaG91CF5e4k",
  // Permanent Discord server invite
  DISCORD_INVITE_URL: "https://discord.gg/YXevTfDMKB"
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------------------
   1. Header Navigation, Active Scroll Highlight & Mobile Drawer
   -------------------------------------------------------------------------- */
function initHeader() {
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  menuToggle?.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  const onScroll = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    const sectionIds = navLinks.map((l) => l.getAttribute("href").slice(1));
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((l) => {
              l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
  }
}

/* --------------------------------------------------------------------------
   3. Hero Ambient Nocturne Canvas (Stars, Embers & Gentle Falling Notes)
   -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || prefersReducedMotion) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let visible = true;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let rafId = null;

  const stars = Array.from({ length: 68 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.62,
    r: 0.6 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
    speed: 0.5 + Math.random() * 1.2
  }));

  const embers = Array.from({ length: 24 }, () => ({
    x: Math.random(),
    y: 0.35 + Math.random() * 0.65,
    r: 1.0 + Math.random() * 2.2,
    vx: (Math.random() - 0.5) * 0.008,
    vy: -0.008 - Math.random() * 0.012,
    alpha: 0.25 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2
  }));

  const ribbons = Array.from({ length: 14 }, () => {
    const isLeft = Math.random() > 0.52;
    return {
      x: 0.08 + Math.random() * 0.84,
      y: Math.random(),
      w: 5 + Math.random() * 6,
      h: 26 + Math.random() * 44,
      vy: 0.03 + Math.random() * 0.045,
      color: isLeft ? "63, 209, 187" : "255, 173, 96",
      alpha: 0.1 + Math.random() * 0.16
    };
  });

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  let last = performance.now();
  function draw(now) {
    if (!visible) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, width, height);

    const pxOff = (pointerX - 0.5) * 18;
    const pyOff = (pointerY - 0.5) * 10;

    // Twinkling stars
    for (const s of stars) {
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.001 * s.speed + s.phase));
      ctx.fillStyle = `rgba(244, 235, 213, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * width + pxOff * 0.35, s.y * height + pyOff * 0.35, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Translucent falling note ribbons inspired by NoteLuge gameplay
    for (const n of ribbons) {
      n.y += n.vy * dt;
      if (n.y > 1.15) {
        n.y = -0.15;
        n.x = 0.08 + Math.random() * 0.84;
      }
      const x = n.x * width + pxOff * 0.7;
      const y = n.y * height;
      const fade = Math.sin(Math.max(0, Math.min(1, n.y)) * Math.PI);
      const alpha = n.alpha * fade;

      const grad = ctx.createLinearGradient(x, y, x, y + n.h);
      grad.addColorStop(0, `rgba(${n.color}, 0)`);
      grad.addColorStop(0.55, `rgba(${n.color}, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${n.color}, ${(alpha * 1.4).toFixed(3)})`);
      ctx.fillStyle = grad;
      roundRect(ctx, x - n.w / 2, y, n.w, n.h, 3);
      ctx.fill();
    }

    // Warm drifting lantern embers
    for (const e of embers) {
      e.x += (e.vx + Math.sin(now * 0.0008 + e.phase) * 0.004) * dt;
      e.y += e.vy * dt;
      if (e.y < 0.12) {
        e.y = 1.02;
        e.x = Math.random();
      }
      const x = e.x * width + pxOff;
      const y = e.y * height + pyOff;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, e.r * 3.4);
      glow.addColorStop(0, `rgba(255, 229, 173, ${e.alpha.toFixed(3)})`);
      glow.addColorStop(1, "rgba(241, 197, 122, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, e.r * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(draw);
  }

  function start() {
    if (!rafId && visible) {
      last = performance.now();
      rafId = requestAnimationFrame(draw);
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener(
    "pointermove",
    (e) => {
      pointerX = e.clientX / Math.max(1, window.innerWidth);
      pointerY = e.clientY / Math.max(1, window.innerHeight);
    },
    { passive: true }
  );

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) start();
    }).observe(canvas);
  }

  resize();
  start();
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/* --------------------------------------------------------------------------
   4. Responsive 16:9 YouTube Trailer Embed Handler
   -------------------------------------------------------------------------- */
function initTrailer() {
  const stage = document.getElementById("video-stage");
  const playBtn = document.getElementById("trailer-play-btn");
  if (!stage || !playBtn) return;

  const originalMarkup = stage.innerHTML;

  function isConfigured(id) {
    return typeof id === "string" && /^[a-zA-Z0-9_-]{11}$/.test(id.trim());
  }

  function bindPlay() {
    const btn = stage.querySelector("#trailer-play-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (isConfigured(CONFIG.YOUTUBE_VIDEO_ID)) {
        const id = CONFIG.YOUTUBE_VIDEO_ID.trim();
        stage.innerHTML = `<iframe
          src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0"
          title="Noteluge Official Trailer"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>`;
      } else {
        stage.innerHTML = `
          <div class="trailer-placeholder-overlay">
            <span class="video-badge">Trailer Embed Ready</span>
            <h3>Your 16:9 YouTube Trailer Goes Here</h3>
            <p>
              To display your trailer, open <code>app.js</code> and replace
              <code>YOUR_YOUTUBE_VIDEO_ID</code> in <code>CONFIG.YOUTUBE_VIDEO_ID</code>
              with your 11-character YouTube video ID.
            </p>
            <button type="button" class="btn btn-secondary btn-compact" id="trailer-reset-btn">
              Return to Poster
            </button>
          </div>
        `;
        stage.querySelector("#trailer-reset-btn")?.addEventListener("click", () => {
          stage.innerHTML = originalMarkup;
          bindPlay();
        });
      }
    });
  }

  bindPlay();
}

/* --------------------------------------------------------------------------
   6. Three Views Switcher & Crescendrop View Switcher
   -------------------------------------------------------------------------- */
function initViewSwitchers() {
  const VIEW_COPY = {
    combined: {
      glyph: "\uE050",
      title: "Combined View",
      copy: "Read engraved notation above a streamlined lane of falling notes while both follow the exact same golden beat line. Fade out cues for either hand, or for specific bars, as your confidence grows.",
      items: [
        "Instant visual bridge from falling bars to real staves",
        "Optional finger numbers directly on cues and keys",
        "Fade hints gradually to build genuine sight-reading"
      ]
    },
    falling: {
      glyph: "\uE1D5",
      title: "Falling Notes View",
      copy: "Full-height glowing ribbons glide calmly onto an aligned keyboard so you can focus entirely on rhythm, pulse, and duration, ideal for learning your first phrases by sight and ear.",
      items: [
        "Length shows exact note duration at a glance",
        "Hand colours distinguish bass and melody immediately",
        "Subtle background dimming keeps every cue crisp"
      ]
    },
    sheet: {
      glyph: "\uE062",
      title: "Sheet Music View",
      copy: "Full-page Bravura engraving with a steady golden beat marker, clear dynamics, and instant visual feedback, giving experienced pianists an authentic, distraction-free reading surface.",
      items: [
        "Crisp print-quality notation scaled for comfort",
        "Real-time timing and accuracy marks on the page",
        "Switch back to hints anytime without pausing the beat"
      ]
    }
  };

  const viewTabs = Array.from(document.querySelectorAll(".view-tab[data-view]"));
  const viewImgs = Array.from(document.querySelectorAll(".view-shot[data-view-img]"));
  const glyphEl = document.getElementById("view-glyph");
  const titleEl = document.getElementById("view-info-title");
  const copyEl = document.getElementById("view-info-copy");
  const listEl = document.getElementById("view-detail-list");

  viewTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.view;
      viewTabs.forEach((t) => {
        const active = t.dataset.view === key;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      viewImgs.forEach((img) => {
        img.classList.toggle("is-active", img.dataset.viewImg === key);
      });
      const data = VIEW_COPY[key];
      if (data && glyphEl && titleEl && copyEl && listEl) {
        glyphEl.textContent = data.glyph;
        titleEl.textContent = data.title;
        copyEl.textContent = data.copy;
        listEl.innerHTML = data.items.map((item) => `<li>${item}</li>`).join("");
      }
    });
  });

  // Crescendrop toggle
  const cTabs = Array.from(document.querySelectorAll(".view-tab[data-crescendo]"));
  const cImgs = Array.from(document.querySelectorAll(".crescendo-shot[data-crescendo-img]"));

  cTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.crescendo;
      cTabs.forEach((t) => {
        const active = t.dataset.crescendo === key;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      cImgs.forEach((img) => {
        img.classList.toggle("is-active", img.dataset.crescendoImg === key);
      });
    });
  });
}

/* --------------------------------------------------------------------------
   7. Worlds Gallery Ambient Aura, 3D Tilt & Accessible Lightbox
   -------------------------------------------------------------------------- */
function initWorldsGallery() {
  const cards = Array.from(document.querySelectorAll(".world-card"));
  const aura = document.getElementById("worlds-aura");
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbTitle = document.getElementById("lightbox-title");
  const lbPiece = document.getElementById("lightbox-piece");
  const lbDesc = document.getElementById("lightbox-desc");
  const lbClose = document.getElementById("lightbox-close");
  const lbBackdrop = document.getElementById("lightbox-backdrop");
  const lbPrev = document.getElementById("lightbox-prev");
  const lbNext = document.getElementById("lightbox-next");
  if (!cards.length || !lightbox) return;

  let activeIdx = 0;

  function renderLightbox(idx) {
    activeIdx = (idx + cards.length) % cards.length;
    const card = cards[activeIdx];
    const img = card.querySelector("img");
    if (lbImg && img) {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
    }
    if (lbTitle) lbTitle.textContent = card.dataset.title || "";
    if (lbPiece) lbPiece.textContent = card.dataset.piece || "";
    if (lbDesc) lbDesc.textContent = card.dataset.desc || "";
  }

  function openLightbox(idx) {
    renderLightbox(idx);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose?.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    cards[activeIdx]?.focus();
  }

  cards.forEach((card, idx) => {
    card.addEventListener("pointerenter", () => {
      if (aura && card.dataset.accent) {
        aura.style.setProperty("--world-aura", card.dataset.accent);
      }
    });

    if (!prefersReducedMotion) {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    }

    card.addEventListener("click", () => openLightbox(idx));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  lbClose?.addEventListener("click", closeLightbox);
  lbBackdrop?.addEventListener("click", closeLightbox);
  lbPrev?.addEventListener("click", () => renderLightbox(activeIdx - 1));
  lbNext?.addEventListener("click", () => renderLightbox(activeIdx + 1));

  window.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") renderLightbox(activeIdx - 1);
    if (e.key === "ArrowRight") renderLightbox(activeIdx + 1);
  });
}

/* --------------------------------------------------------------------------
   8. Discord Placeholder Handler
   -------------------------------------------------------------------------- */
function initCommunityForms() {
  const discordBtn = document.getElementById("discord-cta-btn");
  const discordStatus = document.getElementById("discord-status");

  if (discordBtn) {
    if (CONFIG.DISCORD_INVITE_URL) {
      discordBtn.href = CONFIG.DISCORD_INVITE_URL;
      discordBtn.target = "_blank";
      discordBtn.rel = "noopener noreferrer";
    } else {
      discordBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (discordStatus) {
          discordStatus.textContent = "Discord invite coming soon. Add your link to CONFIG.DISCORD_INVITE_URL in app.js.";
          discordStatus.className = "form-status is-note";
        }
      });
    }
  }
}

/* --------------------------------------------------------------------------
   9. GSAP + ScrollTrigger Motion Choreography (Progressively Enhanced)
   -------------------------------------------------------------------------- */
function initMotion() {
  if (prefersReducedMotion || !window.gsap) return;
  const gsap = window.gsap;

  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  // Hero entrance
  const wavePath = document.getElementById("hero-wave-path");
  if (wavePath && typeof wavePath.getTotalLength === "function") {
    const len = wavePath.getTotalLength();
    gsap.set(wavePath, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(wavePath, { strokeDashoffset: 0, duration: 1.5, ease: "power2.out", delay: 0.25 });
  }

  gsap.from(".hero-eyebrow, .hero-title, .hero-tagline, .hero-pitch, .hero-cta-row", {
    y: 26,
    opacity: 0,
    duration: 0.95,
    ease: "power3.out",
    stagger: 0.1,
    clearProps: "transform,opacity"
  });

  // Hero parallax image drift on scroll
  const heroBg = document.getElementById("hero-bg-img");
  if (heroBg && window.ScrollTrigger) {
    gsap.to(heroBg, {
      yPercent: 14,
      ease: "none",
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
  }

  if (!window.ScrollTrigger) return;

  // Section header reveals
  gsap.utils.toArray(".section-header").forEach((el) => {
    gsap.from(el, {
      y: 28,
      opacity: 0,
      duration: 0.8,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: el,
        start: "top 86%",
        once: true
      }
    });
  });

  // Staggered world cards
  gsap.from(".world-card", {
    y: 26,
    opacity: 0,
    duration: 0.65,
    stagger: 0.055,
    ease: "power2.out",
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: "#worlds-grid",
      start: "top 84%",
      once: true
    }
  });

  // Editorial feature rows
  gsap.utils.toArray(".editorial-row").forEach((row) => {
    gsap.from(row, {
      y: 34,
      opacity: 0,
      duration: 0.85,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: row,
        start: "top 85%",
        once: true
      }
    });
  });

  // Crescendrop dial ring & combo counter animation
  const dials = document.querySelectorAll(".dial-progress");
  const comboNum = document.getElementById("dial-combo-num");
  if (dials.length) {
    gsap.from(dials, {
      strokeDashoffset: 377,
      duration: 1.4,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".crescendo-dials",
        start: "top 85%",
        once: true
      }
    });
  }
  if (comboNum) {
    const obj = { val: 0 };
    gsap.to(obj, {
      val: 37,
      duration: 1.35,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".crescendo-dials",
        start: "top 85%",
        once: true
      },
      onUpdate: () => {
        comboNum.textContent = String(Math.round(obj.val));
      }
    });
  }
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initHeroCanvas();
  initTrailer();
  initViewSwitchers();
  initWorldsGallery();
  initCommunityForms();
  initMotion();
});
