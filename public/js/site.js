(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var toggle = document.querySelector(".site-nav__toggle");
  var panel = document.getElementById("site-nav-panel");

  function setOpen(open) {
    if (!toggle || !panel) return;
    panel.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    var label = open ? toggle.getAttribute("data-label-close") : toggle.getAttribute("data-label-open");
    if (label) toggle.setAttribute("aria-label", label);
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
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
      var shift = (0.5 - clamped) * 18;
      var fade = 0.72 + clamped * 0.28;
      el.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0)";
      el.style.opacity = fade.toFixed(3);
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
