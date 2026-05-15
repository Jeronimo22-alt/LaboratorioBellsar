(function () {
  "use strict";

  var data = window.__BELLSAR__ || {};
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function $ (sel, scope) { return (scope || document).querySelector(sel); }
  function $$(sel, scope) { return Array.from((scope || document).querySelectorAll(sel)); }
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  /* ── Splash ──────────────────────────────────────────────── */
  function initSplash() {
    var splash = $("[data-splash]");
    if (!splash) return;
    function hide() { splash.classList.add("is-out"); }
    if (document.readyState === "complete") {
      setTimeout(hide, 500);
    } else {
      window.addEventListener("load", function () { setTimeout(hide, 400); });
    }
    setTimeout(hide, 3800); // JS safety net
  }

  /* ── Nav ─────────────────────────────────────────────────── */
  function initNav() {
    var nav = $(".nav");
    if (!nav) return;

    function onScroll() {
      if (window.scrollY > 40) nav.classList.add("is-solid");
      else nav.classList.remove("is-solid");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Hamburger / mobile menu
    var hamburger = $(".nav-hamburger");
    var mobileMenu = $(".nav-mobile");
    if (!hamburger || !mobileMenu) return;

    hamburger.addEventListener("click", function () {
      var open = hamburger.classList.toggle("is-open");
      mobileMenu.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
      hamburger.setAttribute("aria-expanded", String(open));
    });

    // Close on mobile link click
    $$(".nav-mobile-link, .nav-mobile-wa").forEach(function (link) {
      link.addEventListener("click", function () {
        hamburger.classList.remove("is-open");
        mobileMenu.classList.remove("is-open");
        document.body.style.overflow = "";
        hamburger.setAttribute("aria-expanded", "false");
      });
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        hamburger.classList.remove("is-open");
        mobileMenu.classList.remove("is-open");
        document.body.style.overflow = "";
      }
    });
  }

  /* ── Smooth scroll (native) ──────────────────────────────── */
  function initSmoothScroll() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var navOffset = 80;
      var top = target.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo({
        top: top,
        behavior: reduced ? "auto" : "smooth"
      });
    });
  }

  /* ── Reveal on scroll ────────────────────────────────────── */
  function initReveals() {
    var classes = [".reveal", ".reveal-left", ".reveal-right"];
    var els = [];
    classes.forEach(function (cls) {
      $$( cls).forEach(function (el) { els.push(el); });
    });
    if (!els.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -2% 0px" });

    els.forEach(function (el) { io.observe(el); });

    // 6-second safety net — reveal anything still hidden in viewport
    setTimeout(function () {
      els.forEach(function (el) {
        if (!el.classList.contains("is-visible") &&
            el.getBoundingClientRect().top < window.innerHeight + 200) {
          el.classList.add("is-visible");
        }
      });
    }, 6000);
  }

  /* ── Counter animation ───────────────────────────────────── */
  function initCounters() {
    var counters = $$("[data-count]");
    if (!counters.length) return;

    function easeOutQuad(t) { return t * (2 - t); }

    function animateCounter(el) {
      var target = parseInt(el.dataset.count, 10);
      var duration = 1800;
      var start = null;
      var startVal = 0;

      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = easeOutQuad(progress);
        var current = Math.round(startVal + (target - startVal) * eased);
        // Format with dots for thousands
        if (target >= 1000) {
          el.textContent = current.toLocaleString("es-AR");
        } else {
          el.textContent = current;
        }
        if (progress < 1) requestAnimationFrame(step);
        else {
          if (target >= 1000) el.textContent = target.toLocaleString("es-AR");
          else el.textContent = target;
        }
      }

      requestAnimationFrame(step);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          animateCounter(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { io.observe(el); });
  }

  /* ── GSAP ScrollTrigger reveals (enhanced) ───────────────── */
  function initGsapReveals() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // Hero title
    var heroTitle = $(".hero-title");
    if (heroTitle) {
      gsap.fromTo(heroTitle,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.0, ease: "expo.out",
          scrollTrigger: { trigger: heroTitle, start: "top 90%" } }
      );
    }

    // Stats bar
    var statsBar = $(".hero-stats");
    if (statsBar) {
      gsap.fromTo(Array.from(statsBar.children),
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "expo.out",
          scrollTrigger: { trigger: statsBar, start: "top 85%" } }
      );
    }

    // Service cards stagger
    var serviceCards = $$(".servicio-card");
    if (serviceCards.length) {
      gsap.fromTo(serviceCards,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.06, ease: "power3.out",
          scrollTrigger: { trigger: ".servicios-grid", start: "top 80%" } }
      );
    }

    // Porque pillars stagger
    var pillars = $$(".porque-pillar");
    if (pillars.length) {
      gsap.fromTo(pillars,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.15, ease: "power3.out",
          scrollTrigger: { trigger: ".porque-grid", start: "top 80%" } }
      );
    }
  }

  /* ── Hero image parallax (subtle) ───────────────────────── */
  function initHeroParallax() {
    if (!window.gsap || !window.ScrollTrigger) return;
    var heroImg = $(".hero-img");
    if (!heroImg) return;
    gsap.to(heroImg, {
      yPercent: reduced ? 0 : -8,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 1
      }
    });
  }

  /* ── GSAP init (gated) ───────────────────────────────────── */
  function initGsap() {
    if (!window.gsap || !window.ScrollTrigger) return;
    safe(initGsapReveals, "initGsapReveals");
    safe(initHeroParallax, "initHeroParallax");
  }

  /* ── Mouse parallax (desktop only, "efecto espacial") ──────── */
  function initMouseParallax() {
    if (!fineHover) return;
    var hero = $("#inicio");
    if (!hero) return;
    var items = $$("[data-depth]", hero);
    if (!items.length) return;

    var cx = window.innerWidth / 2;
    var cy = window.innerHeight / 2;
    window.addEventListener("resize", function () {
      cx = window.innerWidth / 2;
      cy = window.innerHeight / 2;
    }, { passive: true });

    var raf = null;
    var mx = cx, my = cy;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX;
      my = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var dx = (mx - cx) / cx;
        var dy = (my - cy) / cy;
        items.forEach(function (el) {
          var d = parseFloat(el.dataset.depth) || 1;
          el.style.transform = "translate(" + (dx * d * 18).toFixed(1) + "px," + (dy * d * 12).toFixed(1) + "px)";
        });
      });
    }, { passive: true });
  }

  /* ── Boot ────────────────────────────────────────────────── */
  function boot() {
    safe(initSplash, "initSplash");
    safe(initNav, "initNav");
    safe(initSmoothScroll, "initSmoothScroll");
    safe(initReveals, "initReveals");
    safe(initCounters, "initCounters");
    safe(initGsap, "initGsap");
    safe(initMouseParallax, "initMouseParallax");
    document.documentElement.classList.add("js-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

})();
