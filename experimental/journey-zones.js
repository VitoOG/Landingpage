(() => {
  "use strict";
  const root = document.getElementById("world-typography");
  if (!root) return;
  const stages = Array.from(root.querySelectorAll(".world-stage"));
  const stageFragments = stages.map(stage => Array.from(stage.querySelectorAll("[data-spatial-fragment]")));
  const total = stages.length;
  if (total !== 16) {
    console.error("BIO-DIGITAL spatial scene requires 16 stages; found", total);
    return;
  }
  const DISTANCE = 1360;
  const SPACING = DISTANCE / (total - 1);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const normalize = v => {
    const n = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0]/n, v[1]/n, v[2]/n];
  };
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const samplePath = z => [
    1.55*Math.sin(z*0.0031)+0.58*Math.sin(z*0.0084+0.6),
    0.92*Math.sin(z*0.0026+1.1)+0.34*Math.cos(z*0.0072), z
  ];
  const basisAt = z => {
    const p = samplePath(z), ahead = samplePath(z+8);
    const forward = normalize([ahead[0]-p[0],ahead[1]-p[1],ahead[2]-p[2]]);
    const right = normalize(cross([0,1,0],forward));
    const up = normalize(cross(forward,right));
    return {p,forward,right,up};
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let latest = null;
  let snapshot = null;

  function project(camera) {
    latest = camera;
    const width = window.innerWidth, height = window.innerHeight;
    const focal = height * (width < 760 ? 0.96 : 1.04);
    const coordinateScale = width < 760 ? 0.48 : 1.0;
    const renderScale = width < 760 ? 0.82 : 1.0;
    const cameraZ = camera.position[2];
    const stationProgress = clamp(camera.progress,0,1) * (total-1);
    const activeIndex = Math.round(stationProgress);
    const states = [];
    let visibleFragments = 0;
    let projectedFragments = 0;
    let skippedStages = 0;

    stages.forEach((stage,index) => {
      const phase = stationProgress-index;
      const incoming = smoothstep(-1.12,-0.015,phase);
      const outgoing = smoothstep(0.055,1.04,phase);
      const radial = (1.72-0.72*incoming) * (1-0.94*outgoing);
      const depthBase = 116 + Math.max(0,-phase)*SPACING*0.78 + outgoing*SPACING*2.25;
      const stageFade = incoming*(1-outgoing);
      const fragments = stageFragments[index];
      let localVisible = 0;

      if (phase <= -1.12 || phase >= 1.04) {
        if (stage.dataset.spatialOffscreen !== "true") {
          fragments.forEach(node => {
            node.style.opacity = "0";
            node.style.visibility = "hidden";
            if (node.classList.contains("spatial-action")) node.style.pointerEvents = "none";
          });
          stage.dataset.spatialOffscreen = "true";
        }
        if (stage.getAttribute("aria-hidden") !== "true") stage.setAttribute("aria-hidden", "true");
        if (!stage.inert) stage.inert = true;
        states.push({index,phase,incoming,outgoing,radial,opacity:stageFade,visible:false,visibleFragments:0});
        skippedStages += 1;
        return;
      }

      if (stage.dataset.spatialOffscreen === "true") stage.dataset.spatialOffscreen = "false";
      fragments.forEach(node => {
        projectedFragments += 1;
        const bx = Number(node.dataset.x)||0, by = Number(node.dataset.y)||0;
        const entryX = Number(node.dataset.entryX)||0, entryY = Number(node.dataset.entryY)||0;
        const localZ = Number(node.dataset.localZ)||0;
        const x = (bx*radial + entryX*(1-incoming))*coordinateScale;
        const y = (by*radial + entryY*(1-incoming))*coordinateScale;
        const depth = Math.max(14, depthBase + localZ);
        const worldZ = cameraZ + depth;
        const basis = basisAt(worldZ);
        const point = [
          basis.p[0] + basis.right[0]*x + basis.up[0]*y,
          basis.p[1] + basis.right[1]*x + basis.up[1]*y,
          basis.p[2] + basis.right[2]*x + basis.up[2]*y
        ];
        const delta = [point[0]-camera.position[0],point[1]-camera.position[1],point[2]-camera.position[2]];
        const projectedDepth = dot(delta,camera.forward);
        const h = dot(delta,camera.right), v = dot(delta,camera.up);
        const safeDepth = Math.max(1,projectedDepth);
        const px = width*0.5 + h*focal/safeDepth;
        const py = height*0.5 - v*focal/safeDepth;
        const baseScale = Number(node.dataset.scale)||1;
        const scale = clamp((focal/safeDepth)*0.14*baseScale*renderScale,0.045,2.8);
        const depthFade = smoothstep(9,24,projectedDepth) * (1-smoothstep(420,570,projectedDepth));
        const viewportFade = (px > -width*0.45 && px < width*1.45 && py > -height*0.55 && py < height*1.55) ? 1 : 0;
        const alpha = clamp(stageFade*depthFade*viewportFade,0,1);
        const baseRx = Number(node.dataset.rx)||0, baseRy = Number(node.dataset.ry)||0, baseRz = Number(node.dataset.rz)||0;
        const polarity = bx < 0 ? -1 : 1;
        const reduced = reduce.matches;
        const rx = reduced ? 0 : baseRx*(1-incoming*0.72) + outgoing*polarity*15;
        const ry = reduced ? 0 : baseRy*(1-incoming*0.72) + outgoing*polarity*22;
        const rz = reduced ? 0 : baseRz*(1-incoming*0.72) + outgoing*polarity*12;
        node.style.transform = `translate3d(${px.toFixed(2)}px,${py.toFixed(2)}px,0) translate(-50%,-50%) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        node.style.opacity = alpha.toFixed(4);
        const visibility = alpha > 0.008 ? "visible" : "hidden";
        if (node.style.visibility !== visibility) node.style.visibility = visibility;
        node.style.zIndex = String(Math.max(1,Math.round(1000-projectedDepth)));
        if (node.classList.contains("spatial-action")) {
          const pointerEvents = alpha > 0.78 ? "auto" : "none";
          if (node.style.pointerEvents !== pointerEvents) node.style.pointerEvents = pointerEvents;
        }
        if (alpha > 0.035) { localVisible += 1; visibleFragments += 1; }
      });

      const visible = stageFade > 0.015;
      const ariaHidden = String(!visible);
      const inert = index !== activeIndex;
      if (stage.getAttribute("aria-hidden") !== ariaHidden) stage.setAttribute("aria-hidden", ariaHidden);
      if (stage.inert !== inert) stage.inert = inert;
      states.push({index,phase,incoming,outgoing,radial,opacity:stageFade,visible,visibleFragments:localVisible});
    });

    snapshot = {
      stationCount:total, activeIndex, activeKey:stages[activeIndex]?.dataset.stage||null,
      stationProgress, visibleStationCount:states.filter(s=>s.visible).length,
      visibleFragments, projectedFragments, skippedStages, spacing:SPACING, cameraZ, states,
      motionModel:"world-axis-perspective-cone", transitionModel:"edge-entry-to-vanishing-axis",
      reverseTravel:true
    };
    window.bioSpatialSnapshot = () => snapshot;
  }

  window.addEventListener("bio:camera", event => project(event.detail), {passive:true});
  window.addEventListener("resize", () => { if (latest) project(latest); }, {passive:true});
  document.querySelectorAll('nav[aria-label="Journey chapters"] a[data-progress]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      const max = Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
      const target = clamp(Number(link.dataset.progress)||0,0,1);
      window.scrollTo({top:max*target,behavior:reduce.matches?"auto":"smooth"});
    });
  });
  window.bioSpatialReady = true;
})();
