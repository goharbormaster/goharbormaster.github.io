// HarborMaster site: theme toggle, mobile nav, copy buttons, reveals.
(function () {
  "use strict";

  // Footer year.
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Theme toggle (dark <-> light within the Default family).
  var toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var root = document.documentElement;
      var next =
        root.getAttribute("data-theme") === "default-light"
          ? "default-dark"
          : "default-light";
      // Cross-fade the whole page through the View Transitions API
      // (GPU-composited snapshot; instant switch where unsupported).
      var apply = function () {
        root.setAttribute("data-theme", next);
      };
      if (document.startViewTransition &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        document.startViewTransition(apply);
      } else {
        apply();
      }
      try {
        localStorage.setItem("hm_site_theme", next);
      } catch (e) { /* storage unavailable — theme applies for this visit */ }
    });
  }

  // Mobile nav.
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("siteNav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Copy buttons for the quickstart snippets.
  document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var el = document.getElementById(btn.getAttribute("data-copy-target"));
      if (!el) return;
      var text = el.textContent;
      var done = function () {
        var label = btn.querySelector("span");
        if (!label) return;
        var prev = label.textContent;
        label.textContent = "Copied";
        window.setTimeout(function () { label.textContent = prev; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) { /* ignore */ }
        document.body.removeChild(ta);
        done();
      }
    });
  });

  // Screenshot lightbox: click (or Enter/Space on) any .zoomable
  // figure to open it; arrows/Esc/backdrop navigate and close.
  var zoomables = Array.prototype.slice.call(document.querySelectorAll(".zoomable"));
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightboxImg");
  var lbCaption = document.getElementById("lightboxCaption");
  var lbCount = document.getElementById("lightboxCount");
  var lbIndex = 0;
  var lastTrigger = null;

  function openLightbox(i, trigger) {
    if (!lightbox || !zoomables.length) return;
    lbIndex = (i + zoomables.length) % zoomables.length;
    var fig = zoomables[lbIndex];
    var img = fig.querySelector("img");
    lbImg.src = img.getAttribute("src");
    lbImg.alt = img.getAttribute("alt") || "";
    lbCaption.textContent = fig.getAttribute("data-caption") || img.getAttribute("alt") || "";
    lbCount.textContent = (lbIndex + 1) + " / " + zoomables.length;
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    lastTrigger = trigger || null;
    var closeBtn = lightbox.querySelector(".lightbox-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  }

  if (lightbox) {
    zoomables.forEach(function (fig, i) {
      fig.addEventListener("click", function () { openLightbox(i, fig); });
      fig.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(i, fig);
        }
      });
    });
    lightbox.querySelectorAll("[data-lightbox-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });
    document.getElementById("lightboxPrev").addEventListener("click", function () {
      openLightbox(lbIndex - 1, lastTrigger);
    });
    document.getElementById("lightboxNext").addEventListener("click", function () {
      openLightbox(lbIndex + 1, lastTrigger);
    });
    document.addEventListener("keydown", function (e) {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") openLightbox(lbIndex - 1, lastTrigger);
      else if (e.key === "ArrowRight") openLightbox(lbIndex + 1, lastTrigger);
    });
  }

  // Stat count-up when the strip scrolls into view.
  var statsEl = document.querySelector(".stats");
  if (statsEl && "IntersectionObserver" in window) {
    var counted = false;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var statsIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting || counted) return;
          counted = true;
          statsEl.querySelectorAll("dt[data-count]").forEach(function (dt) {
            var target = parseInt(dt.getAttribute("data-count"), 10) || 0;
            var suffix = dt.getAttribute("data-suffix") || "";
            if (reduceMotion) {
              dt.textContent = target + suffix;
              return;
            }
            var t0 = null;
            var step = function (ts) {
              if (t0 === null) t0 = ts;
              var p = Math.min(1, (ts - t0) / 900);
              var eased = 1 - Math.pow(1 - p, 3);
              dt.textContent = Math.round(target * eased) + suffix;
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
          statsIo.disconnect();
        });
      },
      { threshold: 0.4 }
    );
    statsIo.observe(statsEl);
  }

  // Header shadow + back-to-top visibility on scroll.
  var header = document.querySelector(".site-header");
  var toTop = document.getElementById("toTop");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle("scrolled", y > 8);
      if (toTop) toTop.classList.toggle("show", y > 600);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  // Reveal-on-scroll (content is visible without JS via the
  // reduced-motion / no-JS fallback in CSS only when .in is added;
  // elements start hidden only when JS is present — see below).
  if ("IntersectionObserver" in window) {
    var els = document.querySelectorAll(".reveal");
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("in");
    });
  }
})();

// GitHub stars counter for the Star button: live count from the
// public API, cached in localStorage for an hour. Stays hidden
// while the count is unavailable (e.g. repo still private).
(function () {
  var els = document.querySelectorAll("[data-stars-count]");
  if (!els.length) return;
  var KEY = "hm_site_stars", TTL = 3600 * 1000;
  function fmt(n) {
    try {
      return new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
    } catch (e) {
      return String(n);
    }
  }
  function render(n) {
    els.forEach(function (el) {
      el.textContent = fmt(n);
      el.title = n + (n === 1 ? " star on GitHub" : " stars on GitHub");
      el.hidden = false;
    });
  }
  var cached = null;
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) cached = JSON.parse(raw);
  } catch (e) {}
  if (cached && typeof cached.count === "number" && Date.now() - cached.ts < TTL) {
    render(cached.count);
    return;
  }
  fetch("https://api.github.com/repos/goharbormaster/harbormaster", {
    headers: { Accept: "application/vnd.github+json" },
  })
    .then(function (r) {
      if (!r.ok) throw new Error("stars " + r.status);
      return r.json();
    })
    .then(function (d) {
      if (typeof d.stargazers_count !== "number") return;
      render(d.stargazers_count);
      try {
        localStorage.setItem(KEY, JSON.stringify({ count: d.stargazers_count, ts: Date.now() }));
      } catch (e) {}
    })
    .catch(function () {
      if (cached && typeof cached.count === "number") render(cached.count);
    });
})();
