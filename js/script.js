/* ============================================================
   Ar-jay J. Salita â€” Portfolio scripts
   Navigation Â· Theme toggle Â· Smooth scroll Â· Reveal on scroll
   ============================================================ */
(function () {
  "use strict";

  var docEl = document.documentElement;

  /* ---------- Theme (dark / light) ---------- */
  var THEME_KEY = "arjay-portfolio-theme";

  function applyTheme(theme) {
    docEl.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* storage unavailable */ }
    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  var savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (e) { /* ignore */ }

  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current = docEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(current);
    });
  }

  /* ---------- Mobile navigation ---------- */
  var burger = document.getElementById("nav-burger");
  var menu = document.getElementById("nav-menu");

  function closeMenu() {
    if (!menu || !burger) return;
    menu.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
  }

  function openMenu() {
    menu.classList.add("open");
    burger.classList.add("open");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Close menu");
    document.body.classList.add("menu-open");
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      if (menu.classList.contains("open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close when a link is chosen
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    // Close when resizing back to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ---------- Header shadow + back-to-top ---------- */
  var header = document.querySelector(".site-header");
  var backToTop = document.getElementById("back-to-top");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 10);
    if (backToTop) backToTop.classList.toggle("visible", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link while scrolling ---------- */
  var sections = Array.prototype.slice.call(
    document.querySelectorAll("main section[id]")
  );
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".nav__link")
  );

  function setActiveLink() {
    var pos = window.scrollY + 120;
    var currentId = "";
    sections.forEach(function (sec) {
      if (sec.offsetTop <= pos) currentId = sec.id;
    });
    navLinks.forEach(function (link) {
      var match = link.getAttribute("href") === "#" + currentId;
      link.classList.toggle("active", match);
    });
  }
  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- Smooth scrolling (offset-safe for older browsers) ---------- */
  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute("href");
    if (!id || id === "#") return;
    var target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    var headerH = header ? header.offsetHeight : 68;
    var top = target.getBoundingClientRect().top + window.pageYOffset - headerH - 8;
    window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
    if (history.replaceState) history.replaceState(null, "", id);
  });

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

(function () {
  "use strict";

  /* ============================================================
     ANIMATION UPGRADE
     ============================================================ */
  var reducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Hero staggered load reveal ---------- */
  var heroAnims = document.querySelectorAll(".hero__anim");
  heroAnims.forEach(function (el, i) {
    el.style.setProperty("--d", (i * 0.09).toFixed(2) + "s");
  });

  var heroImg = document.querySelector(".hero__frame img");
  function markLoaded() {
    document.body.classList.add("is-loaded");
  }
  if (heroImg && !heroImg.complete) {
    heroImg.addEventListener("load", markLoaded, { once: true });
    heroImg.addEventListener("error", markLoaded, { once: true });
    // Fallback so the hero never stays hidden
    setTimeout(markLoaded, 1500);
  } else {
    // Image already cached/decoded — reveal right away
    setTimeout(markLoaded, 60);
  }

  /* ---------- 2. Typing effect ---------- */
  var typedEl = document.getElementById("typed-text");
  if (typedEl && !reducedMotion) {
    var phrases = [
      "IT Graduate",
      "Data Entry",
      "Office Administration",
      "Graphic Design",
      "Web Development"
    ];
    typedEl.textContent = "";
    var pIndex = 0, cIndex = 0, deleting = false;
    var typeTick = function () {
      var phrase = phrases[pIndex];
      cIndex = deleting ? cIndex - 1 : cIndex + 1;
      typedEl.textContent = phrase.slice(0, cIndex);
      var delay = deleting ? 45 : 85;
      if (!deleting && cIndex === phrase.length) {
        delay = 1700;
        deleting = true;
      } else if (deleting && cIndex === 0) {
        deleting = false;
        pIndex = (pIndex + 1) % phrases.length;
        delay = 400;
      }
      setTimeout(typeTick, delay);
    };
    setTimeout(typeTick, 1600);
  }

  /* ---------- 3. Photo parallax (mouse + scroll) ---------- */
  var heroSection = document.querySelector(".hero");
  var heroMedia = document.querySelector(".hero__media");
  var finePointer = window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (heroSection && heroImg && finePointer && !reducedMotion) {
    heroSection.addEventListener("mousemove", function (e) {
      var r = heroSection.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      heroImg.style.transform =
        "translate3d(" + (-x * 14).toFixed(2) + "px," +
        (-y * 14).toFixed(2) + "px,0) scale(1.05)";
    });
    heroSection.addEventListener("mouseleave", function () {
      heroImg.style.transform = "";
    });
  }

  if (heroMedia && heroSection && !reducedMotion) {
    var parallaxTicking = false;
    var onParallax = function () {
      if (parallaxTicking) return;
      parallaxTicking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY || window.pageYOffset;
        var h = heroSection.offsetHeight || 1;
        var offset = Math.min(y, h) * -0.05;
        heroMedia.style.transform = "translate3d(0," + offset.toFixed(2) + "px,0)";
        parallaxTicking = false;
      });
    };
    window.addEventListener("scroll", onParallax, { passive: true });
  }

  /* ---------- 5. Skill card 3D tilt + glare ---------- */
  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".skill-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        card.style.transform =
          "perspective(750px) rotateX(" + ((0.5 - py) * 9).toFixed(2) +
          "deg) rotateY(" + ((px - 0.5) * 11).toFixed(2) +
          "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ---------- 7. Self-drawing timelines ---------- */
  var timelines = document.querySelectorAll(".timeline");
  if ("IntersectionObserver" in window) {
    var tlObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("drawn");
          tlObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    timelines.forEach(function (tl) { tlObserver.observe(tl); });
  } else {
    timelines.forEach(function (tl) { tl.classList.add("drawn"); });
  }

  /* ---------- 8. Word-by-word section titles ---------- */
  if (!reducedMotion) {
    document.querySelectorAll(".section__title").forEach(function (title) {
      var words = title.textContent.trim().split(/\s+/);
      title.innerHTML = words.map(function (word, i) {
        return '<span class="w"><span class="wi" style="--wd:' +
          (i * 0.07).toFixed(2) + 's">' + word + "</span></span>";
      }).join(" ");
    });
  }

  /* ---------- 10. Stats count-up ---------- */
  function runCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reducedMotion) { el.textContent = String(target); return; }
    var duration = 1400;
    var startTime = null;
    var step = function (now) {
      if (startTime === null) startTime = now;
      var t = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  var statNums = document.querySelectorAll(".stat__num");
  if (statNums.length) {
    if ("IntersectionObserver" in window) {
      var statObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll(".stat__num").forEach(runCount);
            statObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      var statsGrid = document.querySelector(".stats__grid");
      if (statsGrid) statObserver.observe(statsGrid);
    } else {
      statNums.forEach(runCount);
    }
  }

})();

