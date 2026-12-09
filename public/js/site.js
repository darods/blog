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

  if (reduce) return;

  if (window.matchMedia("(min-width: 960px)").matches) {
    var heroes = document.querySelectorAll(".js-parallax");
    if (heroes.length) {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          var y = window.scrollY || window.pageYOffset || 0;
          var shift = Math.round(Math.min(y, 800) * 0.12);
          heroes.forEach(function (el) {
            el.style.backgroundPosition = "center calc(30% + " + shift + "px)";
          });
          ticking = false;
        });
      }, { passive: true });
    }
  }

  var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>";

  function scramble(el) {
    var finalText = el.getAttribute("data-final") || el.textContent || "";
    el.setAttribute("data-final", finalText);
    var step = 0;
    var timer = window.setInterval(function () {
      step += 1;
      el.textContent = finalText.split("").map(function (ch, index) {
        if (ch === " " || index < step) return finalText.charAt(index);
        return glyphs.charAt(Math.floor(Math.random() * glyphs.length));
      }).join("");
      if (step >= finalText.length) {
        el.textContent = finalText;
        window.clearInterval(timer);
      }
    }, 28);
  }

  function countUp(el) {
    var target = Number(el.getAttribute("data-count"));
    if (!isFinite(target)) return;
    var start = performance.now();
    var duration = 720;
    function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) window.requestAnimationFrame(frame);
      else el.textContent = String(target);
    }
    window.requestAnimationFrame(frame);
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
    }, { threshold: 0.35 });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  whenSeen(Array.prototype.slice.call(document.querySelectorAll("[data-scramble]")), scramble);
  whenSeen(Array.prototype.slice.call(document.querySelectorAll("[data-count]")), countUp);
})();
