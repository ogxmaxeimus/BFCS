// Brandon Fonville Creative Studio — new-studio
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Ambient mouse light: a fixed glow moved with a transform. Only its own
// layer is composited per move, so the page never restyles or repaints.
(function initAmbientLight() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches || !document.body) return;

  const layer = document.createElement("div");
  layer.className = "ambient-light";
  layer.setAttribute("aria-hidden", "true");
  const glow = document.createElement("span");
  glow.className = "ambient-light__glow";
  layer.appendChild(glow);
  document.body.prepend(layer);
  document.documentElement.classList.add("has-ambient-light");

  let raf = 0;
  let nextX = 0;
  let nextY = 0;

  const onMove = (e) => {
    if (reduceMotion.matches) return;
    nextX = e.clientX;
    nextY = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      glow.style.transform = `translate3d(${nextX.toFixed(1)}px, ${nextY.toFixed(1)}px, 0)`;
      raf = 0;
    });
  };

  window.addEventListener("pointermove", onMove, { passive: true });
})();

// Theme
const root = document.documentElement;
const themeBtn = document.getElementById("themeToggle");
const storedTheme = localStorage.getItem("bfc-theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const initialTheme = storedTheme || (prefersDark ? "dark" : "light");
if (initialTheme === "dark") root.setAttribute("data-theme", "dark");
else root.removeAttribute("data-theme");

themeBtn?.addEventListener("click", () => {
  const isDark = root.getAttribute("data-theme") === "dark";
  if (isDark) {
    root.removeAttribute("data-theme");
    localStorage.setItem("bfc-theme", "light");
  } else {
    root.setAttribute("data-theme", "dark");
    localStorage.setItem("bfc-theme", "dark");
  }
});

// Scroll lock for the menu and the case study modal. The width of the page
// scrollbar is handed to CSS so hiding it does not nudge the layout sideways.
function setScrollLock(className, locked) {
  const rootEl = document.documentElement;
  if (locked) {
    const gap = window.innerWidth - rootEl.clientWidth;
    rootEl.style.setProperty("--scrollbar-comp", `${Math.max(0, gap)}px`);
  }
  rootEl.classList.toggle(className, locked);
  document.body.classList.toggle(className, locked);
  if (!locked && !rootEl.classList.contains("menu-open") && !rootEl.classList.contains("modal-open")) {
    rootEl.style.removeProperty("--scrollbar-comp");
  }
}

// Fullscreen menu
const menu = document.getElementById("siteMenu");
const menuToggle = document.getElementById("menuToggle");
const menuPanel = menu?.querySelector(".menu-panel");
const menuInner = menu?.querySelector(".menu-inner");
const menuBottom = menu?.querySelector(".menu-bottom");
const menuBottomTrack = menu?.querySelector(".menu-bottom-track");
const menuReduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Time constant (ms) of the strip easing. The strip eases toward its target
   a little every frame, so it follows the pointer without snapping. */
const MENU_BOTTOM_EASE_MS = 190;
let menuBottomCurrentX = 0;
let menuBottomTargetX = 0;
let menuBottomRaf = 0;
let menuBottomLastT = 0;
let menuBottomMetrics = null;
let menuBottomPointerX = null;
let menuBottomHoverPage = null;
let menuBottomDrag = null;
let menuBottomSuppressClick = false;
let menuUnderlineEl = null;
let menuUnderlineIndex = null;

/**
 * Uniformly scale the content-sized menu composition to fit the viewport.
 * Absolute centering (left/top 50% + translate -50%) keeps the unit on-page.
 * Horizontal motion stays inside `.menu-bottom` only and never widens the page.
 */
function menuIsMobileLayout() {
  return window.matchMedia("(max-width: 720px)").matches;
}

function fitMenuToViewport() {
  if (!menu || !menuPanel || !menuInner) return;

  // Mobile uses a normal document flow stack, so clear desktop fit inline styles.
  if (menuIsMobileLayout()) {
    menuInner.style.setProperty("--menu-scale", "1");
    menuInner.style.top = "";
    menuInner.style.transform = "";
    if (menuBottom) {
      menuBottom.style.width = "";
      menuBottom.style.minWidth = "";
    }
    menuBottomMetrics = null;
    resetMenuBottomScroll(true);
    return;
  }

  menuInner.style.setProperty("--menu-scale", "1");
  menuInner.style.top = "46%";
  if (menuBottom) {
    menuBottom.style.width = "";
    menuBottom.style.minWidth = "";
  }

  const availW = menuPanel.clientWidth;
  const panelH = menuPanel.clientHeight;
  if (availW < 80 || panelH < 80) return;

  const chromeH = menu.querySelector(".menu-chrome")?.offsetHeight || 56;
  const bottomH = menuBottom?.offsetHeight || 0;
  const availH = Math.max(panelH - chromeH - bottomH - 24, 120);

  const center = menuInner.querySelector(".menu-center");
  const stageW = Math.max(center?.scrollWidth || 0, menuInner.scrollWidth || 0, 1);
  const stageH = Math.max(menuInner.scrollHeight, menuInner.offsetHeight, 1);

  let scale = Math.min(availW / stageW, availH / stageH, 1);
  if (!Number.isFinite(scale) || scale <= 0) scale = 1;
  if (scale < 1) scale *= 0.92;
  else scale = Math.min(scale, 0.98);
  scale = Math.floor(scale * 1000) / 1000;
  menuInner.style.setProperty("--menu-scale", String(scale));

  // The strip width or label sizes may have changed: remeasure and keep the
  // current offset inside the new limits.
  measureMenuBottom();
  setMenuBottomX(menuBottomTargetX, true);
}

function scheduleMenuFit() {
  requestAnimationFrame(() => {
    fitMenuToViewport();
    requestAnimationFrame(fitMenuToViewport);
  });
}

/* The strip pans on every desktop-layout viewport, whatever the input device.
   The stacked mobile layout shows all titles and scrolls natively instead. */
function menuBottomCanScroll() {
  return Boolean(menuBottom && menuBottomTrack && !menuIsMobileLayout());
}

/* Cache the strip geometry so pointer moves and animation frames never read layout. */
function measureMenuBottom() {
  if (!menuBottom || !menuBottomTrack) {
    menuBottomMetrics = null;
    return null;
  }
  menuBottomMetrics = {
    left: menuBottom.getBoundingClientRect().left,
    bw: menuBottom.clientWidth,
    tw: menuBottomTrack.scrollWidth,
    pages: [...menuBottomTrack.querySelectorAll(".menu-page")].map((el) => ({
      el,
      left: el.offsetLeft,
      right: el.offsetLeft + el.offsetWidth,
    })),
  };
  return menuBottomMetrics;
}

function menuBottomClampX(x) {
  const m = menuBottomMetrics || measureMenuBottom();
  if (!m || m.bw < 8 || m.tw < 8) return 0;
  // maxX = 0 (full left); minX = bw - tw (full right / last item flush).
  const minX = Math.min(0, m.bw - m.tw);
  if (!Number.isFinite(x)) return 0;
  return Math.min(0, Math.max(minX, x));
}

function writeMenuBottomX() {
  menuBottomTrack.style.setProperty("--menu-bottom-x", `${menuBottomCurrentX.toFixed(2)}px`);
}

/* While a mouse rests on the strip the labels slide underneath it, so the
   hovered title is worked out from the pointer position on every frame. */
function syncMenuBottomHover() {
  const m = menuBottomMetrics;
  if (menuBottomPointerX === null || !m) return;
  const trackX = menuBottomPointerX - m.left - menuBottomCurrentX;
  const hit = m.pages.find((p) => trackX >= p.left && trackX <= p.right);
  if (!hit || hit.el === menuBottomHoverPage) return;
  menuBottomHoverPage = hit.el;
  placeMenuUnderline(hit.el, false);
}

function tickMenuBottomScroll(now) {
  menuBottomRaf = 0;
  if (!menuBottomTrack) return;
  const dt = Math.min(Math.max(now - menuBottomLastT, 0), 64);
  menuBottomLastT = now;
  const diff = menuBottomTargetX - menuBottomCurrentX;
  if (Math.abs(diff) < 0.2) {
    menuBottomCurrentX = menuBottomTargetX;
    writeMenuBottomX();
    syncMenuBottomHover();
    return;
  }
  // Frame-rate independent easing toward the target.
  menuBottomCurrentX += diff * (1 - Math.exp(-dt / MENU_BOTTOM_EASE_MS));
  writeMenuBottomX();
  syncMenuBottomHover();
  menuBottomRaf = requestAnimationFrame(tickMenuBottomScroll);
}

function setMenuBottomX(x, instant) {
  if (!menuBottomTrack) return;
  const clamped = menuBottomClampX(x);
  menuBottomTargetX = clamped;
  if (instant || menuReduceMotion) {
    if (menuBottomRaf) {
      cancelAnimationFrame(menuBottomRaf);
      menuBottomRaf = 0;
    }
    menuBottomCurrentX = clamped;
    writeMenuBottomX();
    syncMenuBottomHover();
    return;
  }
  if (!menuBottomRaf) {
    menuBottomLastT = performance.now();
    menuBottomRaf = requestAnimationFrame(tickMenuBottomScroll);
  }
}

function resetMenuBottomScroll(instant) {
  setMenuBottomX(0, instant);
}

/* Map the pointer position across the strip to the full travel of the track:
   left edge shows the first title, right edge shows the last one, and every
   point in between follows the pointer in both directions. A small margin at
   each end lets the first and last titles settle before the strip edge. */
function panMenuBottomToPointer(clientX) {
  const m = menuBottomMetrics || measureMenuBottom();
  if (!m || m.tw <= m.bw) {
    setMenuBottomX(0, false);
    return;
  }
  const edge = Math.min(m.bw * 0.12, 160);
  const span = Math.max(m.bw - edge * 2, 1);
  const t = Math.min(1, Math.max(0, (clientX - m.left - edge) / span));
  setMenuBottomX(t * (m.bw - m.tw), false);
}

function ensureMenuUnderlineEl() {
  if (!menuBottomTrack || menuUnderlineEl) return menuUnderlineEl;
  menuUnderlineEl = document.createElement("div");
  menuUnderlineEl.className = "menu-underline-el";
  menuUnderlineEl.setAttribute("aria-hidden", "true");
  return menuUnderlineEl;
}

function placeMenuUnderline(page, leaving) {
  if (!menuBottomTrack) return;
  const el = ensureMenuUnderlineEl();
  if (!el) return;

  const pages = [...menuBottomTrack.querySelectorAll(".menu-page")];
  const index = page ? pages.indexOf(page) : -1;
  if (!leaving && index === menuUnderlineIndex && el.parentElement) return;

  const slot =
    (page && page.querySelector(".menu-underline")) ||
    menuBottomTrack.querySelector(".menu-page.is-current .menu-underline") ||
    menuBottomTrack.querySelector(".menu-page .menu-underline");
  if (!slot) return;

  const animate = !menuReduceMotion && !menuIsMobileLayout();
  const first = animate && el.isConnected ? el.getBoundingClientRect() : null;
  slot.appendChild(el);
  el.style.transition = "none";
  el.style.transform = "none";
  el.style.width = "100%";
  el.style.left = "0";
  el.style.top = "0";

  if (!first || leaving === undefined) {
    if (leaving) menuUnderlineIndex = null;
    else menuUnderlineIndex = index >= 0 ? index : menuUnderlineIndex;
    return;
  }

  const last = el.getBoundingClientRect();
  const dx = first.left - last.left;
  const sx = last.width ? first.width / last.width : 1;
  el.style.transform = `translateX(${dx}px) scaleX(${sx || 1})`;
  void el.offsetWidth;
  el.style.transition = "transform 0.85s cubic-bezier(0.19, 1, 0.22, 1)";
  el.style.transform = "none";
  menuUnderlineIndex = leaving ? null : index;
}

/* Keyboard focus: bring the focused title fully into the strip. */
function focusMenuBottomPage(page, instant) {
  if (!menuBottomCanScroll() || !page) return;
  const m = measureMenuBottom();
  if (!m || m.bw < 8 || m.tw < 8) return;

  const pad = 16;
  const pageLeft = page.offsetLeft;
  const pageWidth = page.offsetWidth;
  const pageRight = pageLeft + pageWidth;

  // Prefer centering the focused title in the strip.
  let x = m.bw / 2 - (pageLeft + pageWidth / 2);
  if (pageWidth <= m.bw - pad * 2) {
    // Keep the full label in view when it fits.
    x = Math.min(pad - pageLeft, Math.max(m.bw - pad - pageRight, x));
  } else {
    // Label wider than strip: pin its start into view.
    x = pad - pageLeft;
  }
  setMenuBottomX(x, instant);
  placeMenuUnderline(page, false);
}

function initMenuBottomScroll() {
  if (!menuBottom || !menuBottomTrack) return;

  ensureMenuUnderlineEl();
  const current = menuBottomTrack.querySelector(".menu-page.is-current");
  if (current) placeMenuUnderline(current);

  menuBottomTrack.querySelectorAll(".menu-page").forEach((page) => {
    page.addEventListener("focus", () => {
      if (page.matches(":focus-visible")) focusMenuBottomPage(page, false);
    });
  });

  // Browsers without overflow: clip scroll the strip natively when a title
  // takes focus, which would stack on top of the transform. Undo that.
  menuBottom.addEventListener("scroll", () => {
    if (menuBottomCanScroll() && menuBottom.scrollLeft) menuBottom.scrollLeft = 0;
  });

  // Mouse: the strip follows the pointer.
  menuBottom.addEventListener(
    "pointermove",
    (e) => {
      if (!menuBottomCanScroll()) return;
      if (e.pointerType === "mouse") {
        menuBottomPointerX = e.clientX;
        panMenuBottomToPointer(e.clientX);
        syncMenuBottomHover();
        return;
      }
      // Touch and pen: drag the strip directly.
      if (!menuBottomDrag || menuBottomDrag.id !== e.pointerId) return;
      const dx = e.clientX - menuBottomDrag.startX;
      if (!menuBottomDrag.moved && Math.abs(dx) < 6) return;
      menuBottomDrag.moved = true;
      setMenuBottomX(menuBottomDrag.startTarget + dx, true);
    },
    { passive: true }
  );

  menuBottom.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "mouse" || !menuBottomCanScroll()) return;
      measureMenuBottom();
      menuBottomDrag = { id: e.pointerId, startX: e.clientX, startTarget: menuBottomCurrentX, moved: false };
    },
    { passive: true }
  );

  const endMenuBottomDrag = (e) => {
    if (!menuBottomDrag || menuBottomDrag.id !== e.pointerId) return;
    // A drag must not also follow the link under the finger.
    if (menuBottomDrag.moved) {
      menuBottomSuppressClick = true;
      setTimeout(() => {
        menuBottomSuppressClick = false;
      }, 350);
    }
    menuBottomDrag = null;
  };
  menuBottom.addEventListener("pointerup", endMenuBottomDrag, { passive: true });
  menuBottom.addEventListener("pointercancel", endMenuBottomDrag, { passive: true });
  menuBottom.addEventListener(
    "click",
    (e) => {
      if (!menuBottomSuppressClick) return;
      menuBottomSuppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true
  );

  // Leave the strip: return to the left edge (Home), not the current page.
  menuBottom.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    menuBottomPointerX = null;
    menuBottomHoverPage = null;
    if (!menuBottomCanScroll()) return;
    resetMenuBottomScroll(false);
    const home = menuBottomTrack.querySelector(".menu-page[data-menu-page='home']") ||
      menuBottomTrack.querySelector(".menu-page.is-current");
    if (home) placeMenuUnderline(home, true);
  });

  // Trackpad and mouse wheel: scroll the strip from anywhere on the open menu.
  menuPanel?.addEventListener(
    "wheel",
    (e) => {
      if (!menuBottomCanScroll() || e.ctrlKey) return;
      const m = menuBottomMetrics || measureMenuBottom();
      if (!m || m.tw <= m.bw) return;
      let delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      else if (e.deltaMode === 2) delta *= m.bw;
      if (!delta) return;
      e.preventDefault();
      setMenuBottomX(menuBottomTargetX - delta, false);
    },
    { passive: false }
  );
}

function openMenu() {
  if (!menu || !menuToggle) return;
  menu.classList.add("is-open");
  menu.setAttribute("aria-hidden", "false");
  menuToggle.setAttribute("aria-expanded", "true");
  setScrollLock("menu-open", true);
  menuBottomPointerX = null;
  menuBottomHoverPage = null;
  menuBottomDrag = null;
  measureMenuBottom();
  resetMenuBottomScroll(true);
  const current =
    menuBottomTrack?.querySelector(".menu-page.is-current") ||
    menuBottomTrack?.querySelector(".menu-page");
  if (current) placeMenuUnderline(current);
  scheduleMenuFit();
}
/* Layout is left untouched on close so the panel slides away as it stands.
   The next open resets the strip and refits the composition. */
function closeMenu() {
  if (!menu || !menuToggle) return;
  menu.classList.remove("is-open");
  menu.setAttribute("aria-hidden", "true");
  menuToggle.setAttribute("aria-expanded", "false");
  setScrollLock("menu-open", false);
  menuBottomPointerX = null;
  menuBottomHoverPage = null;
  menuBottomDrag = null;
}
menuToggle?.addEventListener("click", () => {
  if (menu?.classList.contains("is-open")) closeMenu();
  else openMenu();
});
menu?.querySelectorAll("[data-menu-close]").forEach((el) => el.addEventListener("click", closeMenu));
menu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu?.classList.contains("is-open")) closeMenu();
});
let menuResizeRaf = 0;
window.addEventListener(
  "resize",
  () => {
    if (!menu?.classList.contains("is-open") || menuResizeRaf) return;
    menuResizeRaf = requestAnimationFrame(() => {
      menuResizeRaf = 0;
      scheduleMenuFit();
    });
  },
  { passive: true }
);
if (document.fonts?.ready) {
  document.fonts.ready.then(() => {
    if (menu?.classList.contains("is-open")) scheduleMenuFit();
  });
}
initMenuBottomScroll();

// Home entrance + project flipper
const home = document.querySelector(".home");
if (home) {
  requestAnimationFrame(() => {
    home.classList.add("is-ready");
    document.documentElement.classList.add("home-ready");
  });
}

/**
 * Nudge the CSS-sized wordmark to the brand measure via scale.
 * CSS already sizes from 100cqw / 6.05 (Bebas metrics); this only
 * corrects subpixel / font-swap drift and never overshoots width.
 */
function fitHomeBrandName() {
  const wrap = document.querySelector(".home-brand-name");
  const text = document.querySelector(".home-brand-name-text");
  const brand = document.querySelector(".home-brand");
  if (!wrap || !text || !brand) return;

  const available = wrap.clientWidth || brand.clientWidth;
  if (available < 40) return;

  // Reset scale to measure natural CSS size.
  brand.style.setProperty("--brand-scale", "1");
  text.style.fontSize = "";

  const widthOf = () => {
    const range = document.createRange();
    range.selectNodeContents(text);
    const rects = range.getClientRects();
    let w = 0;
    for (let i = 0; i < rects.length; i++) w = Math.max(w, rects[i].width);
    return w || text.scrollWidth || text.getBoundingClientRect().width;
  };

  const natural = widthOf();
  if (!natural) return;

  // Fill the measure; never exceed available (prevents Chrome clip).
  let scale = available / natural;
  if (!Number.isFinite(scale) || scale <= 0) scale = 1;
  // Allow tiny upscale from the conservative 6.05em CSS; clamp hard.
  scale = Math.min(Math.max(scale, 0.85), 1.02);
  if (natural * scale > available) scale = available / natural;

  brand.style.setProperty("--brand-scale", String(Math.floor(scale * 1000) / 1000));
}

function initHomeBrandFit() {
  if (!document.querySelector(".home-brand-name-text")) return;
  let scheduled = false;
  const run = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      fitHomeBrandName();
    });
  };
  const afterFonts = async () => {
    try {
      if (document.fonts?.load) {
        await document.fonts.load('1em "Bebas Neue"');
        await document.fonts.load('700 1em "Bebas Neue"');
      }
      if (document.fonts?.ready) await document.fonts.ready;
    } catch (_) { /* fall through */ }
    run();
    // Late swap / cached font paint
    requestAnimationFrame(run);
    setTimeout(run, 120);
    setTimeout(run, 400);
  };
  afterFonts();
  if (document.fonts?.addEventListener) {
    document.fonts.addEventListener("loadingdone", run);
  }
  window.addEventListener("resize", run, { passive: true });
  window.addEventListener("orientationchange", run, { passive: true });
  if (typeof ResizeObserver !== "undefined") {
    const brand = document.querySelector(".home-brand");
    if (brand) new ResizeObserver(run).observe(brand);
  }
}
initHomeBrandFit();
window.fitHomeBrandName = fitHomeBrandName;

const FLIPPER_PROJECTS = [
  { id: "maxeimus", title: "Maxeimus", tag: "Identity" },
  { id: "scopesignal", title: "ScopeSignal", tag: "Product" },
  { id: "tradeverified", title: "TradeVerified", tag: "Product" },
  { id: "knightsplay", title: "Knights Play", tag: "Wayfinding" },
  { id: "ashfordvale", title: "Ashford Vale", tag: "Web" },
  { id: "harborglobal", title: "Harbor Global", tag: "Web" },
];

function initHomeFlipper() {
  const titleEl = document.getElementById("flipperTitle");
  const tagEl = document.getElementById("flipperTag");
  const indexEl = document.getElementById("flipperIndex");
  const works = document.querySelector(".home-works");
  if (!titleEl || !works) return;

  const railIsScrollable = () => window.matchMedia("(max-width: 1100px)").matches;
  const items = [...works.querySelectorAll(".home-work")];
  let i = 0;
  let pauseUntil = 0;
  let scrollSyncing = false;

  const scrollActiveIntoView = (idx, behavior = "smooth") => {
    if (!railIsScrollable()) return;
    const p = FLIPPER_PROJECTS[idx];
    const el = items.find((node) => node.getAttribute("data-project") === p.id);
    if (!el) return;
    scrollSyncing = true;
    const target =
      el.offsetLeft - (works.clientWidth - el.offsetWidth) / 2;
    works.scrollTo({ left: Math.max(0, target), behavior });
    window.setTimeout(() => {
      scrollSyncing = false;
    }, behavior === "smooth" ? 420 : 80);
  };

  const setActive = (idx, { fromScroll = false, scrollIntoView = true } = {}) => {
    i = ((idx % FLIPPER_PROJECTS.length) + FLIPPER_PROJECTS.length) % FLIPPER_PROJECTS.length;
    const p = FLIPPER_PROJECTS[i];
    const num = String(i + 1).padStart(3, "0");
    titleEl.textContent = p.title;
    if (tagEl) tagEl.textContent = p.tag;
    if (indexEl) indexEl.textContent = `0 ( ${num} ) 0`;
    works.classList.add("is-dimming");
    items.forEach((el) => {
      el.classList.toggle("is-active", el.getAttribute("data-project") === p.id);
    });
    if (!fromScroll && scrollIntoView) scrollActiveIntoView(i);
  };

  const nearestIndex = () => {
    const center = works.scrollLeft + works.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    items.forEach((el) => {
      const mid = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        const id = el.getAttribute("data-project");
        const idx = FLIPPER_PROJECTS.findIndex((p) => p.id === id);
        if (idx >= 0) best = idx;
      }
    });
    return best;
  };

  setActive(0, { scrollIntoView: false });
  requestAnimationFrame(() => scrollActiveIntoView(0, "auto"));

  setInterval(() => {
    if (Date.now() < pauseUntil) return;
    setActive(i + 1);
  }, 2800);

  items.forEach((el) => {
    el.addEventListener("mouseenter", () => {
      if (railIsScrollable() && window.matchMedia("(hover: none)").matches) return;
      const id = el.getAttribute("data-project");
      const idx = FLIPPER_PROJECTS.findIndex((p) => p.id === id);
      if (idx >= 0) {
        pauseUntil = Date.now() + 4000;
        setActive(idx, { scrollIntoView: false });
      }
    });
  });

  let scrollTick = false;
  works.addEventListener(
    "scroll",
    () => {
      if (!railIsScrollable() || scrollSyncing) return;
      pauseUntil = Date.now() + 4500;
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        scrollTick = false;
        const idx = nearestIndex();
        if (idx !== i) setActive(idx, { fromScroll: true });
      });
    },
    { passive: true }
  );

  works.addEventListener(
    "pointerdown",
    () => {
      if (railIsScrollable()) pauseUntil = Date.now() + 4500;
    },
    { passive: true }
  );
}
initHomeFlipper();

// Contact form
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");
const packageSelect = document.getElementById("package");

(function preselectPackageFromQuery() {
  if (!packageSelect) return;
  try {
    const wanted = new URLSearchParams(window.location.search).get("package");
    if (!wanted) return;
    const match = [...packageSelect.options].find(
      (opt) => opt.value === wanted || opt.textContent === wanted
    );
    if (match) packageSelect.value = match.value;
  } catch (_) {
    /* ignore */
  }
})();

function setStatus(message, kind) {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.className = "form-status" + (kind ? " " + kind : "");
}

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (form.querySelector('[name="_gotcha"]')?.value) return;
  setStatus("Sending…", "pending");
  if (submitBtn) submitBtn.disabled = true;
  try {
    const res = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      form.reset();
      setStatus("Thanks! Your project request has been sent. I'll be in touch shortly.", "success");
    } else {
      const data = await res.json().catch(() => ({}));
      const msg = data?.errors?.map((x) => x.message).join(", ");
      setStatus(msg || "Something went wrong. Please email me directly instead.", "error");
    }
  } catch (err) {
    setStatus("Network error. Please try again or email me directly.", "error");
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

// Scroll reveal
// The stagger delay is only for the entrance. It is cleared afterwards so it
// cannot hold back later transitions on the same element.
function markRevealed(el) {
  if (el.classList.contains("in")) return;
  el.classList.add("in");
  const clear = () => {
    el.style.transitionDelay = "";
  };
  const delay = parseFloat(el.style.transitionDelay) || 0;
  setTimeout(clear, delay + 800);
}
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        markRevealed(e.target);
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`;
  io.observe(el);
});
function revealInView() {
  const vh = window.innerHeight;
  const due = [...document.querySelectorAll(".reveal:not(.in)")].filter((el) => {
    const rect = el.getBoundingClientRect();
    return rect.top < vh - 40 && rect.bottom > 0;
  });
  due.forEach((el) => {
    markRevealed(el);
    io.unobserve(el);
  });
}
revealInView();
window.addEventListener("load", revealInView);

// Portfolio (works page)
let caseStudies = {};
const workProjectsEl = document.getElementById("workProjects");

const WORK_PREVIEWS = {
  tradeverified: { src: "assets/work/tv-landing.png", caption: "TradeVerified, Product" },
  scopesignal: { src: "assets/work/ss-demo.png", caption: "ScopeSignal, Product" },
  maxeimus: { src: "assets/work/work-identity.png", caption: "Maxeimus, Identity" },
  bcm: { src: "assets/work/bcm-crest.png", caption: "Blue Collar Millionaire, Mark" },
  knightsplay: { src: "assets/work/kp-wayfinding.png", caption: "Knights Play, Wayfinding" },
  ashfordvale: { src: "assets/work/av-home.png", caption: "Ashford Vale, Web" },
  harborglobal: { src: "assets/work/hg-home.png", caption: "Harbor Global, Web" },
  saltmarsh: { src: "assets/work/sm-home.png", caption: "Saltmarsh · Product Launch" },
  halden: { src: "assets/work/hb-home.png", caption: "Halden, Web concept" },
  ashgrove: { src: "assets/work/ag-home.jpg", caption: "Ashgrove, Web" },
  fieldmark: { src: "assets/work/fm-home.jpg", caption: "Fieldmark, Web" },
  natemcmillan: { src: "assets/work/nmf-home.jpg", caption: "Nate McMillan Foundation, Web" },
  temperaturepros: { src: "assets/work/tp-home.jpg", caption: "Temperature Pros, Web" },
};

function initPortfolio() {
  if (typeof WorkStore === "undefined") return;
  let data = WorkStore.load();
  const missing = WorkStore.getMissingProjectIds(data);
  if (missing.length) {
    missing.forEach((id) => {
      data = WorkStore.restoreProject(data, id);
    });
    WorkStore.save(data);
  }
  const nmf = data.projects.find((project) => project.id === "natemcmillan");
  const nmfSrcs = ((nmf && nmf.items) || []).map((item) => item.src);
  if (nmf && !nmfSrcs.includes("assets/work/nmf-moms.jpg")) {
    data = WorkStore.restoreProject(data, "natemcmillan");
    WorkStore.save(data);
  }
  caseStudies = WorkStore.buildCaseStudies(data.projects);
  if (workProjectsEl) {
    WorkStore.renderWorkSection(workProjectsEl, data.projects);
    bindCaseStudyTriggers();
    observeReveals(workProjectsEl);
  }
  initWorkIndex(data.projects);
}

function initWorkIndex(projects) {
  const listEl = document.getElementById("workIndexList");
  const previewEl = document.getElementById("workIndexPreview");
  const imgEl = document.getElementById("workIndexImg");
  const captionEl = document.getElementById("workIndexCaption");
  if (!listEl || !previewEl || !imgEl) return;

  const items = projects.map((p, i) => {
    const preview = WORK_PREVIEWS[p.id] || {
      src: (p.items && p.items[0] && p.items[0].src) || "",
      caption: [p.title, p.tag].filter(Boolean).join(", "),
    };
    const num = String(i + 1).padStart(2, "0");
    return { id: p.id, title: p.title, tag: p.tag || "", preview, num };
  });

  listEl.innerHTML = items
    .map(
      (item) => `
      <button type="button" class="work-index__item" role="listitem" data-project="${item.id}" data-src="${item.preview.src}" data-caption="${item.preview.caption}">
        <span class="work-index__num">${item.num}</span>
        <span class="work-index__title">${item.title}</span>
        <span class="work-index__meta">${item.tag}</span>
      </button>`
    )
    .join("");

  const indexRoot = document.getElementById("workIndex");
  let activeBtn = null;

  const showPreview = (btn) => {
    if (!btn) return;
    const src = btn.getAttribute("data-src");
    const caption = btn.getAttribute("data-caption") || "";
    if (!src) return;
    if (imgEl.getAttribute("src") !== src) {
      imgEl.style.opacity = "0";
      const reveal = () => { imgEl.style.opacity = ""; };
      imgEl.onload = reveal;
      imgEl.src = src;
      if (imgEl.complete) reveal();
    }
    if (captionEl) captionEl.textContent = caption;
    previewEl.classList.add("is-live");
    indexRoot?.classList.add("is-hovering");
    listEl.querySelectorAll(".work-index__item").forEach((el) => el.classList.remove("is-active"));
    btn.classList.add("is-active");
    activeBtn = btn;
  };

  listEl.querySelectorAll(".work-index__item").forEach((btn) => {
    btn.addEventListener("mouseenter", () => showPreview(btn));
    btn.addEventListener("focus", () => showPreview(btn));
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-project");
      if (id) openCaseStudy(id);
    });
  });

  indexRoot?.addEventListener("mouseleave", () => {
    indexRoot.classList.remove("is-hovering");
    if (activeBtn) activeBtn.classList.add("is-active");
  });

  if (items[0]) showPreview(listEl.querySelector(".work-index__item"));
}

function observeReveals(container) {
  if (!container) return;
  container.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });
  revealInView();
}

const caseModal = document.getElementById("caseModal");
const caseEls = {
  eyebrow: document.getElementById("caseEyebrow"),
  title: document.getElementById("caseTitle"),
  sub: document.getElementById("caseSub"),
  facts: document.getElementById("caseFacts"),
  gallery: document.getElementById("caseGallery"),
  body: document.getElementById("caseBody"),
  link: document.getElementById("caseLink"),
};
let lastFocused = null;

function getProjectDeepLinkId() {
  try {
    const fromQuery = new URLSearchParams(window.location.search).get("project");
    if (fromQuery && caseStudies[fromQuery]) return fromQuery;
  } catch (_) { /* ignore */ }
  const hash = (window.location.hash || "").replace(/^#/, "").trim();
  if (hash && caseStudies[hash]) return hash;
  return null;
}

function syncCaseStudyDeepLink(id) {
  if (!caseModal) return;
  const path = window.location.pathname;
  let search = window.location.search;
  try {
    const params = new URLSearchParams(search);
    if (params.has("project")) {
      params.delete("project");
      const next = params.toString();
      search = next ? `?${next}` : "";
    }
  } catch (_) { /* ignore */ }
  const next = id ? `${path}${search}#${id}` : `${path}${search}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current !== next) history.replaceState(null, "", next);
}

function openCaseStudy(id) {
  const data = caseStudies[id];
  if (!data || !caseModal) return;
  caseEls.eyebrow.textContent = data.eyebrow;
  caseEls.title.textContent = data.title;
  caseEls.sub.textContent = data.sub;
  caseEls.facts.innerHTML = data.facts
    .map((f) => `<li><strong>${f.label}:</strong> ${f.value}</li>`)
    .join("");
  caseEls.gallery.innerHTML = data.images
    .map(
      (img) =>
        `<figure><img src="${img.src}" alt="${data.title}: ${img.caption}" loading="lazy" /><figcaption>${img.caption}</figcaption></figure>`
    )
    .join("");
  if (caseEls.link) {
    if (data.link && data.link.href) {
      caseEls.link.href = data.link.href;
      caseEls.link.querySelector("span").textContent = data.link.label || "View live project";
      caseEls.link.hidden = false;
    } else {
      caseEls.link.hidden = true;
    }
  }
  const esc = WorkStore.escapeHtml;
  const blocks = [
    { heading: "Role, team & overview", body: data.overview },
    ...(data.sections || []),
    { heading: data.outcomeHeading || "Problems faced & what was achieved", body: data.outcome },
  ];
  caseEls.body.innerHTML = blocks
    .map((b) => {
      const content = Array.isArray(b.list)
        ? `<ul class="case-list">${b.list.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`
        : `<p>${esc(b.body)}</p>`;
      return `<div class="case-block"><h4>${esc(b.heading)}</h4>${content}</div>`;
    })
    .join("");
  caseEls.body.classList.toggle("case-body-long", blocks.length > 2);
  lastFocused = document.activeElement;
  caseModal.classList.add("open");
  caseModal.setAttribute("aria-hidden", "false");
  setScrollLock("modal-open", true);
  caseModal.querySelector(".case-modal-close")?.focus();
  caseModal.querySelector(".case-modal-scroll").scrollTop = 0;
  syncCaseStudyDeepLink(id);
}

function closeCaseStudy() {
  if (!caseModal) return;
  caseModal.classList.remove("open");
  caseModal.setAttribute("aria-hidden", "true");
  setScrollLock("modal-open", false);
  if (getProjectDeepLinkId()) syncCaseStudyDeepLink(null);
  if (lastFocused) lastFocused.focus();
}

window.openCaseStudy = openCaseStudy;

function bindCaseStudyTriggers() {
  workProjectsEl?.addEventListener("click", (e) => {
    const group = e.target.closest(".work-group[data-project]");
    if (!group) return;
    const clicked = e.target.closest(".work-item, .case-study-btn");
    if (!clicked) return;
    openCaseStudy(group.getAttribute("data-project"));
  });
}

function openCaseStudyFromLocation() {
  const id = getProjectDeepLinkId();
  if (id) openCaseStudy(id);
}

initPortfolio();
openCaseStudyFromLocation();

window.addEventListener("hashchange", () => {
  if (!caseModal) return;
  const id = getProjectDeepLinkId();
  if (id) openCaseStudy(id);
  else if (caseModal.classList.contains("open")) closeCaseStudy();
});

caseModal?.querySelectorAll("[data-close]").forEach((el) =>
  el.addEventListener("click", closeCaseStudy)
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && caseModal?.classList.contains("open")) closeCaseStudy();
});
