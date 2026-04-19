/**
 * F1 Premium Site — Shared behavior (MPA)
 * Loader, parallax, reveals, splits, countdowns, counters, tilt, nav, cursor, lazy load, lightbox, transitions
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  /* ---------- Config ---------- */
  const NEXT_RACE_ISO = "2026-05-03T14:00:00"; /* illustrative: European GP Sunday */

  /* ---------- Utils ---------- */
  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }
  function qsa(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function getTimeParts(target) {
    const now = Date.now();
    const diff = Math.max(0, target - now);
    const s = Math.floor(diff / 1000);
    return {
      total: diff,
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    };
  }

  /* ---------- Page loader ---------- */
  function initLoader() {
    const loader = qs(".page-loader");
    if (!loader) return;

    const bar = qs(".page-loader__bar-fill", loader);
    document.body.classList.add("is-loading");

    window.addEventListener("load", function () {
      if (bar) bar.style.animationPlayState = "running";
      setTimeout(function () {
        loader.classList.add("is-hidden");
        document.body.classList.remove("is-loading");
      }, prefersReducedMotion ? 200 : 900);
    });
  }

  /* ---------- Page transitions (MPA) ---------- */
  function initPageTransitions() {
    if (prefersReducedMotion) return;

    let overlay = qs(".page-transition");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.className = "page-transition";
      document.body.appendChild(overlay);
    }

    function currentPageFile() {
      var p = location.pathname.split("/").pop();
      return p && p.length ? p : "index.html";
    }

    qsa('a[href$=".html"], a[href*=".html#"]').forEach(function (link) {
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      var hrefAttr = link.getAttribute("href");
      if (!hrefAttr || hrefAttr.startsWith("#")) return;

      link.addEventListener("click", function (e) {
        if (link.hostname && link.hostname !== location.hostname) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

        var parts = hrefAttr.split("#");
        var pathPart = parts[0];
        var hash = parts[1];
        var file = pathPart.split("/").pop() || "index.html";
        var cur = currentPageFile();

        if (file === cur && hash) {
          e.preventDefault();
          var target = document.getElementById(hash);
          if (target) {
            target.scrollIntoView({
              behavior: prefersReducedMotion ? "auto" : "smooth",
              block: "start",
            });
          }
          return;
        }

        if (file === cur && !hash) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
          return;
        }

        e.preventDefault();
        overlay.classList.remove("is-active");
        void overlay.offsetWidth;
        overlay.classList.add("is-active");

        setTimeout(function () {
          window.location.href = hrefAttr;
        }, 480);
      });
    });
  }

  /* ---------- Navbar scroll ---------- */
  function initHeader() {
    const header = qs(".site-header");
    if (!header) return;

    let ticking = false;
    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 40);
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();

    const toggle = qs(".nav-toggle");
    const nav = qs(".site-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", nav.classList.contains("is-open"));
      });
      nav.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ---------- Active nav link ---------- */
  function initActiveNav() {
    const path = location.pathname.split("/").pop() || "index.html";
    qsa(".site-nav a").forEach(function (a) {
      const href = a.getAttribute("href");
      if (href === path || (path === "" && href === "index.html")) {
        a.classList.add("is-active");
      }
    });
  }

  /* ---------- Cursor glow ---------- */
  function initCursorGlow() {
    if (prefersReducedMotion || isCoarsePointer) {
      document.body.classList.add("no-cursor-glow");
      return;
    }

    let el = qs(".cursor-glow");
    if (!el) {
      el = document.createElement("div");
      el.className = "cursor-glow";
      document.body.appendChild(el);
    }

    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    let raf;

    function loop() {
      cx += (mx - cx) * 0.12;
      cy += (my - cy) * 0.12;
      el.style.left = cx + "px";
      el.style.top = cy + "px";
      raf = requestAnimationFrame(loop);
    }

    window.addEventListener(
      "mousemove",
      function (e) {
        mx = e.clientX;
        my = e.clientY;
        el.classList.add("is-visible");
      },
      { passive: true }
    );

    window.addEventListener("mouseleave", function () {
      el.classList.remove("is-visible");
    });

    loop();
    window.addEventListener("blur", function () {
      cancelAnimationFrame(raf);
    });
  }

  /* ---------- Parallax ---------- */
  function initParallax() {
    if (prefersReducedMotion) return;

    const layers = qsa("[data-parallax]");
    if (!layers.length) return;

    let ticking = false;

    function run() {
      const scrollY = window.scrollY;
      layers.forEach(function (node) {
        const speed = parseFloat(node.getAttribute("data-parallax")) || 0.15;
        const y = scrollY * speed;
        node.style.transform = "translate3d(0, " + y + "px, 0)";
      });
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          requestAnimationFrame(run);
          ticking = true;
        }
      },
      { passive: true }
    );
    run();
  }

  /* ---------- Section parallax bands ---------- */
  function initParallaxBands() {
    if (prefersReducedMotion) return;
    const bands = qsa("[data-parallax-band]");
    if (!bands.length) return;

    let ticking = false;
    function run() {
      const y = window.scrollY;
      bands.forEach(function (el) {
        const s = parseFloat(el.getAttribute("data-parallax-band")) || 0.05;
        el.style.transform = "translate3d(0, " + (y * s * -0.22) + "px, 0)";
      });
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          requestAnimationFrame(run);
          ticking = true;
        }
      },
      { passive: true }
    );
    run();
  }

  /* ---------- Hero background slideshow ---------- */
  function initHeroSlideshow() {
    const root = qs("[data-hero-slideshow]");
    if (!root) return;
    const slides = qsa(".hero__slide", root);
    if (slides.length < 2) return;

    if (prefersReducedMotion) {
      slides.forEach(function (s, idx) {
        s.classList.toggle("is-active", idx === 0);
      });
      return;
    }

    let idx = 0;
    setInterval(function () {
      slides[idx].classList.remove("is-active");
      idx = (idx + 1) % slides.length;
      slides[idx].classList.add("is-active");
    }, 7000);
  }

  function showToast(message) {
    let t = qs(".site-toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "site-toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = message;
    t.classList.add("is-visible");
    clearTimeout(showToast._hide);
    showToast._hide = setTimeout(function () {
      t.classList.remove("is-visible");
    }, 3200);
  }

  /* ---------- Circuits explorer (circuits.html + circuits-data.js) ---------- */
  function initCircuitExplorer() {
    const root = qs("[data-circuits-root]");
    const grid = qs("[data-circuits-grid]");
    const modal = qs("[data-circuit-modal]");
    if (!root || !grid || !modal) return;
    if (typeof window.F1_CIRCUITS === "undefined" || !window.F1_CIRCUITS.length) return;

    function escAttr(s) {
      return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    }

    function escHtml(s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    const m = {
      title: qs("[data-modal-title]", modal),
      location: qs("[data-modal-location]", modal),
      flag: qs("[data-modal-flag]", modal),
      map: qs("[data-modal-map]", modal),
      photo: qs("[data-modal-photo]", modal),
      length: qs("[data-modal-length]", modal),
      laps: qs("[data-modal-laps]", modal),
      first: qs("[data-modal-first]", modal),
      record: qs("[data-modal-record]", modal),
      weather: qs("[data-modal-weather]", modal),
      overtaking: qs("[data-modal-overtaking]", modal),
      history: qs("[data-modal-history]", modal),
    };

    let lastFocus = null;

    function fillLists(ul, items) {
      if (!ul) return;
      ul.innerHTML = "";
      items.forEach(function (text) {
        const li = document.createElement("li");
        li.textContent = text;
        ul.appendChild(li);
      });
    }

    function fillModal(c) {
      if (m.title) m.title.textContent = c.name;
      if (m.location) m.location.textContent = c.city + " · " + c.country;
      if (m.flag) m.flag.textContent = c.flag || "";
      if (m.map) {
        m.map.src = c.layoutUrl;
        m.map.alt = c.short + " — track layout (diagram)";
      }
      if (m.photo) {
        m.photo.src = c.photoUrl;
        m.photo.alt = c.name + " — venue photograph";
      }
      if (m.length) m.length.textContent = c.lengthKm;
      if (m.laps) m.laps.textContent = String(c.laps);
      if (m.first) m.first.textContent = String(c.firstGp);
      if (m.record) m.record.textContent = c.lapRecord;
      if (m.weather) m.weather.textContent = c.weather;
      fillLists(m.overtaking, c.overtaking || []);
      fillLists(m.history, c.history || []);
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
      lastFocus = null;
    }

    function openModal(id) {
      const c = window.F1_CIRCUITS.find(function (x) {
        return x.id === id;
      });
      if (!c) return;
      lastFocus = document.activeElement;
      fillModal(c);
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      const closeBtn = qs("[data-circuit-modal-close]", modal);
      if (closeBtn && typeof closeBtn.focus === "function") {
        setTimeout(function () {
          closeBtn.focus();
        }, prefersReducedMotion ? 0 : 60);
      }
    }

    window.F1_CIRCUITS.forEach(function (c, index) {
      const article = document.createElement("article");
      article.className = "circuit-grid-card reveal glass card-tilt";
      if (index % 4 === 1) article.classList.add("reveal-delay-1");
      else if (index % 4 === 2) article.classList.add("reveal-delay-2");
      else if (index % 4 === 3) article.classList.add("reveal-delay-3");

      const corners = (c.corners || [])
        .slice(0, 4)
        .map(function (name) {
          return '<span class="circuit-pill">' + escHtml(name) + "</span>";
        })
        .join("");

      article.innerHTML =
        '<button type="button" class="circuit-grid-card__open" data-circuit-open="' +
        escAttr(c.id) +
        '" aria-haspopup="dialog" aria-label="' +
        escAttr("Open " + c.short + " briefing") +
        '"></button>' +
        '<div class="circuit-grid-card__visual">' +
        '<img class="circuit-grid-card__photo lazy" width="640" height="400" loading="lazy" decoding="async" src="' +
        escAttr(c.photoUrl) +
        '" alt="' +
        escAttr(c.name + " — venue") +
        '" />' +
        '<div class="circuit-grid-card__map" aria-hidden="true">' +
        '<span class="circuit-grid-card__map-scan"></span>' +
        '<img class="circuit-grid-card__track lazy" width="360" height="220" loading="lazy" decoding="async" src="' +
        escAttr(c.layoutUrl) +
        '" alt="" />' +
        "</div>" +
        '<span class="circuit-grid-card__flag">' +
        (c.flag || "") +
        "</span>" +
        "</div>" +
        '<div class="circuit-grid-card__body">' +
        "<h3>" +
        escHtml(c.short) +
        "</h3>" +
        "<p>" +
        escHtml(c.country) +
        "</p>" +
        '<dl class="circuit-grid-card__stats">' +
        "<div><dt>Length</dt><dd>" +
        escHtml(c.lengthKm) +
        "</dd></div>" +
        "<div><dt>Laps</dt><dd>" +
        escHtml(String(c.laps)) +
        "</dd></div>" +
        "<div><dt>First GP</dt><dd>" +
        escHtml(String(c.firstGp)) +
        "</dd></div>" +
        "</dl>" +
        '<div class="circuit-grid-card__corners">' +
        corners +
        "</div>" +
        '<span class="circuit-grid-card__hint">View briefing</span>' +
        "</div>";

      const trackImg = qs(".circuit-grid-card__track", article);
      if (trackImg) trackImg.alt = c.short + " layout";

      grid.appendChild(article);
    });

    grid.addEventListener("click", function (e) {
      const opener = e.target.closest("[data-circuit-open]");
      if (!opener) return;
      const id = opener.getAttribute("data-circuit-open");
      if (id) openModal(id);
    });

    qsa("[data-circuit-modal-close]", modal).forEach(function (btn) {
      btn.addEventListener("click", function () {
        closeModal();
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });

    function tryOpenFromHash() {
      const raw = location.hash.replace(/^#/, "");
      if (!raw) return;
      const found = window.F1_CIRCUITS.some(function (x) {
        return x.id === raw;
      });
      if (found) openModal(raw);
    }

    setTimeout(tryOpenFromHash, prefersReducedMotion ? 0 : 120);
    window.addEventListener("hashchange", tryOpenFromHash);
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const els = qsa(".reveal");
    if (!els.length) return;

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    els.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- Text split (hero) ---------- */
  function initTextSplit() {
    const targets = qsa("[data-split]");
    targets.forEach(function (el) {
      const text = el.textContent.trim();
      el.textContent = "";
      const mode = el.getAttribute("data-split") || "chars";
      const units = mode === "words" ? text.split(/\s+/) : Array.from(text);

      units.forEach(function (unit, i) {
        if (mode === "words") {
          const w = document.createElement("span");
          w.className = "split-word";
          w.style.display = "inline-block";
          w.style.overflow = "hidden";
          const inner = document.createElement("span");
          inner.className = "split-char";
          inner.textContent = unit + (i < units.length - 1 ? "\u00a0" : "");
          inner.style.animationDelay = 0.04 * i + "s";
          w.appendChild(inner);
          el.appendChild(w);
        } else {
          const span = document.createElement("span");
          span.className = "split-char";
          span.textContent = unit === " " ? "\u00a0" : unit;
          span.style.animationDelay = 0.02 * i + "s";
          el.appendChild(span);
        }
      });
    });
  }

  /* ---------- Countdown ---------- */
  function renderCountdown(container, targetDate) {
    if (!container) return;
    const target = targetDate.getTime();
    const fields = {
      days: qs("[data-cd-days]", container),
      hours: qs("[data-cd-hours]", container),
      minutes: qs("[data-cd-minutes]", container),
      seconds: qs("[data-cd-seconds]", container),
    };

    function tick() {
      const t = getTimeParts(target);
      if (fields.days) fields.days.textContent = String(t.days);
      if (fields.hours) fields.hours.textContent = pad(t.hours);
      if (fields.minutes) fields.minutes.textContent = pad(t.minutes);
      if (fields.seconds) fields.seconds.textContent = pad(t.seconds);
    }

    tick();
    setInterval(tick, 1000);
  }

  function initCountdowns() {
    const main = qs("[data-countdown]");
    if (main) {
      renderCountdown(main, new Date(main.getAttribute("data-countdown") || NEXT_RACE_ISO));
    }

    qsa("[data-race-date]").forEach(function (card) {
      const iso = card.getAttribute("data-race-date");
      const out = qs("[data-race-cd]", card);
      if (!iso || !out) return;

      function tick() {
        const t = getTimeParts(new Date(iso).getTime());
        if (t.total <= 0) {
          out.textContent = "LIVE";
          return;
        }
        out.textContent = t.days + "d " + pad(t.hours) + "h";
      }

      tick();
      setInterval(tick, 60000);
    });
  }

  /* ---------- Stat counters ---------- */
  function initCounters() {
    const counters = qsa("[data-counter]");
    if (!counters.length) return;

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const end = parseInt(el.getAttribute("data-counter"), 10) || 0;
          const suffix = el.getAttribute("data-counter-suffix") || "";
          const duration = prefersReducedMotion ? 0 : 1600;
          const start = performance.now();

          function easeOutExpo(t) {
            return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
          }

          function step(now) {
            const p = Math.min(1, (now - start) / duration);
            const val = Math.round(end * easeOutExpo(p));
            el.textContent = val.toLocaleString() + suffix;
            if (p < 1) requestAnimationFrame(step);
          }

          if (duration === 0) {
            el.textContent = end.toLocaleString() + suffix;
          } else {
            requestAnimationFrame(step);
          }
          io.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach(function (c) {
      io.observe(c);
    });
  }

  /* ---------- Card tilt ---------- */
  function initTilt() {
    if (prefersReducedMotion || isCoarsePointer) return;

    qsa(".card-tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const px = (x / r.width - 0.5) * 2;
        const py = (y / r.height - 0.5) * 2;
        const rotX = py * -6;
        const rotY = px * 8;
        card.style.transform =
          "perspective(900px) rotateX(" + rotX + "deg) rotateY(" + rotY + "deg) translateZ(0)";
      });

      card.addEventListener("mouseleave", function () {
        card.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
      });
    });
  }

  /* ---------- Lazy images ---------- */
  function initLazyImages() {
    const images = qsa("img.lazy");
    if (!images.length) return;

    if ("loading" in HTMLImageElement.prototype) {
      images.forEach(function (img) {
        img.loading = "lazy";
        img.addEventListener("load", function () {
          img.classList.add("is-loaded");
        });
        if (img.complete) img.classList.add("is-loaded");
      });
      return;
    }

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const img = entry.target;
          const src = img.dataset.src;
          if (src) {
            img.src = src;
            img.removeAttribute("data-src");
            img.addEventListener("load", function () {
              img.classList.add("is-loaded");
            });
          }
          io.unobserve(img);
        });
      },
      { rootMargin: "120px" }
    );

    images.forEach(function (img) {
      io.observe(img);
    });
  }

  /* ---------- Gallery lightbox ---------- */
  function initLightbox() {
    const lb = qs(".lightbox");
    if (!lb) return;

    const imgEl = qs(".lightbox__img", lb);
    const closeBtn = qs(".lightbox__close", lb);

    function open(src, alt) {
      if (imgEl) {
        imgEl.src = src;
        imgEl.alt = alt || "";
      }
      lb.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function close() {
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    qsa("[data-lightbox]").forEach(function (item) {
      item.addEventListener("click", function () {
        const img = item.querySelector("img");
        if (img) open(img.src, img.alt);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    lb.addEventListener("click", function (e) {
      if (e.target === lb) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* ---------- Smooth anchor scroll (same page) ---------- */
  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        const id = a.getAttribute("href");
        if (id.length <= 1) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      });
    });
  }

  /* ---------- Contact form (demo) ---------- */
  function initContactForm() {
    const form = qs("[data-contact-form]");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const btn = qs("button[type=submit]", form);
      const original = btn ? btn.textContent : "";
      if (btn) {
        btn.textContent = "Sent";
        btn.disabled = true;
      }
      showToast("Message received — this demo does not send email.");
      setTimeout(function () {
        if (btn) {
          btn.textContent = original;
          btn.disabled = false;
        }
        form.reset();
      }, 2200);
    });
  }

  /* ---------- Newsletter (demo) ---------- */
  function initNewsletter() {
    const form = qs("[data-newsletter]");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const input = qs("input[type=email]", form);
      if (input) input.value = "";
      showToast("Thanks — you are on the list. (Demo inbox)");
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initLoader();
    initPageTransitions();
    initHeader();
    initActiveNav();
    initCursorGlow();
    initParallax();
    initParallaxBands();
    initHeroSlideshow();
    initCircuitExplorer();
    initReveal();
    initTextSplit();
    initCountdowns();
    initCounters();
    initTilt();
    initLazyImages();
    initLightbox();
    initSmoothAnchors();
    initContactForm();
    initNewsletter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
