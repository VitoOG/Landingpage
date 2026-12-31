(() => {
  "use strict";

  const root = document.getElementById("world-typography");
  if (!root) return;

  const stages = Array.from(root.querySelectorAll(".world-stage"));
  const total = stages.length;
  if (total !== 16) {
    console.error("BIO-DIGITAL editorial scene requires 16 stages; found", total);
    return;
  }

  const DISTANCE = 1360;
  const SPACING = DISTANCE / (total - 1);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let latestCamera = null;
  let activeIndex = -1;
  let snapshot = null;

  function activate(index) {
    if (index === activeIndex) return;
    activeIndex = index;

    stages.forEach((stage, stageIndex) => {
      const active = stageIndex === activeIndex;
      stage.classList.toggle("is-active", active);
      if (stage.getAttribute("aria-hidden") !== String(!active)) {
        stage.setAttribute("aria-hidden", String(!active));
      }
      if (stage.inert === active) stage.inert = !active;
    });
  }

  function project(camera) {
    latestCamera = camera;
    const stationProgress = clamp(camera.progress, 0, 1) * (total - 1);
    const nextIndex = clamp(Math.round(stationProgress), 0, total - 1);
    activate(nextIndex);

    const states = stages.map((stage, index) => ({
      index,
      phase: stationProgress - index,
      visible: index === activeIndex,
      visibleFragments: index === activeIndex
        ? stage.querySelectorAll(".spatial-title, .spatial-statement, .spatial-opening, .spatial-copy, .spatial-term").length
        : 0
    }));

    snapshot = {
      stationCount: total,
      activeIndex,
      activeKey: stages[activeIndex]?.dataset.stage || null,
      stationProgress,
      visibleStationCount: 1,
      visibleContentCount: states[activeIndex]?.visibleFragments || 0,
      spacing: SPACING,
      cameraZ: camera.position[2],
      states,
      stageMode: "single-active-editorial-frame",
      transitionModel: reduce.matches ? "instant-reduced-motion" : "one-stage-entry-no-crossfade",
      reverseTravel: true
    };
    window.bioSpatialSnapshot = () => snapshot;
  }

  window.addEventListener("bio:camera", event => project(event.detail), {passive:true});
  window.addEventListener("resize", () => {
    if (latestCamera) project(latestCamera);
  }, {passive:true});

  document.querySelectorAll('nav[aria-label="Journey chapters"] a[data-progress]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const target = clamp(Number(link.dataset.progress) || 0, 0, 1);
      window.scrollTo({top: max * target, behavior: reduce.matches ? "auto" : "smooth"});
    });
  });

  window.bioSpatialReady = true;
})();
