(() => {
  "use strict";

  const root = document.getElementById("world-typography");
  if (!root) return;

  const stages = Array.from(root.querySelectorAll(".world-stage"));
  const total = stages.length;
  if (total !== 16) {
    console.error("BIO-DIGITAL spatial composition requires 16 stages; found", total);
    return;
  }

  const DISTANCE = 1360;
  const SPACING = DISTANCE / (total - 1);
  const TRANSITION_CLEARANCE = 1.08;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const smoothstep = (edge0, edge1, value) => {
    const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let latestCamera = null;
  let activeIndex = -1;
  let snapshot = null;

  function phaseName(phase) {
    if (phase < -0.48) return "ENTER";
    if (phase < -0.12) return "FORM";
    if (phase <= 0.14) return "HOLD";
    if (phase < 0.58) return "TRANSFORM";
    return "EXIT";
  }

  function setCurrent(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    stages.forEach((stage, stageIndex) => {
      const current = stageIndex === activeIndex;
      stage.classList.toggle("is-active", current);
      stage.setAttribute("aria-hidden", String(!current));
      stage.inert = !current;
    });
  }

  function fragmentOpacity(phase, order) {
    const stagger = Math.min(Math.max(order, 0), 12) * 0.018;
    const enter = smoothstep(-0.84 + stagger, -0.40 + stagger, phase);
    const exit = 1 - smoothstep(0.36 + stagger * 0.35, 0.84 + stagger * 0.35, phase);
    return clamp(enter * exit, 0, 1);
  }

  function updateFragment(node, phase, reduced, current, stageOpacity) {
    if (reduced) {
      node.style.opacity = current ? "1" : "0";
      node.style.transform = "none";
      node.style.filter = "none";
      return 1;
    }
    const order = Number(node.dataset.motionOrder) || 0;
    const opacity = fragmentOpacity(phase, order) * stageOpacity;
    const direction = phase < 0 ? 1 : -1;
    const distance = 10 + Math.min(order, 12) * 1.25;
    const x = direction * (1 - opacity) * distance;
    const y = (phase < 0 ? 1 : -1) * (1 - opacity) * (10 + (order % 3) * 3);
    const z = -(1 - opacity) * 66;
    const scale = 0.965 + opacity * 0.035;
    const blur = (1 - opacity) * 2.4;
    node.style.opacity = opacity.toFixed(4);
    node.style.transform = "translate3d(" + x.toFixed(2) + "px, " + y.toFixed(2) + "px, " + z.toFixed(2) + "px) scale(" + scale.toFixed(4) + ")";
    node.style.filter = "blur(" + blur.toFixed(2) + "px)";
    return opacity;
  }

  function updateStage(stage, index, phase, current) {
    const reduced = reduce.matches;
    const magnitude = Math.abs(phase);
    const opacity = reduced
      ? (current ? 1 : 0)
      : 1 - smoothstep(0.08, 0.72, magnitude);
    const present = opacity > 0.015;
    stage.classList.toggle("is-present", present);
    stage.style.setProperty("--stage-opacity", opacity.toFixed(4));
    stage.style.zIndex = current ? "2" : "1";

    if (reduced) {
      stage.style.setProperty("--stage-x", "0px");
      stage.style.setProperty("--stage-y", "0px");
      stage.style.setProperty("--stage-z", "0px");
      stage.style.setProperty("--stage-scale", "1");
      stage.style.setProperty("--stage-rotate", "0deg");
    } else {
      // Adjacent chapters occupy separate horizontal lanes during the crossfade.
      // Their stage bounds remain apart instead of drawing two text columns on top
      // of one another, including on narrow mobile screens.
      const x = -phase * window.innerWidth * TRANSITION_CLEARANCE;
      const y = magnitude * (phase < 0 ? 8 : -8);
      const z = -magnitude * 112;
      const scale = 1 - magnitude * 0.035;
      const rotate = -phase * 2.6;
      stage.style.setProperty("--stage-x", x.toFixed(2) + "px");
      stage.style.setProperty("--stage-y", y.toFixed(2) + "px");
      stage.style.setProperty("--stage-z", z.toFixed(2) + "px");
      stage.style.setProperty("--stage-scale", scale.toFixed(4));
      stage.style.setProperty("--stage-rotate", rotate.toFixed(3) + "deg");
    }

    let renderedFragments = 0;
    const fragments = stage.querySelectorAll(".spatial-fragment");
    if (present || current) {
      fragments.forEach(node => {
        const value = updateFragment(node, phase, reduced, current, opacity);
        if (value > 0.08) renderedFragments += 1;
      });
      stage.querySelectorAll(".field-rain-lane").forEach(lane => {
        const laneIndex = Number(lane.dataset.rainLane) || 0;
        if (reduced) {
          lane.style.transform = "none";
          lane.style.opacity = "0.35";
        } else {
          lane.style.transform = "translate3d(0, " + (-phase * 92 + laneIndex * 6).toFixed(2) + "px, 0)";
          lane.style.opacity = String(((0.28 + (1 - Math.min(magnitude, 1)) * 0.18) * opacity).toFixed(3));
        }
      });
    }

    return {
      index,
      phase: Number(phase.toFixed(4)),
      phaseName: reduced ? "STATIC" : phaseName(phase),
      visible: present,
      opacity: Number(opacity.toFixed(4)),
      visibleFragments: fragments.length,
      renderedFragments,
      motif: stage.dataset.motif || null
    };
  }

  function project(camera) {
    latestCamera = camera;
    const stationProgress = clamp(camera.progress, 0, 1) * (total - 1);
    const nextIndex = clamp(Math.round(stationProgress), 0, total - 1);
    setCurrent(nextIndex);
    const states = stages.map((stage, index) => {
      const phase = stationProgress - index;
      return updateStage(stage, index, phase, index === activeIndex);
    });
    const visibleStates = states.filter(state => state.visible);

    snapshot = {
      stationCount: total,
      activeIndex,
      activeKey: stages[activeIndex]?.dataset.stage || null,
      stationProgress: Number(stationProgress.toFixed(4)),
      activePhase: Number((stationProgress - activeIndex).toFixed(4)),
      activePhaseName: reduce.matches ? "STATIC" : phaseName(stationProgress - activeIndex),
      visibleStationCount: visibleStates.length,
      accessibilityStationCount: 1,
      visibleContentCount: states[activeIndex]?.renderedFragments || 0,
      spacing: SPACING,
      transitionClearanceRatio: TRANSITION_CLEARANCE,
      cameraZ: camera.position[2],
      states,
      stageMode: "scroll-driven-spatial-composition",
      transitionModel: reduce.matches
        ? "reduced-motion-static-focus"
        : "per-fragment-enter-form-hold-transform-exit",
      reverseTravel: true
    };
    window.bioSpatialSnapshot = () => snapshot;
  }

  window.addEventListener("bio:camera", event => project(event.detail), {passive:true});
  window.addEventListener("resize", () => {
    if (latestCamera) project(latestCamera);
  }, {passive:true});
  reduce.addEventListener?.("change", () => {
    if (latestCamera) project(latestCamera);
  });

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
