(() => {
  "use strict";

  const canvas = document.getElementById("world-canvas");
  const journey = document.getElementById("journey");
  const renderState = document.getElementById("render-state");
  const travelReadout = document.getElementById("travel-readout");
  const depthReadout = document.getElementById("depth-readout");
  const progressFill = document.getElementById("progress-fill");
  const zoneIndex = document.getElementById("zone-index");
  const zoneTitle = document.getElementById("zone-title");
  const zoneStatement = document.getElementById("zone-statement");
  const zoneDescription = document.getElementById("zone-description");
  const fallback = document.getElementById("renderer-fallback");
  const fallbackDetail = document.getElementById("renderer-fallback-detail");
  const TRAVEL_DISTANCE = 1360;
  const FAR_CLIP = 244.0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const vertexSource = `#version 300 es
  in vec2 aPosition;
  out vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }`;

  const fragmentSource = `#version 300 es
  precision highp float;
  precision highp int;

  in vec2 vUv;
  out vec4 outColor;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec3 uCameraPosition;
  uniform vec3 uCameraRight;
  uniform vec3 uCameraUp;
  uniform vec3 uCameraForward;
  uniform int uMaxSteps;

  const float PI = 3.141592653589793;
  const float TAU = 6.283185307179586;
  const float FAR_CLIP = 244.0;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash31(i);
    float b = hash31(i + vec3(1.0,0.0,0.0));
    float c = hash31(i + vec3(0.0,1.0,0.0));
    float d = hash31(i + vec3(1.0,1.0,0.0));
    float e = hash31(i + vec3(0.0,0.0,1.0));
    float f1 = hash31(i + vec3(1.0,0.0,1.0));
    float g = hash31(i + vec3(0.0,1.0,1.0));
    float h = hash31(i + vec3(1.0,1.0,1.0));
    float ab = mix(a,b,f.x);
    float cd = mix(c,d,f.x);
    float ef = mix(e,f1,f.x);
    float gh = mix(g,h,f.x);
    return mix(mix(ab,cd,f.y),mix(ef,gh,f.y),f.z);
  }

  vec2 tunnelCenter(float z) {
    return vec2(
      1.55 * sin(z * 0.0031) + 0.58 * sin(z * 0.0084 + 0.6),
      0.92 * sin(z * 0.0026 + 1.1) + 0.34 * cos(z * 0.0072)
    );
  }

  // Seven semantic scales deform the actual signed-distance world along Z.
  // Interpolation is world-space deterministic, so reverse travel restores the same geometry.
  // Eight world-space semantic stations: matter, energy, life, abstraction,
  // regulation, technology, ontology and nested systems.
  float semanticPhase(float z) {
    return clamp(z / 1360.0 * 7.0, 0.0, 6.999);
  }

  float semanticScale(float z) {
    float values[8];
    values[0] = 0.72;
    values[1] = 1.08;
    values[2] = 0.96;
    values[3] = 1.26;
    values[4] = 1.48;
    values[5] = 1.62;
    values[6] = 1.14;
    values[7] = 0.58;
    float phase = semanticPhase(z);
    int index = int(min(floor(phase), 6.0));
    float blend = smoothstep(0.18, 0.82, fract(phase));
    return mix(values[index], values[index + 1], blend);
  }

  float semanticRadius(float z) {
    float values[8];
    values[0] = 12.4;
    values[1] = 14.4;
    values[2] = 12.0;
    values[3] = 15.2;
    values[4] = 13.8;
    values[5] = 13.1;
    values[6] = 11.8;
    values[7] = 16.4;
    float phase = semanticPhase(z);
    int index = int(min(floor(phase), 6.0));
    float blend = smoothstep(0.18, 0.82, fract(phase));
    return mix(values[index], values[index + 1], blend);
  }

  float semanticFeature(int index, float z, float angle) {
    float angularCell = abs(fract(angle * 1.27323954) - 0.5);
    float axialCell = abs(fract(z * 0.065) - 0.5);
    if (index == 0) {
      return 1.0 - smoothstep(0.07, 0.19, length(vec2(angularCell, axialCell)));
    }
    if (index == 1) {
      return 0.5 + 0.5 * sin(z * 0.078 + angle * 1.1);
    }
    if (index == 2) {
      return 0.5 + 0.5 * sin(angle * 9.0 + z * 0.023);
    }
    if (index == 3) {
      float gridA = 1.0 - smoothstep(0.025, 0.12, abs(fract(angle * 2.228169) - 0.5));
      float gridB = 1.0 - smoothstep(0.025, 0.12, abs(fract(z * 0.062) - 0.5));
      return max(gridA, gridB);
    }
    if (index == 4) {
      float feedback = 1.0 - smoothstep(0.0, 0.045, abs(sin(angle * 11.0 + z * 0.105)));
      float stateNode = 1.0 - smoothstep(0.06, 0.17, length(vec2(angularCell * 1.8, axialCell * 1.2)));
      return max(feedback, stateNode);
    }
    if (index == 5) {
      float traceCell = abs(fract(angle * 2.864789 + floor(z / 18.0) * 0.025) - 0.5);
      float trace = 1.0 - smoothstep(0.025, 0.095, traceCell);
      float circuitNode = 1.0 - smoothstep(0.07, 0.18, length(vec2(angularCell * 1.4, axialCell * 1.5)));
      return max(trace, circuitNode);
    }
    if (index == 6) {
      return 0.5 + 0.5 * sin(angle * 4.0 + z * 0.035);
    }
    return 0.5 + 0.5 * sin(angle * 2.0 + z * 0.012);
  }

  float semanticRelief(float z, float angle) {
    float phase = clamp(z / 1360.0 * 8.0, 0.0, 7.999);
    int index = int(min(floor(phase), 6.0));
    float local = smoothstep(0.18, 0.82, fract(phase));
    float currentFeature = semanticFeature(index, z, angle);
    float nextFeature = semanticFeature(index + 1, z, angle);
    return (mix(currentFeature, nextFeature, local) - 0.46) * 0.42;
  }

  float tunnelRadius(float z, float angle) {
    float breathing = 0.48 * sin(z * 0.012) + 0.21 * sin(z * 0.029 + angle * 2.0);
    float organic = 0.42 * sin(angle * 3.0 + z * 0.0065) + 0.18 * cos(angle * 7.0 - z * 0.010);
    float ellipse = 0.42 * cos(angle * 2.0 + z * 0.0018);
    return semanticRadius(z) + breathing + organic + ellipse + semanticRelief(z, angle);
  }

  vec4 tunnelMetrics(vec3 p) {
    vec2 center = tunnelCenter(p.z);
    vec2 q = p.xy - center;
    float angle = atan(q.y, q.x);
    float radial = length(q * vec2(1.0, 1.045));
    float radius = tunnelRadius(p.z, angle);
    float wall = radius - radial;

    // Reinforcing hoops are cross-sectional surfaces in world coordinates.
    float hoopPhase = mod(p.z, 48.0) - 24.0;
    float hoop = length(vec2(hoopPhase * 0.94, wall - 0.55)) - 0.22;

    // Longitudinal ribs follow the inner shell and converge in perspective.
    float ribStep = TAU / 16.0;
    float nearestRib = round(angle / ribStep) * ribStep;
    float angularDistance = abs(angle - nearestRib);
    angularDistance = min(angularDistance, TAU - angularDistance);
    float ribArc = angularDistance * radial;
    float rib = length(vec2(ribArc, wall - 0.82)) - 0.13;

    // Repeating fasteners sit just proud of the interior wall.
    float boltAngle = mod(angle + PI / 12.0, TAU / 12.0) - PI / 12.0;
    float boltZ = mod(p.z + 6.0, 12.0) - 6.0;
    float bolt = length(vec3(boltAngle * radial, boltZ, wall - 0.31)) - 0.075;

    return vec4(wall, hoop, rib, bolt);
  }

  float mapTunnel(vec3 p) {
    vec4 d = tunnelMetrics(p);
    return min(min(d.x, d.y), min(d.z, d.w));
  }

  vec3 calcNormal(vec3 p) {
    const float e = 0.035;
    vec2 h = vec2(e, 0.0);
    return normalize(vec3(
      mapTunnel(p + h.xyy) - mapTunnel(p - h.xyy),
      mapTunnel(p + h.yxy) - mapTunnel(p - h.yxy),
      mapTunnel(p + h.yyx) - mapTunnel(p - h.yyx)
    ));
  }

  float smoothBand(float value, float width) {
    return 1.0 - smoothstep(0.0, width, abs(value));
  }

  vec3 chapterTint(float z) {
    vec3 palette[8];
    palette[0] = vec3(1.00, 0.72, 0.25);
    palette[1] = vec3(0.38, 0.70, 0.94);
    palette[2] = vec3(0.38, 0.78, 0.43);
    palette[3] = vec3(0.64, 0.55, 0.91);
    palette[4] = vec3(0.72, 0.82, 0.42);
    palette[5] = vec3(0.24, 0.72, 0.65);
    palette[6] = vec3(0.85, 0.55, 0.70);
    palette[7] = vec3(0.62, 0.70, 0.95);
    float phase = clamp(z / 1360.0 * 7.0, 0.0, 6.999);
    int index = int(min(floor(phase), 6.0));
    float blend = smoothstep(0.12, 0.88, fract(phase));
    return mix(palette[index], palette[index + 1], blend);
  }

  float chapterMotif(float z, float angle, float radial, float vascular, float seam) {
    float phase = clamp(z / 1360.0 * 7.0, 0.0, 6.999);
    float local = fract(phase);
    int index = int(min(floor(phase), 6.0));
    float scale = semanticScale(z);
    float motifs[8];
    motifs[0] = smoothBand(sin(angle * 3.0 * scale + z * 0.045 * scale), 0.055);
    motifs[1] = smoothBand(sin(z * 0.082 * scale + radial * 0.58 * scale), 0.07);
    motifs[2] = vascular;
    motifs[3] = smoothBand(sin(angle * 15.0 * scale + z * 0.065 * scale), 0.035);
    motifs[4] = max(seam, smoothBand(sin(angle * 11.0 * scale + z * 0.12 * scale), 0.04));
    motifs[5] = max(seam, smoothBand(sin(angle * 7.0 * scale + z * 0.12 * scale), 0.04));
    motifs[6] = smoothBand(sin(angle * 5.0 * scale + sin(z * 0.02 * scale) * 2.2), 0.045);
    motifs[7] = smoothstep(0.975, 0.998, noise3(vec3(angle * 5.0 * scale, z * 0.17 * scale, radial * 0.8)));
    return mix(motifs[index], motifs[index + 1], smoothstep(0.18, 0.82, local));
  }

  vec3 shadeTunnel(vec3 p, vec3 rd, float travel) {
    vec4 metrics = tunnelMetrics(p);
    vec2 center = tunnelCenter(p.z);
    vec2 q = p.xy - center;
    float angle = atan(q.y, q.x);
    float radial = length(q);
    float hoopPhase = mod(p.z, 48.0) - 24.0;
    vec3 normal = calcNormal(p);

    float isHoop = 1.0 - smoothstep(metrics.x - 0.08, metrics.x + 0.08, metrics.y);
    float isRib = 1.0 - smoothstep(min(metrics.x, metrics.y) - 0.08, min(metrics.x, metrics.y) + 0.08, metrics.z);
    float isBolt = 1.0 - smoothstep(min(min(metrics.x, metrics.y), metrics.z) - 0.045, min(min(metrics.x, metrics.y), metrics.z) + 0.045, metrics.w);
    float longitudinalSeam = smoothBand(sin(angle * 22.0), 0.035);
    float transverseSeam = smoothBand(sin(p.z * 0.225), 0.032);
    float vascularFiber = smoothBand(sin(angle * 10.0 + p.z * 0.038 + sin(p.z * 0.006 + angle * 2.0) * 1.5), 0.065);
    float capillaryFiber = smoothBand(sin(angle * 25.0 + p.z * 0.071 + sin(angle * 3.0) * 0.9), 0.045);
    float panelWear = noise3(vec3(angle * 18.0, p.z * 0.11, radial * 0.7));
    float fineGrain = noise3(p * vec3(3.7,3.7,1.4));

    vec3 alloyA = vec3(0.018, 0.034, 0.027);
    vec3 alloyB = vec3(0.062, 0.093, 0.072);
    vec3 albedo = mix(alloyA, alloyB, 0.25 + 0.30 * panelWear + 0.13 * fineGrain);
    albedo *= 1.0 - 0.34 * max(longitudinalSeam, transverseSeam);

    vec3 metal = vec3(0.125, 0.155, 0.132);
    albedo = mix(albedo, metal, clamp(isHoop * 0.72 + isRib * 0.46, 0.0, 0.84));

    vec3 keyDirection = normalize(vec3(-0.35, 0.62, -0.68));
    float diffuse = max(dot(normal, keyDirection), 0.0);
    float fill = 0.22 + 0.22 * max(dot(normal, -rd), 0.0);
    vec3 halfVector = normalize(keyDirection - rd);
    float specular = pow(max(dot(normal, halfVector), 0.0), 34.0) * 0.42;
    float fresnel = pow(1.0 - max(dot(normal, -rd), 0.0), 3.0);

    float ringLight = exp(-abs(hoopPhase) * 0.24);
    float selectedRail = 0.5 + 0.5 * cos(angle * 8.0 + 0.4);
    float railLight = pow(max(selectedRail, 0.0), 18.0);
    float lightPulse = 0.88 + 0.12 * sin(uTime * 1.1 + p.z * 0.018);
    float limeEmission = (ringLight * (0.28 + 0.62 * selectedRail) + railLight * 0.7) * lightPulse;
    float irisEmission = ringLight * (0.5 + 0.5 * sin(angle * 3.0 + p.z * 0.007));

    vec3 color = albedo * (0.18 + diffuse * 0.80 + fill);
    color += vec3(0.52, 0.72, 0.40) * limeEmission * 0.48;
    color += vec3(0.32, 0.30, 0.72) * irisEmission * 0.17;
    color += vec3(0.14, 0.26, 0.14) * vascularFiber * 0.34;
    color += vec3(0.13, 0.16, 0.34) * capillaryFiber * 0.18;
    color += vec3(0.56, 0.64, 0.53) * specular;
    color += vec3(0.07, 0.12, 0.09) * fresnel;
    color += vec3(0.20, 0.28, 0.19) * max(isHoop, isRib) * 0.20;
    color += vec3(0.27, 0.31, 0.25) * isBolt * (0.18 + specular * 0.9);

    vec3 theme = chapterTint(p.z);
    float themeMotif = chapterMotif(p.z, angle, radial, vascularFiber, max(longitudinalSeam, transverseSeam));
    color = mix(color, color * 0.62 + theme * 0.38, 0.24);
    color += theme * themeMotif * 0.16;
    float goldenThread = smoothBand(sin(angle * 2.0 + p.z * 0.022 + sin(p.z * 0.003) * 0.8), 0.045);
    color += vec3(1.00, 0.59, 0.19) * goldenThread * 0.62;

    float channel = smoothBand(sin(angle * 8.0 + 0.22), 0.075);
    color *= 1.0 - channel * 0.18;
    color += vec3(0.40, 0.56, 0.32) * ringLight * 0.10;

    float fog = exp(-travel * 0.0052);
    return color * fog;
  }

  vec3 renderTunnel(vec2 uv) {
    vec3 rd = normalize(
      uCameraRight * uv.x * 1.03 +
      uCameraUp * uv.y * 1.03 +
      uCameraForward * 1.12
    );
    vec3 ro = uCameraPosition;
    float travel = 0.0;
    float glowAccum = 0.0;
    float dustAccum = 0.0;
    bool hit = false;
    vec3 hitPoint = ro;

    for (int i = 0; i < 64; i++) {
      if (i >= uMaxSteps) break;
      vec3 p = ro + rd * travel;
      vec4 metrics = tunnelMetrics(p);
      float distanceToSurface = min(min(metrics.x, metrics.y), min(metrics.z, metrics.w));
      float stepLength = clamp(distanceToSurface * 0.72, 0.10, 13.0);

      vec2 center = tunnelCenter(p.z);
      vec2 q = p.xy - center;
      float angle = atan(q.y, q.x);
      float radial = length(q);
      float hoopPhase = mod(p.z, 48.0) - 24.0;
      float hoopGlow = exp(-abs(hoopPhase) * 0.12);
      float beamA = exp(-pow(abs(atan(sin(angle - 0.72), cos(angle - 0.72))) * 5.2, 2.0));
      float beamB = exp(-pow(abs(atan(sin(angle + 1.36), cos(angle + 1.36))) * 4.5, 2.0));
      float beamPulse = 0.42 + 0.58 * pow(max(sin(p.z * 0.011 + 0.6), 0.0), 3.0);
      float inAir = exp(-radial * radial * 0.0065);
      float shafts = (beamA * 0.8 + beamB * 0.58) * beamPulse * inAir;
      glowAccum += (hoopGlow * 0.18 + shafts * 0.82) * stepLength * exp(-travel * 0.0038);

      vec3 dustGrid = p * vec3(1.5, 1.5, 0.62);
      vec3 dustCell = floor(dustGrid);
      vec3 dustLocal = fract(dustGrid) - 0.5;
      float dustSeed = hash31(dustCell);
      vec3 dustOffset = fract(vec3(dustSeed, dustSeed * 1.217 + 0.31, dustSeed * 1.731 + 0.67)) - 0.5;
      vec3 dustDelta = dustLocal - dustOffset * 0.56;
      float mote = exp(-dot(dustDelta, dustDelta) * 78.0) * smoothstep(0.82, 0.98, dustSeed);
      dustAccum += mote * inAir * stepLength * exp(-travel * 0.003) * 0.052;

      if (distanceToSurface < 0.028) {
        hit = true;
        hitPoint = p;
        break;
      }
      travel += stepLength;
      if (travel > FAR_CLIP) break;
    }

    vec3 color = vec3(0.0025, 0.007, 0.0055);
    float centerGlow = exp(-dot(uv, uv) * 8.0);
    color += vec3(0.014, 0.032, 0.021) * centerGlow;
    color += vec3(0.19, 0.34, 0.20) * glowAccum * 0.034;
    color += vec3(0.62, 0.82, 0.50) * dustAccum;

    if (hit) {
      color += shadeTunnel(hitPoint, rd, travel);
    } else {
      float distantFalloff = exp(-travel * 0.006);
      color += vec3(0.10, 0.19, 0.12) * centerGlow * distantFalloff;
    }

    float lens = 1.0 - smoothstep(0.42, 1.08, length(uv));
    color += vec3(0.012, 0.024, 0.015) * lens;
    color = color / (vec3(1.0) + color);
    color = pow(max(color, vec3(0.0)), vec3(0.92));
    return color;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
    vec3 color = renderTunnel(uv);
    outColor = vec4(color, 1.0);
  }`;

  function showFallback(message) {
    document.body.dataset.renderer = "fallback";
    if (renderState) renderState.textContent = "WEBGL / UNAVAILABLE";
    if (fallbackDetail) fallbackDetail.textContent = message;
    if (fallback) fallback.hidden = false;
    if (canvas) canvas.style.visibility = "hidden";
    window.bioTunnelReady = false;
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Unable to allocate WebGL shader.");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader) || "Unknown shader compilation error.";
      gl.deleteShader(shader);
      throw new Error(log);
    }
    return shader;
  }

  function createProgram(gl) {
    const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    if (!program) throw new Error("Unable to allocate WebGL program.");
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program) || "Unknown WebGL program link error.";
      gl.deleteProgram(program);
      throw new Error(log);
    }
    return program;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function semanticScaleAtZ(z) {
    const values = [0.72, 1.08, 0.96, 1.26, 1.48, 1.62, 1.14, 0.58];
    const phase = clamp((z / 1360) * 7, 0, 6.999);
    const index = Math.min(Math.floor(phase), 6);
    const t = clamp((phase - index - 0.18) / (0.82 - 0.18), 0, 1);
    const blend = t * t * (3 - 2 * t);
    return values[index] + (values[index + 1] - values[index]) * blend;
  }

  function normalize(vector) {
    const length = Math.hypot(vector[0], vector[1], vector[2]) || 1;
    return [vector[0] / length, vector[1] / length, vector[2] / length];
  }

  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function samplePath(z) {
    return [
      1.55 * Math.sin(z * 0.0031) + 0.58 * Math.sin(z * 0.0084 + 0.6),
      0.92 * Math.sin(z * 0.0026 + 1.1) + 0.34 * Math.cos(z * 0.0072),
      z
    ];
  }

  const ZONES = [
    {key:"chemistry",index:"01 / 08 — CHEMISTRY",title:"Chemistry",statement:"COMPOSITION / BONDS / TRANSFORMATION",description:"Before a living cell, there is a world of elements in relation. Chemistry describes the material grammar from which living systems are built.",depth:"CHEMISTRY / MATTER & MOLECULES"},
    {key:"physics",index:"02 / 08 — PHYSICS",title:"Physics",statement:"ENERGY / FORCE / FIELD / FLOW",description:"Matter moves, exchanges energy and responds to fields. Physics describes the conditions under which change becomes possible.",depth:"PHYSICS / ENERGY & ENVIRONMENT"},
    {key:"biology",index:"03 / 08 — BIOLOGY",title:"Biology",statement:"CELL / METABOLISM / ADAPTATION",description:"At a certain complexity, chemistry becomes a process that can sustain itself. Biology reveals living organisation from cell to ecosystem.",depth:"BIOLOGY / LIVING SYSTEMS"},
    {key:"mathematics",index:"04 / 08 — MATHEMATICS",title:"Mathematics",statement:"PATTERN / QUANTITY / MODEL / PROOF",description:"Mathematics gives relationships a language. Models help us measure, predict and test without confusing representation with reality.",depth:"MATHEMATICS / STRUCTURE & MODELS"},
    {key:"cybernetics",index:"05 / 08 — CYBERNETICS",title:"Cybernetics",statement:"SENSING / STATE / FEEDBACK / RESPONSE",description:"A system endures by sensing, comparing, responding and learning from feedback. Control must remain observable, bounded and safe.",depth:"CYBERNETICS / CONTROL & FEEDBACK"},
    {key:"technology",index:"06 / 08 — TECHNOLOGY",title:"Technology",statement:"HARDWARE / FIRMWARE / EDGE / INTEGRATION",description:"Technology gives ideas physical interfaces: electronics, embedded systems, firmware, Linux, networks, OT/IT, data and intelligent tools.",depth:"TECHNOLOGY / CYBER-PHYSICAL INTEGRATION"},
    {key:"metaphysics",index:"07 / 08 — METAPHYSICS",title:"Metaphysics",statement:"BEING / IDENTITY / CAUSALITY / MEANING",description:"Before drawing a boundary around a system, we ask what makes it one. Metaphysics examines being, knowledge, relations and the whole.",depth:"METAPHYSICS / FOUNDATIONS & MEANING"},
    {key:"cosmos",index:"08 / 08 — COSMOS",title:"Cosmos",statement:"LIFE / SYSTEMS / SCALE / FUTURE",description:"A cell belongs to a plant, a plant to an ecosystem, and every engineered environment to wider flows of energy, water, knowledge and people.",depth:"COSMOS / NESTED SYSTEMS"}
  ];

  function setZone(progress) {
    const index = Math.round(clamp(progress, 0, 1) * (ZONES.length - 1));
    const next = ZONES[index];
    if (document.body.dataset.zone === next.key) return;
    document.body.dataset.zone = next.key;
    document.body.dataset.chapter = String(index + 1);
    zoneIndex.textContent = next.index;
    zoneTitle.textContent = next.title + ".";
    zoneStatement.textContent = next.statement;
    zoneDescription.textContent = next.description;
    depthReadout.textContent = next.depth;
    document.dispatchEvent(new CustomEvent("bio:zone", {detail:{index,key:next.key,progress}}));
  }

  function boot() {
    if (!canvas || !journey) return;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false
    });
    if (!gl) {
      showFallback("WebGL 2 is not available in this browser or graphics context.");
      return;
    }

    let program;
    try {
      program = createProgram(gl);
    } catch (error) {
      showFallback("The 3D shader could not initialize: " + error.message);
      return;
    }

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.useProgram(program);
    const positionLocation = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const uniforms = Object.fromEntries([
      "uResolution", "uTime", "uCameraPosition",
      "uCameraRight", "uCameraUp", "uCameraForward", "uMaxSteps"
    ].map(name => [name, gl.getUniformLocation(program, name)]));
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const rendererName = debugInfo
      ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
    const softwareRenderer = /swiftshader|llvmpipe|softpipe|software/i.test(String(rendererName));
    const automatedRenderer = navigator.webdriver === true;
    const reducedQualityRenderer = softwareRenderer || automatedRenderer;
    const integratedGpu = /intel|uhd graphics|mali|powervr|adreno/i.test(String(rendererName));

    const stepBudget = automatedRenderer ? 10 : softwareRenderer ? 16 : integratedGpu ? 42 : 64;
    gl.uniform1i(uniforms.uMaxSteps, stepBudget);

    const cameraPosition = [0, 0, 0];
    const cameraRight = [1, 0, 0];
    const cameraUp = [0, 1, 0];
    const cameraForward = [0, 0, 1];
    let pixelRatio = 1;
    let progress = 0;
    let targetProgress = 0;
    let progressVelocity = 0;
    let frame = 0;
    let lastTelemetry = -1;
    let lastFrameTime = 0;
    let lastRenderTime = 0;
    const frameInterval = 1000 / (automatedRenderer ? 20 : softwareRenderer ? 24 : integratedGpu ? 45 : 60);
    let running = true;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const mobile = window.innerWidth < 760;
      pixelRatio = Math.min(window.devicePixelRatio || 1, mobile ? 1.0 : 1.25);
      const targetPixels = automatedRenderer ? 112000 : softwareRenderer ? 180000 : integratedGpu ? 1100000 : 1800000;
      const requestedPixels = width * height * pixelRatio * pixelRatio;
      if (requestedPixels > targetPixels) {
        pixelRatio *= Math.sqrt(targetPixels / requestedPixels);
      }
      const renderWidth = Math.max(1, Math.round(width * pixelRatio));
      const renderHeight = Math.max(1, Math.round(height * pixelRatio));
      if (canvas.width !== renderWidth || canvas.height !== renderHeight) {
        canvas.width = renderWidth;
        canvas.height = renderHeight;
      }
      gl.viewport(0, 0, renderWidth, renderHeight);
      gl.uniform2f(uniforms.uResolution, renderWidth, renderHeight);
    }

    function updateProgress() {
      const scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetProgress = clamp(window.scrollY / scrollRange, 0, 1);
      window.bioTunnelTargetProgress = targetProgress;
    }

    function updateTelemetry() {
      window.bioTunnelProgress = progress;
      setZone(progress);
      progressFill.style.width = (progress * 100).toFixed(2) + "%";
      const distance = Math.round(progress * TRAVEL_DISTANCE);
      if (distance !== lastTelemetry) {
        travelReadout.textContent = String(distance).padStart(4, "0");
        lastTelemetry = distance;
      }
      const hint = document.getElementById("scroll-hint");
      if (hint) hint.textContent = progress > 0.025 ? "SCROLL TO CONTINUE THE JOURNEY" : "SCROLL TO MOVE FORWARD";
    }

    function updateCamera() {
      const z = progress * TRAVEL_DISTANCE;
      const current = samplePath(z);
      const ahead = samplePath(z + 8.0);
      const forward = normalize([
        ahead[0] - current[0],
        ahead[1] - current[1],
        ahead[2] - current[2]
      ]);
      const worldUp = [0, 1, 0];
      const right = normalize(cross(worldUp, forward));
      const up = normalize(cross(forward, right));
      cameraPosition[0] = current[0];
      cameraPosition[1] = current[1];
      cameraPosition[2] = current[2];
      cameraRight.splice(0, 3, ...right);
      cameraUp.splice(0, 3, ...up);
      cameraForward.splice(0, 3, ...forward);
      gl.uniform3fv(uniforms.uCameraPosition, cameraPosition);
      gl.uniform3fv(uniforms.uCameraRight, cameraRight);
      gl.uniform3fv(uniforms.uCameraUp, cameraUp);
      gl.uniform3fv(uniforms.uCameraForward, cameraForward);
      window.dispatchEvent(new CustomEvent("bio:camera", {detail:{
        progress,
        position:[...cameraPosition],
        right:[...cameraRight],
        up:[...cameraUp],
        forward:[...cameraForward]
      }}));
    }

    function render(now) {
      if (!running) return;

      // Keep camera interpolation and HTML chapter projection on every display
      // refresh. Throttle only the expensive fragment-shader draw, not motion.
      const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 1 / 60;
      lastFrameTime = now;
      if (reducedMotion.matches) {
        progress = targetProgress;
        progressVelocity = 0;
      } else {
        // Exact critically damped spring: smooth acceleration and settling
        // without the abrupt first-order chase or overshoot on large scroll input.
        const omega = 5.8;
        const displacement = progress - targetProgress;
        const springTerm = progressVelocity + omega * displacement;
        const decay = Math.exp(-omega * dt);
        const nextProgress = targetProgress + (displacement + springTerm * dt) * decay;
        const nextVelocity = (progressVelocity - omega * springTerm * dt) * decay;
        progress = clamp(nextProgress, 0, 1);
        progressVelocity = progress === nextProgress ? nextVelocity : 0;

        if (Math.abs(targetProgress - progress) < 0.000035 && Math.abs(progressVelocity) < 0.00018) {
          progress = targetProgress;
          progressVelocity = 0;
        }
      }

      updateTelemetry();
      updateCamera();

      if (!lastRenderTime || now - lastRenderTime >= frameInterval) {
        lastRenderTime = now;
        gl.uniform1f(uniforms.uTime, reducedMotion.matches ? 0 : now * 0.001);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      frame = window.requestAnimationFrame(render);
    }

    function handleContextLost(event) {
      event.preventDefault();
      running = false;
      window.bioTunnelReady = false;
      if (frame) window.cancelAnimationFrame(frame);
      showFallback("The WebGL context was lost. Reload the page to restore the 3D tunnel.");
    }

    canvas.addEventListener("webglcontextlost", handleContextLost, false);
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pageshow", updateProgress);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        running = false;
        if (frame) window.cancelAnimationFrame(frame);
      } else if (!running && document.body.dataset.renderer !== "fallback") {
        running = true;
        lastFrameTime = 0;
        lastRenderTime = 0;
        frame = window.requestAnimationFrame(render);
      }
    });
    reducedMotion.addEventListener?.("change", () => {
      if (reducedMotion.matches) gl.uniform1f(uniforms.uTime, 0);
    });

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0.005, 0.012, 0.009, 1);
    resize();
    updateProgress();
    updateTelemetry();
    updateCamera();
    document.body.dataset.renderer = "webgl2";
    window.bioTunnelReady = true;
    window.bioTunnelSnapshot = () => ({
      renderer: document.body.dataset.renderer,
      progress,
      cameraPosition: [...cameraPosition],
      cameraRight: [...cameraRight],
      cameraUp: [...cameraUp],
      cameraForward: [...cameraForward],
      targetProgress,
      progressVelocity,
      cameraDamping: "critically-damped-spring/5.8",
      travelDistance: TRAVEL_DISTANCE,
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      webglVersion: gl.getParameter(gl.VERSION),
      rendererName,
      softwareRenderer,
      automatedRenderer,
      integratedGpu,
      stepBudget,
      semanticScale: semanticScaleAtZ(cameraPosition[2]),
      glError: gl.getError()
    });
    renderState.textContent = "WEBGL 2 / ACTIVE";
    frame = window.requestAnimationFrame(render);
  }

  try {
    boot();
  } catch (error) {
    showFallback("Renderer initialization failed: " + error.message);
    console.error("BIO-DIGITAL tunnel renderer failed:", error);
  }
})();