(() => {
  "use strict";

  const arc = document.querySelector(".ru-knowledge-arc"); // Shared multilingual knowledge map.
  if (!arc || !("IntersectionObserver" in window)) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches) return;

  const targets = [
    arc.querySelector(".ru-knowledge-arc__intro"),
    ...arc.querySelectorAll(".ru-knowledge-stage"),
    arc.querySelector(".ru-knowledge-arc__principle"),
    arc.querySelector(".ru-knowledge-arc__caption"),
  ].filter(Boolean);

  if (!targets.length) return;

  arc.classList.add("is-reveal-ready");

  const observer = new IntersectionObserver((entries, currentObserver) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-revealed");
      currentObserver.unobserve(entry.target);
    }
  }, {
    root: null,
    rootMargin: "0px 0px -7% 0px",
    threshold: 0.12,
  });

  targets.forEach((target) => observer.observe(target));
})();
