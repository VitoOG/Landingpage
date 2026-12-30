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
  const zoneKeys = panels.map(panel => panel.dataset.zone);
  let currentIndex = 0;
  let latestCamera = null;

  function project(camera) {
    latestCamera = camera;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const focal = height * 1.12 / 1.03;
    const zoneIndex = Math.min(panels.length - 1, Math.floor(Math.min(camera.progress, 0.999999) * panels.length));
    currentIndex = zoneIndex;
    let activeSnapshot = null;

    panels.forEach((panel, index) => {
      if (index !== zoneIndex) {
        panel.classList.remove("is-visible");
        panel.style.opacity = "0";
        panel.setAttribute("aria-hidden", "true");
        panel.inert = true;
        return;
      }

      const z = Number(panel.dataset.z);
      const side = Number(panel.dataset.side);
      const basis = basisAt(z);
      const sideOffset = width < 760 ? 0.75 : 4.25;
      const anchor = [
        basis.p[0] + basis.right[0] * side * sideOffset + basis.up[0] * 2.7,
        basis.p[1] + basis.right[1] * side * sideOffset + basis.up[1] * 2.7,
        basis.p[2] + basis.right[2] * side * sideOffset + basis.up[2] * 2.7
      ];
      const delta = [
        anchor[0] - camera.position[0],
        anchor[1] - camera.position[1],
        anchor[2] - camera.position[2]
      ];
      const depth = dot(delta, camera.forward);
      const horizontal = dot(delta, camera.right);
      const vertical = dot(delta, camera.up);
      const x = width * 0.5 + horizontal * focal / Math.max(depth, 1);
      const y = height * 0.5 - vertical * focal / Math.max(depth, 1);
      const depthFadeIn = smoothstep(7, 23, depth);
      const depthFadeOut = 1 - smoothstep(188, 254, depth);
      const scale = width < 760
        ? clamp(145 / Math.max(depth, 1), 0.88, 1.0)
        : clamp(145 / Math.max(depth, 1), 0.86, 1.08);
      const withinView = x > -width * 0.16 && x < width * 1.16 && y > -height * 0.18 && y < height * 1.18;
      const opacity = withinView ? depthFadeIn * depthFadeOut : 0;
      const visible = opacity > 0.025 && depth > 7;
      panel.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) translate(-50%,-50%) scale(" + scale.toFixed(4) + ")";
      panel.style.opacity = opacity.toFixed(4);
      panel.classList.toggle("is-visible", visible);
      panel.setAttribute("aria-hidden", String(!visible));
      panel.inert = !visible;
      activeSnapshot = {key:zoneKeys[index],depth,x,y,scale,opacity,visible};
    });

    document.body.dataset.worldChapter = String(zoneIndex + 1);
    window.bioWorldPanelsSnapshot = () => ({
      activeKey: zoneKeys[currentIndex],
      active: activeSnapshot,
      panelCount: panels.length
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