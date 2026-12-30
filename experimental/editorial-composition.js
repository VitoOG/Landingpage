(() => {
  "use strict";
  const root = document.getElementById("world-typography");
  if (!root) return;
  const chapters = [{"key":"mathematics","title":"Mathematics","eyebrow":"01 / THE LANGUAGE OF STRUCTURE","statement":"PATTERN / QUANTITY / RELATION / PROOF","opening":"Reality becomes legible when relationships can be described.","copy":"Algebra, geometry, calculus, linear algebra, statistics, probability, numerical methods and optimisation turn observation into explicit models. A model is an instrument, not the world. Its assumptions must remain visible and its predictions must be tested against measurement.","terms":["ALGEBRA & GEOMETRY","CALCULUS / LINEAR ALGEBRA","STATISTICS / PROBABILITY","NUMERICAL METHODS","OPTIMISATION / MODELLING"],"glyph":"∑","accent":"#d8bd78","motif":"lattice"},{"key":"physics","title":"Physics","eyebrow":"02 / THE LAWS OF THE PHYSICAL WORLD","statement":"ENERGY / FORCE / FIELD / FLOW","opening":"Matter moves, exchanges energy and responds to constraints.","copy":"Mechanics, thermodynamics, heat transfer, optics, photonics, electromagnetism and fluid mechanics describe how physical processes behave. Light, temperature, pressure, airflow and water movement are measurable boundary conditions for every engineered environment.","terms":["MECHANICS","THERMODYNAMICS / HEAT TRANSFER","OPTICS / PHOTONICS","ELECTROMAGNETISM","FLUID MECHANICS"],"glyph":"Δ","accent":"#72caff","motif":"wave"},{"key":"chemistry","title":"Chemistry","eyebrow":"03 / THE ORGANISATION OF MATTER","statement":"ELEMENTS / BONDS / REACTIONS / EQUILIBRIA","opening":"The behaviour of matter is written in its interactions.","copy":"Atomic and molecular structure, organic and inorganic chemistry, biochemistry, electrochemistry, redox reactions, solubility and acid-base equilibria explain material transformation. In cultivation, this becomes nutrient formulation, pH, electrical conductivity and root-zone availability.","terms":["ATOMIC / MOLECULAR STRUCTURE","ORGANIC / INORGANIC","BIOCHEMISTRY","ELECTROCHEMISTRY / REDOX","SOLUTIONS / pH / EC"],"glyph":"Au","accent":"#efb15d","motif":"molecule"},{"key":"biology","title":"Biology","eyebrow":"04 / THE ORGANISATION OF LIFE","statement":"CELL / METABOLISM / ADAPTATION / ECOLOGY","opening":"Life is a network of coupled processes, not a static object.","copy":"Cell biology, microbiology, plant physiology, photosynthesis, respiration, transpiration and metabolism explain how living organisms exchange matter and energy. Root-zone conditions, water relations, climate and crop steering shape the conditions in which a plant develops.","terms":["CELL BIOLOGY / MICROBIOLOGY","PLANT PHYSIOLOGY","PHOTOSYNTHESIS / METABOLISM","ROOT-ZONE / WATER RELATIONS","ECOLOGY / CROP STEERING"],"glyph":"BIO","accent":"#83d98a","motif":"leaf"},{"key":"metaphysics","title":"Metaphysics","eyebrow":"05 / THE QUESTION BENEATH THE MODEL","statement":"BEING / IDENTITY / CAUSALITY / MEANING","opening":"Before defining a system, ask what makes it one.","copy":"Ontology, epistemology, identity, boundaries, causality, time, emergence and relation examine what exists and how knowledge is justified. This reflective layer clarifies the assumptions beneath an architecture without replacing empirical evidence or scientific method.","terms":["ONTOLOGY","EPISTEMOLOGY","IDENTITY / BOUNDARIES","CAUSALITY / TIME","EMERGENCE / RELATION"],"glyph":"∞","accent":"#d99bc5","motif":"orbit"},{"key":"cybernetics","title":"Cybernetics","eyebrow":"06 / COMMUNICATION AND REGULATION","statement":"SENSING / STATE / FEEDBACK / RESPONSE","opening":"A system must observe the difference between state and intent.","copy":"Cybernetics studies communication, control and feedback in living, mechanical and computational systems. Measurements are validated, state is established, bounded responses are applied and outcomes are checked. Deterministic control, observability and independent safety mechanisms matter at the physical boundary.","terms":["CONTROL THEORY","FEEDBACK / STATE MACHINES","SYSTEM IDENTIFICATION","SIGNAL PROCESSING","OBSERVABILITY / RESILIENCE"],"glyph":"↻","accent":"#d0df7a","motif":"feedback"},{"key":"computer-science","title":"Computer Science","eyebrow":"07 / FORMAL METHODS EXECUTED","statement":"ALGORITHMS / DATA / COMPUTATION / COMPLEXITY","opening":"A procedure becomes useful when its behaviour is explicit.","copy":"Algorithms, data structures, formal logic, operating systems, concurrency, databases, networking and distributed systems provide the foundations for reliable computation. Correctness, complexity and reproducibility connect abstract procedures to executable systems.","terms":["ALGORITHMS / DATA STRUCTURES","FORMAL METHODS","OPERATING SYSTEMS","DATABASES / NETWORKING","DISTRIBUTED SYSTEMS"],"glyph":"λ","accent":"#a5b7ff","motif":"algorithm"},{"key":"it","title":"IT","eyebrow":"08 / INFORMATION TECHNOLOGY","statement":"INFRASTRUCTURE / NETWORKS / SERVICES / DATA","opening":"Computation needs an operational environment.","copy":"Linux systems, networks, identity, storage, virtualisation, services, APIs, databases and observability form the operational substrate. Local-first architecture, explicit configuration, backups, access boundaries and recoverability keep infrastructure understandable and maintainable.","terms":["LINUX / SYSTEMS","NETWORKING / IDENTITY","STORAGE / BACKUP","APIs / SERVICES","OBSERVABILITY / OPERATIONS"],"glyph":"IT","accent":"#8ac9c0","motif":"network"},{"key":"cryptography-web3-digital-twin","title":"Cryptography / Web3 / Digital Twin","eyebrow":"09 / TRUST, OWNERSHIP AND REPRESENTATION","statement":"CRYPTOGRAPHY / DISTRIBUTED TRUST / DIGITAL MODELS","opening":"A digital representation is only as trustworthy as its provenance.","copy":"Applied cryptography, hashes, signatures, key management, distributed ledgers, Web3 protocols and digital twins address integrity, provenance and shared state. Security assumptions, custody, consistency and the relationship between a model and its physical counterpart must remain explicit.","terms":["HASHES / DIGITAL SIGNATURES","KEY MANAGEMENT","DISTRIBUTED LEDGERS","WEB3 PROTOCOLS","DIGITAL TWIN / PROVENANCE"],"glyph":"⌘","accent":"#c3a6ff","motif":"cipher"},{"key":"ai-ml","title":"AI / ML","eyebrow":"10 / LEARNING AND INFERENCE","statement":"DATA / TRAINING / EVALUATION / INFERENCE","opening":"A model learns patterns; engineering defines its boundaries.","copy":"Statistical learning, neural networks, training, validation, testing, inference, retrieval and model evaluation turn data into bounded estimates and recommendations. Models require provenance, measurable performance, drift monitoring and rollback. AI analyses and advises; it does not bypass deterministic control or safety boundaries.","terms":["STATISTICAL LEARNING","NEURAL NETWORKS","TRAIN / VALIDATE / TEST","INFERENCE / RETRIEVAL","EVALUATION / ROLLBACK"],"glyph":"AI","accent":"#b0a1ff","motif":"neural"},{"key":"runtime","title":"Runtime","eyebrow":"11 / EXECUTION IN A LIVE ENVIRONMENT","statement":"PROCESS / STATE / SCHEDULING / RECOVERY","opening":"Software architecture is proven by what happens at runtime.","copy":"Processes, scheduling, memory, configuration, interfaces, queues, telemetry, logging, health checks and recovery govern actual execution. Runtime state must be observable. Versioning, deterministic startup, fault isolation and rollback turn deployment into a controlled process.","terms":["PROCESSES / SCHEDULING","MEMORY / RESOURCES","STATE / CONFIGURATION","LOGGING / TELEMETRY","RECOVERY / ROLLBACK"],"glyph":"RUN","accent":"#8db6ce","motif":"pulse"},{"key":"embedded-ot","title":"Embedded / OT","eyebrow":"12 / COMPUTATION AT THE PHYSICAL BOUNDARY","statement":"MCU / FIRMWARE / SENSORS / ACTUATORS","opening":"The physical world does not wait for an unreliable software loop.","copy":"Microcontrollers, firmware, real-time I/O, sensors, actuators, industrial controllers and field networks connect computation to equipment. Watchdogs, signal validation, electrical isolation, fault states and explicit safety interlocks constrain physical action.","terms":["MICROCONTROLLERS","FIRMWARE / REAL-TIME I/O","SENSORS / ACTUATORS","PLC / FIELD NETWORKS","WATCHDOGS / SAFETY"],"glyph":"µC","accent":"#e2b16b","motif":"circuit"},{"key":"iot-automation","title":"IoT / Automation","eyebrow":"13 / CONNECTED DEVICES AND CONTROL","statement":"SENSORS / TELEMETRY / ORCHESTRATION","opening":"A connected device is useful when its state can be trusted.","copy":"Industrial IoT, device identity, telemetry, gateways, protocols, event pipelines and automation connect distributed equipment. Reliable orchestration requires validated measurements, explicit ownership of control, bounded commands, offline behaviour and traceable events.","terms":["DEVICE IDENTITY","MQTT / INDUSTRIAL PROTOCOLS","GATEWAYS / EDGE","TELEMETRY / EVENTS","AUTOMATION / ORCHESTRATION"],"glyph":"IoT","accent":"#83cdb7","motif":"mesh"},{"key":"cps","title":"CPS","eyebrow":"14 / CYBER-PHYSICAL SYSTEMS","statement":"SENSORS → STATE → CONTROL → SAFETY → ACTUATORS","opening":"The system is the verified relationship between code and physics.","copy":"CPS integrates sensing, validation, state estimation, deterministic controllers, safety mechanisms, actuators and feedback around a physical process. Hardware, firmware, OT, Linux, networks, data and software must agree on interfaces, timing, ownership and failure states.","terms":["SYSTEM BOUNDARIES","STATE ESTIMATION","DETERMINISTIC CONTROL","SAFETY / INTERLOCKS","INTEGRATION / VERIFICATION"],"glyph":"CPS","accent":"#d3d97d","motif":"coupled"},{"key":"cea-applications","title":"CEA Applications","eyebrow":"15 / CONTROLLED-ENVIRONMENT AGRICULTURE","statement":"LIGHT / CLIMATE / WATER / NUTRIENTS / PLANT","opening":"Engineering meets a living process that continues to change.","copy":"CEA connects plant physiology with climate, light, water, nutrient delivery, root-zone conditions, sensing, dosing, embedded control and edge infrastructure. The application is the integrated growing environment: biological processes remain central, while engineering makes conditions measurable, controllable and verifiable.","terms":["PLANT PHYSIOLOGY / CROP STEERING","PPFD / LIGHT / CLIMATE","WATER / NUTRIENT DELIVERY","SENSING / DOSING / CONTROL","CEA / AGTECH / CPBS"],"glyph":"CEA","accent":"#8dd17b","motif":"leaf"},{"key":"appsec-secops","title":"AppSec / SecOps","eyebrow":"16 / SECURITY ENGINEERING AND OPERATIONS","statement":"THREAT MODEL / ASSURANCE / DETECTION / RESPONSE","opening":"Trust is maintained through evidence, isolation and recovery.","copy":"Application security, secure development, identity and access control, secrets management, hardening, monitoring, incident response and operational security protect the software and infrastructure lifecycle. Security controls must be testable, observable and proportionate to demonstrated risk and impact.","terms":["THREAT MODELLING","SECURE DESIGN / CODE","IDENTITY / SECRETS","MONITORING / DETECTION","INCIDENT RESPONSE / RECOVERY"],"glyph":"SEC","accent":"#e19b8b","motif":"shield"}];
  const ns = "http://www.w3.org/2000/svg";
  const positions = [
    {x:-78,y:52,ex:-92,ey:38,rx:-8,ry:24,rz:-5},
    {x:74,y:48,ex:88,ey:32,rx:7,ry:-22,rz:4},
    {x:-26,y:18,ex:-78,ey:12,rx:6,ry:17,rz:-3},
    {x:60,y:4,ex:80,ey:8,rx:-5,ry:-18,rz:5},
    {x:-64,y:-24,ex:-84,ey:-22,rx:4,ry:20,rz:-4},
    {x:62,y:-44,ex:86,ey:-48,rx:-6,ry:-20,rz:3},
    {x:-92,y:2,ex:-110,ey:14,rx:8,ry:28,rz:-7},
    {x:93,y:-12,ex:112,ey:-20,rx:-9,ry:-26,rz:6},
    {x:-72,y:-42,ex:-88,ey:-52,rx:6,ry:18,rz:-3},
    {x:76,y:-49,ex:94,ey:-54,rx:-5,ry:-18,rz:4},
    {x:4,y:42,ex:12,ey:58,rx:9,ry:6,rz:2},
    {x:4,y:-53,ex:-4,ey:-67,rx:-8,ry:-8,rz:-2}
  ];

  function node(tag,className,text) {
    const el = document.createElement(tag);
    el.className = className;
    if (text !== undefined) el.textContent = text;
    el.dataset.spatialFragment = "";
    return el;
  }
  function place(el,p,scale=1,localZ=0) {
    Object.entries({x:p.x,y:p.y,entryX:p.ex,entryY:p.ey,rx:p.rx,ry:p.ry,rz:p.rz,scale,localZ}).forEach(([k,v])=>el.dataset[k]=String(v));
    return el;
  }
  function positionFor(stageIndex,slot) {
    const source=positions[slot];
    const mirror=stageIndex%2===0?1:-1;
    const angle=[-0.14,0.10,0.19,-0.08][stageIndex%4];
    const cos=Math.cos(angle), sin=Math.sin(angle);
    const rotate=(x,y)=>[x*cos-y*sin,x*sin+y*cos];
    const [x,y]=rotate(source.x*mirror,source.y);
    const [ex,ey]=rotate(source.ex*mirror,source.ey);
    return {
      x:x+(stageIndex%3-1)*3, y:y+(stageIndex%4-1.5)*2,
      ex,ey,rx:source.rx+(stageIndex%3-1)*3,
      ry:source.ry+mirror*stageIndex%4*2, rz:source.rz+angle*18
    };
  }

  function addOrbit(stage,chapter) {
    const svg=document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 360 260");
    svg.setAttribute("aria-hidden","true");
    svg.classList.add("spatial-orbit");
    svg.dataset.spatialFragment="";
    Object.assign(svg.dataset,{x:"0",y:"-2",entryX:"0",entryY:"-72",rx:"-16",ry:"12",rz:"0",scale:"0.92",localZ:"-12"});
    const common=[
      ["ellipse",{cx:"180",cy:"130",rx:"132",ry:"78",transform:"rotate(-24 180 130)"}],
      ["ellipse",{cx:"180",cy:"130",rx:"132",ry:"78",transform:"rotate(24 180 130)"}],
      ["ellipse",{cx:"180",cy:"130",rx:"92",ry:"52"}]
    ];
    const motifs={
      lattice:[["path",{d:"M28 32H332V228H28ZM28 32 332 228M332 32 28 228M180 32V228M28 130H332"}]],
      wave:[["path",{d:"M12 130C38 38 64 38 90 130S142 222 168 130 220 38 246 130 298 222 324 130"}],["path",{d:"M12 170C38 78 64 78 90 170S142 262 168 170 220 78 246 170 298 262 324 170"}]],
      molecule:[["path",{d:"M180 130 78 64 68 194 238 206 284 72 180 130M78 64 284 72"}],["circle",{cx:"180",cy:"130",r:"12",class:"orbit-node"}],["circle",{cx:"78",cy:"64",r:"7",class:"orbit-node"}],["circle",{cx:"68",cy:"194",r:"7",class:"orbit-node"}],["circle",{cx:"238",cy:"206",r:"7",class:"orbit-node"}],["circle",{cx:"284",cy:"72",r:"7",class:"orbit-node"}]],
      leaf:[["path",{d:"M180 232C62 184 48 76 180 28 312 76 298 184 180 232Z"}],["path",{d:"M180 232Q176 128 180 28M178 174 104 104M180 142 254 92M178 198 116 156M180 110 226 66"}]],
      orbit:[["ellipse",{cx:"180",cy:"130",rx:"150",ry:"42",transform:"rotate(-38 180 130)"}],["ellipse",{cx:"180",cy:"130",rx:"150",ry:"42",transform:"rotate(38 180 130)"}],["circle",{cx:"180",cy:"130",r:"12",class:"orbit-node"}]],
      feedback:[["path",{d:"M180 22A108 108 0 0 1 286 130M286 130 262 112M286 130 264 150M180 238A108 108 0 0 1 74 130M74 130 96 110M74 130 96 150"}]],
      algorithm:[["path",{d:"M48 54H312V206H48ZM48 54 180 130 312 54M48 206 180 130 312 206M180 54V206"}]],
      network:[["path",{d:"M60 58 180 32 300 58 324 178 180 228 36 178Z M60 58 180 228M300 58 36 178M180 32V228"}]],
      cipher:[["path",{d:"M42 42H318V218H42ZM42 42 318 218M318 42 42 218M90 42V218M180 42V218M270 42V218M42 100H318M42 160H318"}]],
      neural:[["path",{d:"M54 68 154 42 286 68M54 68 154 130 286 68M54 192 154 130 286 192M54 192 154 218 286 192M154 42V218"}],["circle",{cx:"54",cy:"68",r:"7",class:"orbit-node"}],["circle",{cx:"54",cy:"192",r:"7",class:"orbit-node"}],["circle",{cx:"154",cy:"42",r:"7",class:"orbit-node"}],["circle",{cx:"154",cy:"130",r:"10",class:"orbit-node"}],["circle",{cx:"154",cy:"218",r:"7",class:"orbit-node"}],["circle",{cx:"286",cy:"68",r:"7",class:"orbit-node"}],["circle",{cx:"286",cy:"192",r:"7",class:"orbit-node"}]],
      pulse:[["path",{d:"M18 132H88L116 76 158 188 202 102 232 132H342"}]],
      circuit:[["path",{d:"M42 42H124V92H236V42H318M42 218H124V168H236V218H318M42 42V218M318 42V218M124 92V168M236 92V168"}]],
      mesh:[["path",{d:"M36 64 104 28 180 64 256 28 324 64M36 130 104 94 180 130 256 94 324 130M36 196 104 160 180 196 256 160 324 196M104 28V160M180 64V196M256 28V160"}]],
      coupled:[["path",{d:"M40 130C40 50 130 32 180 88 230 32 320 50 320 130 320 210 230 228 180 172 130 228 40 210 40 130Z"}],["circle",{cx:"180",cy:"130",r:"22",class:"orbit-node"}]],
      shield:[["path",{d:"M180 24 294 66V132C294 190 246 222 180 242 114 222 66 190 66 132V66Z"}],["path",{d:"M132 132 166 166 232 94"}]]
    };
    const shapes=[...common,...(motifs[chapter.motif]||motifs.orbit)];
    shapes.push(["circle",{cx:"180",cy:"130",r:"4",class:"orbit-node"}]);
    shapes.forEach(([tag,attrs])=>{
      const shape=document.createElementNS(ns,tag);
      Object.entries(attrs).forEach(([k,v])=>shape.setAttribute(k,v));
      svg.appendChild(shape);
    });
    svg.dataset.motif=chapter.motif;
    stage.appendChild(svg);
  }

  chapters.forEach((chapter,index)=>{
    const stage=document.createElement("section");
    stage.className="world-stage";
    stage.dataset.stage=chapter.key;
    stage.dataset.layout=String(index%4);
    stage.setAttribute("aria-label",`${String(index+1).padStart(2,"0")} ${chapter.title}`);
    stage.setAttribute("aria-hidden","true");
    stage.inert=true;
    stage.style.setProperty("--stage-accent",chapter.accent);
    const side=index%2===0?-1:1;
    const p=positionFor;

    stage.appendChild(place(node("span","spatial-fragment spatial-index",`${String(index+1).padStart(2,"0")} / 16`),p(index,0),0.84,-4));
    stage.appendChild(place(node("span","spatial-fragment spatial-eyebrow",chapter.eyebrow),p(index,1),0.78,4));
    const title=node("h2","spatial-fragment spatial-title",chapter.title);
    if(chapter.title.length>20) title.dataset.long="true";
    stage.appendChild(place(title,p(index,2),1.0,0));
    stage.appendChild(place(node("p","spatial-fragment spatial-statement",chapter.statement),p(index,3),0.82,3));
    stage.appendChild(place(node("p","spatial-fragment spatial-opening",chapter.opening),p(index,4),0.92,-3));
    stage.appendChild(place(node("p","spatial-fragment spatial-copy",chapter.copy),p(index,5),0.78,6));
    stage.appendChild(place(node("span","spatial-fragment spatial-mark",chapter.glyph),p(index,11),0.9,-8));
    addOrbit(stage,chapter);

    chapter.terms.forEach((term,termIndex)=>{
      const pos=p(index,6+termIndex);
      const item=node("span","spatial-fragment spatial-term",term);
      const scale=termIndex%2===0?0.76:0.72;
      stage.appendChild(place(item,pos,scale,termIndex%2?7:-6));
    });
    if(chapter.key==="cea-applications"){
      const action=node("a","spatial-fragment spatial-action","EXPLORE ENGINEERING SERVICES ↗");
      action.href="../services/";
      action.dataset.entryX=String(side*76); action.dataset.entryY="-54";
      Object.assign(action.dataset,{x:String(side*54),y:"-42",rx:"0",ry:String(side*-20),rz:"0",scale:"0.8",localZ:"0"});
      stage.appendChild(action);
    }
    root.appendChild(stage);
  });

  document.documentElement.classList.add("spatial-typography-ready");
  window.bioSpatialContentReady=true;
})();
