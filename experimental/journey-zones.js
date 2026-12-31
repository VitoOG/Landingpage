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
  const ASSEMBLY_PROFILES = Object.freeze({
    head:      {enter:[-0.66,-0.46], exit:[0.56,0.70], from:[-34,-18,-110], out:[-14,-12,-90],  rotateY:7,   exitRotateY:-3,  scaleDelta:0.060, exitScaleDelta:0.025},
    title:     {enter:[-0.56,-0.30], exit:[0.46,0.64], from:[-72,18,-260],  out:[-34,-16,-190], rotateY:-11, exitRotateY:5,   scaleDelta:0.140, exitScaleDelta:0.055},
    statement: {enter:[-0.46,-0.24], exit:[0.42,0.62], from:[46,18,-185],   out:[30,-12,-150],  rotateY:5,   exitRotateY:-4,  scaleDelta:0.075, exitScaleDelta:0.035},
    opening:   {enter:[-0.36,-0.16], exit:[0.38,0.60], from:[-34,26,-190],  out:[-18,-20,-150], rotateY:-5,  exitRotateY:3,   scaleDelta:0.090, exitScaleDelta:0.040},
    copy:      {enter:[-0.30,-0.10], exit:[0.34,0.58], from:[22,34,-220],   out:[0,-24,-175],   rotateY:1,   exitRotateY:0,   scaleDelta:0.065, exitScaleDelta:0.030},
    field:     {enter:[-0.48,-0.18], exit:[0.52,0.70], from:[148,8,-290],   out:[104,12,-230],  rotateY:16,  exitRotateY:11,  scaleDelta:0.180, exitScaleDelta:0.075},
    terms:     {enter:[-0.20,-0.04], exit:[0.28,0.54], from:[34,20,-170],   out:[40,14,-145],   rotateY:3,   exitRotateY:6,   scaleDelta:0.080, exitScaleDelta:0.035},
    footer:    {enter:[-0.16,-0.04], exit:[0.22,0.50], from:[0,24,-110],    out:[0,18,-90],     rotateY:0,   exitRotateY:0,   scaleDelta:0.050, exitScaleDelta:0.020}
  });

  const stageLayers = stages.map(stage => Array.from(stage.querySelectorAll("[data-assembly-layer]")));
  const expectedLayerCount = Object.keys(ASSEMBLY_PROFILES).length;
  if (stageLayers.some(layers => layers.length !== expectedLayerCount)) {
    console.error("BIO-DIGITAL hierarchical assembly requires", expectedLayerCount, "layers per stage");
    return;
  }

  // Resolve each text fragment's owning assembly layer once, not every animation frame.
  const fragmentParents = new WeakMap();
  let orphanedFragments = 0;
  stages.forEach(stage => {
    stage.querySelectorAll(".spatial-fragment").forEach(node => {
      const parent = node.closest("[data-assembly-layer]");
      if (parent) fragmentParents.set(node, parent);
      else orphanedFragments += 1;
    });
  });
  if (orphanedFragments > 0) {
    console.error("BIO-DIGITAL text fragments must belong to an assembly layer:", orphanedFragments);
    return;
  }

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

  function fragmentProgress(parentProgress, sequenceIndex, sequenceCount) {
    const position = sequenceCount > 1
      ? clamp(sequenceIndex / (sequenceCount - 1), 0, 1)
      : 0;
    const start = 0.02 + position * 0.70;
    return smoothstep(start, start + 0.28, parentProgress);
  }

  function updateAssemblyLayer(node, phase, reduced, current, stageOpacity) {
    if (reduced) {
      node.style.opacity = current ? "1" : "0";
      node.style.transform = "none";
      node.style.setProperty("--assembly-progress", current ? "1" : "0");
      node.style.willChange = "auto";
      return current ? 1 : 0;
    }

    const profile = ASSEMBLY_PROFILES[node.dataset.assemblyLayer];
    if (!profile) return 0;

    const progress = smoothstep(profile.enter[0], profile.enter[1], phase);
    const exit = smoothstep(profile.exit[0], profile.exit[1], phase);
    const visibility = progress * (1 - exit);
    const entering = 1 - progress;
    const mobile = window.innerWidth < 760;
    const horizontalScale = mobile ? 0.48 : 1;
    const verticalScale = mobile ? 0.72 : 1;
    const x = (profile.from[0] * entering + profile.out[0] * exit) * horizontalScale;
    const y = (profile.from[1] * entering + profile.out[1] * exit) * verticalScale;
    const z = profile.from[2] * entering + profile.out[2] * exit;
    const rotateY = profile.rotateY * entering + profile.exitRotateY * exit;
    const scale = 1 - profile.scaleDelta * entering - profile.exitScaleDelta * exit;

    node.style.opacity = visibility.toFixed(4);
    node.style.transform = "translate3d(" + x.toFixed(2) + "px, " + y.toFixed(2) + "px, " + z.toFixed(2) + "px) rotateY(" + rotateY.toFixed(3) + "deg) scale(" + scale.toFixed(4) + ")";
    node.style.setProperty("--assembly-progress", progress.toFixed(4));
    node.style.willChange = stageOpacity > 0.015 ? "transform, opacity" : "auto";
    return visibility;
  }

  function updateFragment(node, phase, reduced, current, stageOpacity) {
    if (reduced) {
      node.style.opacity = current ? "1" : "0";
      node.style.transform = "none";
      node.style.filter = "none";
      node.style.setProperty("--fragment-progress", current ? "1" : "0");
      return 1;
    }

    const parent = fragmentParents.get(node);
    const rawParentProgress = parent
      ? Number.parseFloat(parent.style.getPropertyValue("--assembly-progress"))
      : 0;
    const parentProgress = clamp(Number.isFinite(rawParentProgress) ? rawParentProgress : 0, 0, 1);
    const sequenceIndex = Math.max(0, Number(node.dataset.motionIndex) || 0);
    const sequenceCount = Math.max(1, Number(node.dataset.motionCount) || 1);
    const progress = fragmentProgress(parentProgress, sequenceIndex, sequenceCount);
    const opacity = progress * stageOpacity;
    const direction = phase < 0 ? 1 : -1;
    const mobile = window.innerWidth < 760;
    const horizontalScale = mobile ? 0.52 : 1;
    const verticalScale = mobile ? 0.68 : 1;
    const fan = sequenceCount > 1 ? sequenceIndex / (sequenceCount - 1) - 0.5 : 0;
    const lane = sequenceIndex % 4;
    const horizontalDirection = sequenceIndex % 2 === 0 ? -1 : 1;
    const verticalDirection = lane < 2 ? -1 : 1;
    const x = direction * horizontalDirection * (1 - progress) * (112 + Math.abs(fan) * 170 + (lane % 2) * 18) * horizontalScale;
    const y = verticalDirection * (1 - progress) * (62 + (lane % 3) * 22) * verticalScale;
    const z = -(1 - progress) * (420 + lane * 90);
    const scale = 0.58 + progress * 0.42;
    const blur = (1 - progress) * 8.5;
    node.style.opacity = opacity.toFixed(4);
    node.style.setProperty("--fragment-progress", progress.toFixed(4));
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

    let assemblyProgressTotal = 0;
    let assembledLayerCount = 0;
    const assemblyLayers = {};
    if (present || current) {
      stageLayers[index].forEach(node => {
        const visibility = updateAssemblyLayer(node, phase, reduced, current, opacity);
        const progress = Number.parseFloat(node.style.getPropertyValue("--assembly-progress")) || 0;
        assemblyLayers[node.dataset.assemblyLayer] = Number(progress.toFixed(4));
        assemblyProgressTotal += progress;
        if (progress >= 0.98 && visibility >= 0.98) assembledLayerCount += 1;
      });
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
      assemblyLayerCount: stageLayers[index].length,
      assembledLayerCount,
      assemblyProgress: Number((assemblyProgressTotal / expectedLayerCount).toFixed(4)),
      assemblyLayers,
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
      assemblyModel: reduce.matches
        ? "reduced-motion-complete-static-layers"
        : "hierarchical-world-depth-assembly",
      assemblyLayerCount: expectedLayerCount,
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
