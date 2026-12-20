/* =========================================================
   Shakti Fitness Club — interactions
   ========================================================= */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- sticky header ---------- */
  var header = $(".header");
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle("is-sticky", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
  var drawer = $(".mobile-nav");
  var overlay = $(".nav-overlay");
  var burger = $(".hamburger");
  function closeNav() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    overlay.classList.remove("is-open");
    document.body.style.overflow = "";
    if (burger) burger.setAttribute("aria-expanded", "false");
  }
  if (burger && drawer && overlay) {
    burger.addEventListener("click", function () {
      drawer.classList.add("is-open");
      overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
      burger.setAttribute("aria-expanded", "true");
    });
    overlay.addEventListener("click", closeNav);
    var closeBtn = $(".mobile-nav-close");
    if (closeBtn) closeBtn.addEventListener("click", closeNav);
    $$(".mobile-nav a").forEach(function (a) { a.addEventListener("click", closeNav); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });
  }

  /* ---------- back to top ---------- */
  var toTop = $(".back-to-top");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("is-visible", window.scrollY > 500);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- hero slider ---------- */
  var heroSlides = $$(".hero-slide");
  if (heroSlides.length) {
    var dotsWrap = $(".hero-dots");
    var current = 0;
    var timer = null;

    if (dotsWrap) {
      heroSlides.forEach(function (s, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Go to slide " + (i + 1));
        if (i === 0) b.classList.add("is-active");
        b.addEventListener("click", function () { go(i); restart(); });
        dotsWrap.appendChild(b);
      });
    }
    var dots = dotsWrap ? $$("button", dotsWrap) : [];

    function go(i) {
      current = (i + heroSlides.length) % heroSlides.length;
      heroSlides.forEach(function (s, n) { s.classList.toggle("is-active", n === current); });
      dots.forEach(function (d, n) { d.classList.toggle("is-active", n === current); });
    }
    function next() { go(current + 1); }
    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(next, 6500);
    }
    heroSlides[0].classList.add("is-active");

    var prevBtn = $(".hero-arrow.prev");
    var nextBtn = $(".hero-arrow.next");
    if (prevBtn) prevBtn.addEventListener("click", function () { go(current - 1); restart(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { next(); restart(); });

    var hero = $(".hero");
    if (hero) {
      hero.addEventListener("mouseenter", function () { if (timer) clearInterval(timer); });
      hero.addEventListener("mouseleave", restart);
      hero.addEventListener("touchstart", function () { if (timer) clearInterval(timer); }, { passive: true });
      hero.addEventListener("touchend", restart, { passive: true });
    }
    restart();
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = $$(".reveal, .reveal-left, .reveal-right");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var delay = entry.target.getAttribute("data-delay") || 0;
          entry.target.style.transitionDelay = delay + "ms";
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- counters ---------- */
  var counters = $$("[data-count]");
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = (el.getAttribute("data-decimals") || 0) * 1;
    var duration = 1600;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(step);
  }
  if (counters.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { runCounter(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- accordion ---------- */
  $$(".acc-item").forEach(function (item) {
    var btn = $(".acc-header", item);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = item.classList.contains("is-open");
      var group = item.closest(".accordion");
      if (group) {
        $$(".acc-item", group).forEach(function (other) {
          other.classList.remove("is-open");
          var h = $(".acc-header", other);
          if (h) h.setAttribute("aria-expanded", "false");
        });
      }
      if (!open) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
  var firstAcc = $(".acc-item");
  if (firstAcc) {
    firstAcc.classList.add("is-open");
    var fh = $(".acc-header", firstAcc);
    if (fh) fh.setAttribute("aria-expanded", "true");
  }

  /* ---------- tabs ---------- */
  $$("[data-tabs]").forEach(function (group) {
    var buttons = $$("[data-tab]", group);
    var panels = $$("[data-panel]", group);
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-tab");
        buttons.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        panels.forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-panel") === id); });
      });
    });
  });

  /* ---------- testimonial slider ---------- */
  var testiTrack = $(".testi-track");
  if (testiTrack) {
    var slides = $$(".testi-slide", testiTrack);
    var tIndex = 0;
    var tTimer = null;
    var tDotsWrap = $(".testi-dots");
    if (tDotsWrap) {
      slides.forEach(function (s, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Testimonial " + (i + 1));
        if (i === 0) b.classList.add("is-active");
        b.addEventListener("click", function () { tGo(i); tRestart(); });
        tDotsWrap.appendChild(b);
      });
    }
    var tDots = tDotsWrap ? $$("button", tDotsWrap) : [];
    function tGo(i) {
      tIndex = (i + slides.length) % slides.length;
      testiTrack.style.transform = "translateX(-" + tIndex * 100 + "%)";
      tDots.forEach(function (d, n) { d.classList.toggle("is-active", n === tIndex); });
    }
    function tRestart() {
      if (tTimer) clearInterval(tTimer);
      tTimer = setInterval(function () { tGo(tIndex + 1); }, 7000);
    }
    var tPrev = $(".testi-prev");
    var tNext = $(".testi-next");
    if (tPrev) tPrev.addEventListener("click", function () { tGo(tIndex - 1); tRestart(); });
    if (tNext) tNext.addEventListener("click", function () { tGo(tIndex + 1); tRestart(); });
    tRestart();
  }

  /* ---------- gallery filter ---------- */
  var filterWrap = $(".gallery-filter");
  var galleryItems = $$(".gallery-item");
  if (filterWrap && galleryItems.length) {
    $$("button", filterWrap).forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("button", filterWrap).forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        var cat = btn.getAttribute("data-filter");
        galleryItems.forEach(function (item) {
          var match = cat === "all" || item.getAttribute("data-cat") === cat;
          item.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  /* ---------- gallery lightbox ---------- */
  var lightbox = $(".lightbox");
  if (lightbox && galleryItems.length) {
    var lbImg = $("img", lightbox);
    var lbCaption = $(".lightbox-caption", lightbox);
    var visible = [];
    var lbIndex = 0;

    function openLightbox(item) {
      visible = galleryItems.filter(function (i) { return !i.classList.contains("is-hidden"); });
      lbIndex = visible.indexOf(item);
      render();
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }
    function render() {
      var item = visible[lbIndex];
      if (!item) return;
      var img = $("img", item);
      var title = item.getAttribute("data-title") || (img ? img.alt : "");
      lbImg.src = img.getAttribute("data-large") || img.src;
      lbImg.alt = img.alt;
      if (lbCaption) lbCaption.textContent = title + "  •  " + (lbIndex + 1) + " / " + visible.length;
    }
    function closeLightbox() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
    }
    galleryItems.forEach(function (item) {
      item.addEventListener("click", function () { openLightbox(item); });
    });
    var lbClose = $(".lightbox-close", lightbox);
    var lbPrev = $(".lightbox-prev", lightbox);
    var lbNext = $(".lightbox-next", lightbox);
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { lbIndex = (lbIndex - 1 + visible.length) % visible.length; render(); });
    if (lbNext) lbNext.addEventListener("click", function () { lbIndex = (lbIndex + 1) % visible.length; render(); });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") { lbIndex = (lbIndex - 1 + visible.length) % visible.length; render(); }
      if (e.key === "ArrowRight") { lbIndex = (lbIndex + 1) % visible.length; render(); }
    });
  }

  /* ---------- plan preselect (pricing -> contact form) ---------- */
  $$("[data-plan]").forEach(function (link) {
    link.addEventListener("click", function () {
      var plan = link.getAttribute("data-plan");
      try { sessionStorage.setItem("shakti-plan", plan); } catch (err) {}
      var select = $("#planSelect");
      if (select) select.value = plan;
    });
  });
  (function applyStoredPlan() {
    var select = $("#planSelect");
    if (!select) return;
    try {
      var stored = sessionStorage.getItem("shakti-plan");
      if (stored) { select.value = stored; sessionStorage.removeItem("shakti-plan"); }
    } catch (err) {}
  })();

  /* ---------- form validation ---------- */
  function setError(group, message) {
    group.classList.add("has-error");
    var err = $(".field-error", group);
    if (err && message) err.textContent = message;
  }
  function clearError(group) { group.classList.remove("has-error"); }

  var emailRe = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
  var phoneRe = /^[0-9+\-\s()]{10,16}$/;

  var enquiryForm = $("#enquiryForm");
  if (enquiryForm) {
    var successBox = $(".form-success", enquiryForm.parentNode) || $(".form-success");
    $$(".form-control", enquiryForm).forEach(function (input) {
      input.addEventListener("input", function () { clearError(input.closest(".form-group")); });
    });
    enquiryForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      var fields = $$(".form-control", enquiryForm);

      fields.forEach(function (field) {
        var group = field.closest(".form-group");
        var value = field.value.trim();
        clearError(group);
        if (field.hasAttribute("required") && !value) {
          setError(group, "This field is required.");
          valid = false;
        } else if (field.type === "email" && value && !emailRe.test(value)) {
          setError(group, "Enter a valid email address.");
          valid = false;
        } else if (field.type === "tel" && value && !phoneRe.test(value)) {
          setError(group, "Enter a valid phone number.");
          valid = false;
        }
      });

      if (!valid) {
        var firstErr = $(".form-group.has-error", enquiryForm);
        if (firstErr) firstErr.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      var nameField = $("#fullName", enquiryForm);
      var name = nameField ? nameField.value.trim().split(" ")[0] : "";
      if (successBox) {
        successBox.innerHTML = '<i class="fas fa-circle-check"></i><span>Thank you' +
          (name ? ", " + name : "") +
          ". Your enquiry is received. Our membership team will call you within one working day.</span>";
        successBox.classList.add("is-visible");
      }
      enquiryForm.reset();
      if (successBox) successBox.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  /* ---------- newsletter ---------- */
  var newsForm = $(".newsletter");
  if (newsForm) {
    newsForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("input", newsForm);
      var msg = $(".newsletter-msg", newsForm.parentNode);
      if (input && emailRe.test(input.value.trim())) {
        if (msg) {
          msg.textContent = "You are subscribed. Watch your inbox for the next class update.";
          msg.classList.add("is-visible");
        }
        newsForm.reset();
      } else if (msg) {
        msg.textContent = "Please enter a valid email address.";
        msg.style.color = "#ff8a8a";
        msg.classList.add("is-visible");
      }
    });
  }

  /* ---------- anchor offset for sticky header ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      var target = document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      var offset = header ? header.offsetHeight + 10 : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: "smooth" });
    });
  });

  /* ---------- current year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
