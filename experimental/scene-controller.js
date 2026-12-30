(() => {
  "use strict";
  const root = document.documentElement;
  const body = document.body;
  const runway = document.getElementById("main");
  const viewport = runway && runway.querySelector(".spatial-viewport");
  const slides = runway ? Array.from(runway.querySelectorAll(".chapter[data-scene]")) : [];
  const sceneIds = slides.map((slide) => slide.id);
  let activeIndex = -1;
  let fallbackFrame = 0;
  let timeline = null;

  if (!runway || !viewport || slides.length !== 8) {
    body.dataset.spatialMode = "static";
    window.bioSpatialMode = "static";
    window.bioSpatialReady = true;
    return;
  }

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function setSceneAccess(index, enhanced) {
    const changed = activeIndex !== index;
    activeIndex = index;
    window.bioSpatialSceneIndex = index;
    root.dataset.activeScene = String(index);
    const activeHref = "#" + sceneIds[index];
    document.querySelectorAll(".chapter-nav a,.chapter-rail a").forEach((link) => {
      const current = link.getAttribute("href") === activeHref;
      link.classList.toggle("is-active", current);
      if (current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    if (changed && enhanced && window.matchMedia("(max-width: 700px)").matches) {
      slides[index].scrollTop = 0;
    }
    slides.forEach((slide, i) => {
      const active = enhanced ? i === index : true;
      slide.inert = !active;
      slide.setAttribute("aria-hidden", String(!active));
      slide.classList.toggle("is-active", enhanced && i === index);
      slide.style.pointerEvents = enhanced && i !== index ? "none" : "auto";
    });
    document.dispatchEvent(new CustomEvent("bio:scene", {
      detail: {index, id: sceneIds[index], enhanced}
    }));
  }

  function publishProgress(value, enhanced) {
    const progress = clamp(Number(value) || 0, 0, 1);
    window.bioSpatialProgress = progress;
    root.dataset.spatialProgress = progress.toFixed(4);
    root.style.setProperty("--spatial-progress", progress.toFixed(4));
    const nearest = Math.min(slides.length - 1, Math.floor(progress * (slides.length - 1) + 0.5));
    if (nearest !== activeIndex) setSceneAccess(nearest, enhanced);
    document.dispatchEvent(new CustomEvent("bio:progress", {
      detail: {progress, cameraZ: progress * 6400, enhanced}
    }));
  }

  function setDepthLayers(slide) {
    const depthGroups = [
      {
        selector: ".chapter-heading,.origin-meta,.origin-art-caption,.origin-side-note,.origin-bottom,.principle-strip,.biology-foot,.engineering-foot,.engineering-contract,.authority-line,.integration-footer,.research-bottom,.final-equation",
        depth: 72
      },
      {
        selector: ".origin-content,.philosophy-stage,.biology-copy,.engineering-head,.intelligence-copy,.integration-title,.research-copy,.contact-composition",
        depth: 112
      },
      {
        selector: ".origin-artwork,.philosophy-visual,.root-art,.blueprint,.neural-art,.integration-river,.research-art,.contact-emblem,.cosmic-context",
        depth: -96
      }
    ];
    depthGroups.forEach((group) => {
      slide.querySelectorAll(group.selector).forEach((element) => {
        element.style.setProperty("--spatial-layer-z", group.depth + "px");
        element.dataset.spatialDepth = String(group.depth);
      });
    });
  }

  function fitScene(slide) {
    slide.style.setProperty("--spatial-fit", "1");
    if (window.matchMedia("(max-width: 700px)").matches) {
      slide.style.setProperty("--spatial-fit", "1");
      return;
    }
    const contentHeight = Math.max(slide.scrollHeight, Math.ceil(slide.getBoundingClientRect().height));
    const availableHeight = Math.max(320, window.innerHeight - 28);
    const fit = Math.min(1, availableHeight / Math.max(1, contentHeight));
    slide.style.setProperty("--spatial-fit", clamp(fit, 0.72, 1).toFixed(3));
  }

  function dispatchStaticProgress() {
    fallbackFrame = 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    publishProgress(window.scrollY / maxScroll, false);
  }

  function requestStaticProgress() {
    if (!fallbackFrame) fallbackFrame = requestAnimationFrame(dispatchStaticProgress);
  }

  function startStaticFallback(reason) {
    body.classList.remove("spatial-enhanced");
    body.dataset.spatialMode = "static";
    window.bioSpatialMode = "static";
    window.bioSpatialReady = true;
    if (reason) root.dataset.spatialFallbackReason = reason;
    slides.forEach((slide) => {
      slide.inert = false;
      slide.setAttribute("aria-hidden", "false");
      slide.classList.remove("is-active");
      slide.style.removeProperty("pointer-events");
      slide.style.removeProperty("opacity");
      slide.style.removeProperty("visibility");
      slide.style.removeProperty("transform");
      slide.style.removeProperty("--spatial-fit");
    });
    activeIndex = -1;
    publishProgress(0, false);
    window.addEventListener("scroll", requestStaticProgress, {passive: true});
    window.addEventListener("resize", requestStaticProgress, {passive: true});
    requestStaticProgress();
    return () => {
      window.removeEventListener("scroll", requestStaticProgress);
      window.removeEventListener("resize", requestStaticProgress);
      if (fallbackFrame) cancelAnimationFrame(fallbackFrame);
      fallbackFrame = 0;
    };
  }

  function startSpatialMode() {
    body.classList.add("spatial-enhanced");
    body.dataset.spatialMode = "3d-scroll";
    window.bioSpatialMode = "3d-scroll";

    function updateMetrics() {
      const perspective = clamp(window.innerWidth * 0.98, 760, 1450);
      viewport.style.setProperty("--spatial-perspective", perspective + "px");
      slides.forEach(fitScene);
    }

    updateMetrics();
    slides.forEach(setDepthLayers);

    const depth = () => clamp(window.innerWidth * 1.25, 1050, 1800);
    if (!window.gsap || !window.ScrollTrigger) {
      return startStaticFallback("GSAP or ScrollTrigger unavailable");
    }
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.set(slides, {
      z: () => -depth(),
      autoAlpha: 0,
      transformOrigin: "50% 50%",
      force3D: true
    });
    window.gsap.set(slides[0], {z: 0, autoAlpha: 1});

    timeline = window.gsap.timeline({
      defaults: {ease: "none"},
      scrollTrigger: {
        id: "bio-spatial-scroll",
        trigger: runway,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => publishProgress(self.progress, true),
        onRefresh: (self) => publishProgress(self.progress, true)
      }
    });

    for (let index = 0; index < slides.length - 1; index += 1) {
      timeline.addLabel("scene-" + index, index);
      timeline.to(slides[index], {
        z: () => -depth(),
        autoAlpha: 0,
        duration: 1
      }, index);
      timeline.fromTo(slides[index + 1], {
        z: () => -depth(),
        autoAlpha: 0
      }, {
        z: 0,
        autoAlpha: 1,
        duration: 1
      }, index);
    }
    timeline.addLabel("scene-7", slides.length - 1);

    function navigateToScene(event) {
      const link = event.target.closest('a[href^="#"]');
      if (!link || !timeline || !timeline.scrollTrigger) return;
      const targetId = link.getAttribute("href").slice(1);
      const index = sceneIds.indexOf(targetId);
      if (index < 0) return;
      event.preventDefault();
      const trigger = timeline.scrollTrigger;
      const progress = index / (slides.length - 1);
      const targetY = trigger.start + (trigger.end - trigger.start) * progress;
      window.scrollTo({top: targetY, behavior: "smooth"});
    }

    document.addEventListener("click", navigateToScene);
    function refresh() {
      updateMetrics();
      window.ScrollTrigger.refresh();
    }
    window.addEventListener("resize", refresh, {passive: true});
    window.addEventListener("load", refresh, {once: true});
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refresh).catch(() => undefined);
    }
    Promise.all(Array.from(runway.querySelectorAll("img")).map((image) =>
      image.decode ? image.decode().catch(() => undefined) : Promise.resolve()
    )).then(refresh).catch(() => undefined);

    publishProgress(0, true);
    window.bioSpatialReady = true;

    return () => {
      document.removeEventListener("click", navigateToScene);
      window.removeEventListener("resize", refresh);
      if (timeline && timeline.scrollTrigger) timeline.scrollTrigger.kill();
      if (timeline) timeline.kill();
      timeline = null;
      slides.forEach((slide) => {
        window.gsap.set(slide, {clearProps: "transform,opacity,visibility"});
        slide.style.removeProperty("--spatial-fit");
        slide.style.removeProperty("--spatial-layer-z");
        slide.removeAttribute("data-spatial-depth");
      });
      body.classList.remove("spatial-enhanced");
      slides.forEach((slide) => {
        slide.inert = false;
        slide.setAttribute("aria-hidden", "false");
        slide.classList.remove("is-active");
      });
      activeIndex = -1;
    };
  }

  if (!window.gsap || !window.ScrollTrigger) {
    startStaticFallback("GSAP or ScrollTrigger failed to load");
    return;
  }

  try {
    const media = window.gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", startSpatialMode);
    media.add("(prefers-reduced-motion: reduce)", () => startStaticFallback("reduced motion preference"));
    window.addEventListener("pagehide", () => media.revert(), {once: true});
  } catch (error) {
    console.error("BIO-DIGITAL spatial controller initialization failed:", error);
    startStaticFallback("controller initialization error");
  }
})();