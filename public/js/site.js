(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.querySelector(".site-nav");
  var toggle = document.querySelector(".site-nav__toggle");
  var panel = document.getElementById("site-nav-panel");
  var backdrop = document.querySelector(".site-nav__backdrop");
  var lastFocus = null;

  function focusables() {
    if (!panel) return [];
    return Array.prototype.slice.call(panel.querySelectorAll("a[href], button:not([disabled])"));
  }

  function setOpen(open) {
    if (!toggle || !panel || !nav) return;
    panel.classList.toggle("is-open", open);
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    var label = open ? toggle.getAttribute("data-label-close") : toggle.getAttribute("data-label-open");
    if (label) toggle.setAttribute("aria-label", label);
    if (backdrop) {
      if (open) backdrop.removeAttribute("hidden");
      else backdrop.setAttribute("hidden", "");
    }
    if (open) {
      lastFocus = document.activeElement;
      var first = focusables()[0];
      if (first) first.focus();
    } else if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  if (toggle && panel && nav) {
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    if (backdrop) {
      backdrop.addEventListener("click", function () {
        setOpen(false);
        toggle.focus();
      });
    }
    document.addEventListener("keydown", function (event) {
      var open = toggle.getAttribute("aria-expanded") === "true";
      if (!open) return;
      if (event.key === "Escape") {
        setOpen(false);
        toggle.focus();
        return;
      }
      if (event.key !== "Tab") return;
      var items = [toggle].concat(focusables());
      if (!items.length) return;
      var index = items.indexOf(document.activeElement);
      if (index === -1) {
        event.preventDefault();
        (event.shiftKey ? items[items.length - 1] : items[0]).focus();
      } else if (event.shiftKey && index <= 0) {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (!event.shiftKey && index === items.length - 1) {
        event.preventDefault();
        items[0].focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 1121px)").matches && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
      }
    });
  }

  var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  function scramble(el) {
    if (el.getAttribute("data-scrambled") === "true") return;
    var finalText = el.getAttribute("data-final") || el.textContent || "";
    el.setAttribute("data-final", finalText);
    el.setAttribute("data-scrambled", "true");
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", finalText);
    var step = 0;
    var timer = window.setInterval(function () {
      step += 2;
      el.textContent = finalText.split("").map(function (ch, index) {
        if (ch === " " || index < step) return finalText.charAt(index);
        return glyphs.charAt(Math.floor(Math.random() * glyphs.length));
      }).join("");
      if (step >= finalText.length) {
        el.textContent = finalText;
        window.clearInterval(timer);
      }
    }, 16);
  }

  function reveal(el) {
    el.classList.add("is-in");
  }

  function whenSeen(nodes, run) {
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(run);
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.28, rootMargin: "0px 0px -8% 0px" });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  var reveals = Array.prototype.slice.call(document.querySelectorAll(".js-reveal"));
  if (reduce) {
    reveals.forEach(reveal);
  } else {
    whenSeen(reveals, reveal);
    whenSeen(Array.prototype.slice.call(document.querySelectorAll("[data-scramble]")), scramble);
  }

  var fieldGlyphs = "01:=.+*#/\\|<>";

  function fitCanvas(canvas) {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = Math.max(1, Math.floor(rect.width));
    var height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    var ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, width: width, height: height };
  }

  function drawTelemetry(canvas, time, dense) {
    var fitted = fitCanvas(canvas);
    if (!fitted) return;
    var ctx = fitted.ctx;
    var width = fitted.width;
    var height = fitted.height;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#181a1f";
    ctx.fillRect(0, 0, width, height);

    var rowH = dense ? 7 : 8;
    var colW = dense ? 7 : 8;
    var drift = reduce ? 0 : (time * 0.012) % colW;
    var pulse = reduce ? 0 : Math.max(0, Math.sin(time * 0.0011) - 0.72) * 8;
    ctx.font = (dense ? "7px" : "8px") + " IBM Plex Mono, ui-monospace, monospace";
    ctx.textBaseline = "top";

    for (var y = 0; y < height; y += rowH) {
      var scan = 0.18 + ((y / rowH) % 2) * 0.08;
      for (var x = -colW; x < width + colW; x += colW) {
        var seed = Math.abs(Math.sin((x + 13) * 0.17 + (y + 7) * 0.11 + time * 0.00035));
        var ch = fieldGlyphs.charAt(Math.floor(seed * fieldGlyphs.length));
        var px = x + drift;
        ctx.fillStyle = "rgba(197, 204, 214," + (0.16 + seed * 0.28) + ")";
        ctx.fillText(ch, px, y);
        if (pulse > 0.4 && seed > 0.82) {
          ctx.fillStyle = "rgba(255, 72, 96," + (0.18 + pulse * 0.04) + ")";
          ctx.fillText(ch, px - 1.2, y);
          ctx.fillStyle = "rgba(72, 196, 255," + (0.18 + pulse * 0.04) + ")";
          ctx.fillText(ch, px + 1.2, y);
        }
      }
      ctx.fillStyle = "rgba(255,255,255," + (scan * 0.08) + ")";
      ctx.fillRect(0, y + rowH - 1, width, 1);
    }
  }

  var hero = document.querySelector(".js-glitch-hero");
  var seams = Array.prototype.slice.call(document.querySelectorAll(".js-glitch-seam"));
  var last = 0;

  function paint(now) {
    if (!reduce && now - last < 42) {
      window.requestAnimationFrame(paint);
      return;
    }
    last = now;
    if (hero) drawTelemetry(hero, now, true);
    seams.forEach(function (canvas) { drawTelemetry(canvas, now, false); });
    if (!reduce) window.requestAnimationFrame(paint);
  }

  if (hero || seams.length) {
    paint(0);
    window.addEventListener("resize", function () { paint(performance.now()); }, { passive: true });
  }

  if (reduce) return;

  var drifts = Array.prototype.slice.call(document.querySelectorAll(".js-drift"));
  if (!drifts.length) return;
  var ticking = false;

  function drift() {
    var view = window.innerHeight || 1;
    drifts.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var progress = (view - rect.top) / (view + rect.height);
      var clamped = Math.max(0, Math.min(1, progress));
      var shift = (0.5 - clamped) * 14;
      el.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
    });
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(drift);
  }, { passive: true });
  drift();
})();
