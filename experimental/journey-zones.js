(() => {
  "use strict";
  const layer = document.getElementById("world-panels");
  if (!layer) return;
  const panels = Array.from(layer.querySelectorAll(".world-panel"));
  const TRAVEL_DISTANCE = 1360;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const normalize = v => {
    const n = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / n, v[1] / n, v[2] / n];
  };
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const samplePath = z => [
    1.55 * Math.sin(z * 0.0031) + 0.58 * Math.sin(z * 0.0084 + 0.6),
    0.92 * Math.sin(z * 0.0026 + 1.1) + 0.34 * Math.cos(z * 0.0072),
    z
  ];
  const basisAt = z => {
    const p = samplePath(z);
    const ahead = samplePath(z + 8.0);
    const forward = normalize([ahead[0]-p[0], ahead[1]-p[1], ahead[2]-p[2]]);
    const right = normalize(cross([0,1,0], forward));
    const up = normalize(cross(forward, right));
    return {p, forward, right, up};
  };

  const assemblySelectors = [
    ".editorial-head",
    ".editorial-title",
    ".editorial-stage",
    ".editorial-meta",
    ".editorial-timeline",
    ".editorial-closing",
    ".world-panel__link",
    ".editorial-footer"
  ];
  const assemblyCache = new WeakMap();

  function getAssemblyProfile(panel) {
    if (assemblyCache.has(panel)) return assemblyCache.get(panel);

    const groups = [];
    const revealPieces = [];
    assemblySelectors.forEach((selector, index) => {
      const element = panel.querySelector(selector);
      if (!element) return;
      const declaredOrder = Number(element.style.getPropertyValue("--assembly-order"));
      const order = Number.isFinite(declaredOrder) && declaredOrder >= 0 ? declaredOrder : index;
      const start = 0.025 + order * 0.105;
      groups.push({element, threshold:start});
      // Include the group itself when it is also a reveal target (for
      // example the final chapter CTA), then append nested reveal fragments.
      const details = element.matches("[data-reveal]")
        ? [element, ...element.querySelectorAll("[data-reveal]")]
        : Array.from(element.querySelectorAll("[data-reveal]"));
      details.forEach((detail, detailIndex) => {
        const threshold = Math.min(0.94, start + 0.028 + ((detailIndex + 1) / (details.length + 1)) * 0.065);
        revealPieces.push({element:detail, threshold});
      });
    });

    const figure = panel.querySelector(".editorial-figure");
    const profile = {groups, revealPieces, figure, figureThreshold:0.43};
    assemblyCache.set(panel, profile);
    return profile;
  }

  function setThresholdClass(element, className, progress, threshold) {
    if (!element) return;
    const active = progress >= threshold;
    if (element.classList.contains(className) !== active) {
      element.classList.toggle(className, active);
    }
  }

  const zoneKeys = panels.map(panel => panel.dataset.zone);
  let currentIndex = 0;
  let latestCamera = null;

  function project(camera) {
    latestCamera = camera;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const focal = height * 1.12 / 1.03;
    const zoneIndex = Math.round(clamp(camera.progress, 0, 1) * (panels.length - 1));
    currentIndex = zoneIndex;
    const sideOffset = width < 900 ? 0.75 : 4.25;
    const verticalOffset = width < 900 ? 1.25 : 2.7;
    const scaleFloor = width < 900 ? 0.78 : 0.86;
    const scaleCeiling = width < 900 ? 0.94 : 1.08;
    const focusDistance = 184.3;
    const snapshots = [];

    // World position controls not only projection and focus, but the
    // assembly sequence. Each structural layer resolves at a different
    // depth threshold as its panel approaches the camera through the tunnel.
    panels.forEach((panel, index) => {
      const z = Number(panel.dataset.z);
      const side = Number(panel.dataset.side);
      const basis = basisAt(z);
      const anchor = [
        basis.p[0] + basis.right[0] * side * sideOffset + basis.up[0] * verticalOffset,
        basis.p[1] + basis.right[1] * side * sideOffset + basis.up[1] * verticalOffset,
        basis.p[2] + basis.right[2] * side * sideOffset + basis.up[2] * verticalOffset
      ];
      const delta = [
        anchor[0] - camera.position[0],
        anchor[1] - camera.position[1],
        anchor[2] - camera.position[2]
      ];
      const depth = dot(delta, camera.forward);
      const horizontal = dot(delta, camera.right);
      const vertical = dot(delta, camera.up);
      const safeDepth = Math.max(depth, 1);
      const x = width * 0.5 + horizontal * focal / safeDepth;
      const y = height * 0.5 - vertical * focal / safeDepth;
      const depthFadeIn = smoothstep(7, 23, depth);
      const depthFadeOut = 1 - smoothstep(230, 420, depth);
      const focus = 1 - smoothstep(24, 170, Math.abs(depth - focusDistance));
      const focused = focus > 0.22;
      const assemblyProgress = 1 - smoothstep(230, 420, depth);
      const assemblyText = assemblyProgress.toFixed(4);
      const profile = getAssemblyProfile(panel);
      if (panel.style.getPropertyValue("--assembly-progress") !== assemblyText) {
        panel.style.setProperty("--assembly-progress", assemblyText);
      }
      profile.groups.forEach(part => setThresholdClass(part.element, "is-assembled", assemblyProgress, part.threshold));
      profile.revealPieces.forEach(part => setThresholdClass(part.element, "is-revealed", assemblyProgress, part.threshold));
      setThresholdClass(profile.figure, "is-assembled", assemblyProgress, profile.figureThreshold);

      const scale = clamp(130 / safeDepth, scaleFloor, scaleCeiling);
      const withinView = x > -width * 0.20 && x < width * 1.20 && y > -height * 0.20 && y < height * 1.20;
      const opacity = withinView ? depthFadeIn * depthFadeOut * (0.22 + 0.78 * focus) : 0;
      const visible = opacity > 0.024 && depth > 7;
      const transform = "translate3d(" + x.toFixed(3) + "px," + y.toFixed(3) + "px,0) translate(-50%,-50%) scale(" + scale.toFixed(4) + ")";
      const opacityText = opacity.toFixed(4);
      const zIndex = String(Math.max(1, Math.round(1000 - depth)));
      if (panel.style.transform !== transform) panel.style.transform = transform;
      if (panel.style.opacity !== opacityText) panel.style.opacity = opacityText;
      if (panel.style.zIndex !== zIndex) panel.style.zIndex = zIndex;
      if (panel.classList.contains("is-visible") !== visible) panel.classList.toggle("is-visible", visible);
      if (panel.classList.contains("is-focused") !== focused) panel.classList.toggle("is-focused", focused);
      if (panel.getAttribute("aria-hidden") !== String(!focused)) panel.setAttribute("aria-hidden", String(!focused));
      if (panel.inert !== !focused) panel.inert = !focused;
      snapshots[index] = {key:zoneKeys[index],depth,x,y,scale,opacity,focus,blur:0,assemblyProgress,visible,focused};
    });

    document.body.dataset.worldChapter = String(zoneIndex + 1);
    const activeSnapshot = snapshots[zoneIndex] || null;
    const visiblePanelCount = snapshots.filter(snapshot => snapshot && snapshot.visible).length;
    window.bioWorldPanelsSnapshot = () => ({
      activeKey: zoneKeys[currentIndex],
      active: activeSnapshot,
      panelCount: panels.length,
      visiblePanelCount,
      focusModel: "depth-of-field",
      revealModel: "layered-assembly",
      assemblyDriver: "world-depth-progress",
      assemblyRange: "world-depth-420-to-230",
      blockScroll: "free-scroll-no-snap"
    });
  }

  document.querySelectorAll('nav[aria-label="Journey chapters"] a[data-progress]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      const progress = clamp(Number(link.dataset.progress) || 0, 0, 1);
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({top:maxScroll * progress, behavior:reduce ? "auto" : "smooth"});
    });
  });
  window.addEventListener("bio:camera", event => project(event.detail));
  window.addEventListener("resize", () => { if (latestCamera) project(latestCamera); }, {passive:true});
  window.bioWorldPanelsReady = true;
  if (window.bioTunnelSnapshot) {
    const state = window.bioTunnelSnapshot();
    project({
      progress:state.progress,
      position:state.cameraPosition,
      right:state.cameraRight,
      up:state.cameraUp,
      forward:state.cameraForward
    });
  }
})();
