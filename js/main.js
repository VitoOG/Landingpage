(() => {
  "use strict";

  const toggle = document.querySelector(".nav-toggle");
  const navigation = document.querySelector("#primary-navigation");
  const year = document.querySelector("#current-year");
  const desktopBreakpoint = 1180;

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  if (!toggle || !navigation) return;

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  const closeNavigation = ({ restoreFocus = false } = {}) => {
    toggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
    if (restoreFocus) toggle.focus();
  };

  const openNavigation = () => {
    toggle.setAttribute("aria-expanded", "true");
    navigation.classList.add("is-open");
  };

  toggle.addEventListener("click", () => {
    if (isOpen()) closeNavigation();
    else openNavigation();
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closeNavigation();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      closeNavigation({ restoreFocus: true });
    }
  });

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Node)) return;
    if (!navigation.contains(event.target) && !toggle.contains(event.target)) {
      closeNavigation();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > desktopBreakpoint && isOpen()) {
      closeNavigation();
    }
  }, { passive: true });
})();