(function () {
  "use strict";

  var root = document.documentElement;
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

  if (!reduce && window.matchMedia("(min-width: 960px)").matches) {
    var heroes = document.querySelectorAll(".js-parallax");
    if (heroes.length) {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          var y = window.scrollY || window.pageYOffset || 0;
          var shift = Math.round(Math.min(y, 800) * 0.16);
          heroes.forEach(function (el) {
            el.style.backgroundPosition = "center calc(30% + " + shift + "px)";
          });
          ticking = false;
        });
      }, { passive: true });
    }
  }

  var targets = Array.prototype.slice.call(document.querySelectorAll(".js-reveal"));

  function show(el) {
    el.classList.add("is-visible");
  }

  if (!targets.length || reduce || !("IntersectionObserver" in window)) {
    targets.forEach(show);
    return;
  }

  root.classList.add("motion");

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting || entry.intersectionRatio > 0) {
        show(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: "40px 0px 12% 0px" });

  targets.forEach(function (el) {
    observer.observe(el);
  });

  function revealInView() {
    var vh = window.innerHeight || root.clientHeight || 800;
    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      if (rect.bottom > 0 && rect.top < vh) show(el);
    });
  }

  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(revealInView);
  });
  window.addEventListener("load", revealInView);
  window.setTimeout(revealInView, 500);
})();
