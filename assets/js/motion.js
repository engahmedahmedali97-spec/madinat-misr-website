/* Small motion layer: reveal on scroll, counters, logo marquee.
   Content is visible without this file. Nothing here runs for visitors who
   asked for reduced motion, or on a browser without IntersectionObserver. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window) || !window.requestAnimationFrame) return;
  /* prerender runs with ?motion=off so the saved HTML stays static */
  if (/[?&]motion=off/.test(location.search)) return;

  var html = document.documentElement;
  html.classList.add("js-motion");

  var observer = null;

  function observe(el, onIn) {
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var fn = e.target.__onIn;
          if (fn) fn(e.target);
          observer.unobserve(e.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    }
    el.__onIn = onIn;
    observer.observe(el);
  }

  /* counters: animate the digits, land exactly on the text the server sent */
  function countUp(el) {
    var finalText = el.getAttribute("data-final") || el.textContent.trim();
    el.setAttribute("data-final", finalText);
    var m = finalText.match(/^([^\d]*)(\d+(?:[.,]\d+)?)(.*)$/);
    if (!m) return;
    var prefix = m[1], num = m[2], suffix = m[3];
    var target = parseFloat(num.replace(",", "."));
    var decimals = (num.split(/[.,]/)[1] || "").length;
    var start = null, dur = 1150;
    function frame(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = finalText;
    }
    requestAnimationFrame(frame);
  }

  /* logo strip: wrap the row in a track, and duplicate it only while the
     marquee is really scrolling, so no visitor ever sees a repeated logo */
  function buildMarquee() {
    var strip = document.querySelector(".logo-strip");
    if (!strip || strip.getAttribute("data-marquee") === "1") return;
    var items = Array.prototype.slice.call(strip.children);
    if (items.length < 4) return;
    var track = document.createElement("div");
    track.className = "track";
    items.forEach(function (n) { track.appendChild(n); });
    strip.innerHTML = "";
    strip.appendChild(track);
    strip.setAttribute("data-marquee", "1");

    var originals = Array.prototype.slice.call(track.children);
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function sync() {
      var clones = Array.prototype.slice.call(track.querySelectorAll("[data-clone]"));
      if (reduced.matches) {
        clones.forEach(function (c) { c.parentNode.removeChild(c); });
      } else if (!clones.length) {
        originals.forEach(function (n) {
          var c = n.cloneNode(true);
          c.setAttribute("data-clone", "1");
          c.setAttribute("aria-hidden", "true");
          c.setAttribute("tabindex", "-1");
          track.appendChild(c);
        });
      }
    }
    sync();
    if (reduced.addEventListener) reduced.addEventListener("change", sync);
    else if (reduced.addListener) reduced.addListener(sync);
  }

  /* home hero: crossfade the photo sequence as the page scrolls.
     Native scroll only; nothing is captured or locked. */
  function heroSequence() {
    var seq = document.querySelector(".hero-seq");
    if (!seq) return;
    var imgs = seq.querySelectorAll(".hero-media img");
    if (imgs.length < 2) return;

    var restLoaded = false;
    function loadRest() {
      if (restLoaded) return;
      restLoaded = true;
      Array.prototype.forEach.call(imgs, function (img) {
        var srcset = img.getAttribute("data-srcset");
        if (srcset) {
          img.setAttribute("srcset", srcset);
          img.setAttribute("src", srcset.split(",")[0].trim().split(" ")[0]);
          img.removeAttribute("data-srcset");
        }
      });
    }

    var ticking = false;
    function paint() {
      var total = seq.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      var p = Math.min(1, Math.max(0, -seq.getBoundingClientRect().top / total));
      var pos = p * (imgs.length - 1);
      /* stack, do not blend: each photo fades in over the fully visible one
         before it, so the middle of a transition never goes dim */
      for (var i = 0; i < imgs.length; i++) {
        var o = i === 0 ? 1 : Math.min(1, Math.max(0, pos - (i - 1)));
        imgs[i].style.opacity = o.toFixed(3);
        imgs[i].style.transform = "scale(" + (1.06 + 0.05 * p).toFixed(3) + ")";
      }
    }
    function onScroll() {
      loadRest();
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { paint(); ticking = false; });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    setTimeout(loadRest, 350);
    paint();
  }

  /* home page: one scroll driver for the whole page.
     The photo sequence used to end at the hero. Now the same scroll also
     drives a frieze progress bar, the hieroglyph columns and the project
     photos, all the way down. Transforms and background positions only;
     text never moves. */
  function homeScroll() {
    if (document.body.getAttribute("data-page") !== "home") return;

    var bar = document.createElement("div");
    bar.className = "scroll-frieze";
    bar.setAttribute("aria-hidden", "true");
    var fill = document.createElement("i");
    bar.appendChild(fill);
    document.body.appendChild(bar);

    var sections = document.querySelectorAll("main .section, main .cta-band");
    var photos = document.querySelectorAll("main .client-card .thumb.img img, main .pcard .pc-photo img");
    var wide = window.matchMedia("(min-width: 900px)");
    var ticking = false;

    function paint() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.scrollY || doc.scrollTop || 0;
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      fill.style.transform = "scaleX(" + p.toFixed(4) + ")";

      for (var i = 0; i < sections.length; i++) {
        var sec = sections[i], r = sec.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) continue;
        /* -1 when the section is below the fold, +1 when above it */
        var rel = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        sec.style.setProperty("--ph-y", Math.round(rel * -70) + "px");
      }

      if (!wide.matches) return;
      for (var j = 0; j < photos.length; j++) {
        var pr = photos[j].getBoundingClientRect();
        if (pr.bottom < -120 || pr.top > window.innerHeight + 120) continue;
        var c = (pr.top + pr.height / 2 - window.innerHeight / 2) / window.innerHeight;
        photos[j].style.transform = "translate3d(0," + (c * -16).toFixed(1) + "px,0) scale(1.12)";
      }
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { paint(); ticking = false; });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    paint();
  }

  function setup() {
    buildMarquee();
    heroSequence();
    homeScroll();

    var sections = document.querySelectorAll("main section:not(.hero), .cta-band");
    Array.prototype.forEach.call(sections, function (sec, i) {
      sec.setAttribute("data-reveal", "");
      observe(sec, function (el) { el.classList.add("is-in"); });
    });

    var groups = document.querySelectorAll("main .grid, main .stats, main .steps, main .kpi-row");
    Array.prototype.forEach.call(groups, function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.setAttribute("data-reveal", "");
        child.style.transitionDelay = Math.min(i * 70, 280) + "ms";
        observe(child, function (el) { el.classList.add("is-in"); });
      });
    });

    var stats = document.querySelectorAll(".stat b, .kpi b, .pc-scale b");
    Array.prototype.forEach.call(stats, function (el) {
      observe(el, countUp);
    });

    /* failsafe: nothing stays hidden, whatever happens to the observer */
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll("[data-reveal]:not(.is-in)"), function (el) {
        el.classList.add("is-in");
      });
    }, 2200);
  }

  window.__motionRefresh = function () {
    observer = null;
    setup();
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
