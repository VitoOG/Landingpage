(() => {
  "use strict";
  const root = document.getElementById("world-typography");
  if (!root) return;
  const chapters = [{"key":"mathematics","title":"Mathematics","eyebrow":"01 / THE LANGUAGE OF STRUCTURE","statement":"PATTERN / QUANTITY / RELATION / PROOF","opening":"Reality becomes legible when relationships can be described.","copy":"Algebra, geometry, calculus, linear algebra, statistics, probability, numerical methods and optimisation turn observation into explicit models. A model is an instrument, not the world. Its assumptions must remain visible and its predictions must be tested against measurement.","terms":["ALGEBRA & GEOMETRY","CALCULUS / LINEAR ALGEBRA","STATISTICS / PROBABILITY","NUMERICAL METHODS","OPTIMISATION / MODELLING"],"glyph":"∑","accent":"#d8bd78","motif":"lattice","fieldLabel":"MATHEMATICAL NOTATION","notation":"∫ f(x) dx\n∇ · F = 0\nA x = b\nP(A | B)\nlimₓ→ₐ f(x)","symbols":"∑∫∂∇∞λπθμσ√∈∀∃"},{"key":"physics","title":"Physics","eyebrow":"02 / THE LAWS OF THE PHYSICAL WORLD","statement":"ENERGY / FORCE / FIELD / FLOW","opening":"Matter moves, exchanges energy and responds to constraints.","copy":"Mechanics, thermodynamics, heat transfer, optics, photonics, electromagnetism and fluid mechanics describe how physical processes behave. Light, temperature, pressure, airflow and water movement are measurable boundary conditions for every engineered environment.","terms":["MECHANICS","THERMODYNAMICS / HEAT TRANSFER","OPTICS / PHOTONICS","ELECTROMAGNETISM","FLUID MECHANICS"],"glyph":"Δ","accent":"#72caff","motif":"wave","fieldLabel":"PHYSICAL LAWS","notation":"F = m · a\nE = m c²\n∇ × E = −∂B/∂t\nQ = m c ΔT\np = ρ · v","symbols":"ΔΩλμνħφψ∇∂⊥≈≠"},{"key":"chemistry","title":"Chemistry","eyebrow":"03 / THE ORGANISATION OF MATTER","statement":"ELEMENTS / BONDS / REACTIONS / EQUILIBRIA","opening":"The behaviour of matter is written in its interactions.","copy":"Atomic and molecular structure, organic and inorganic chemistry, biochemistry, electrochemistry, redox reactions, solubility and acid-base equilibria explain material transformation. In cultivation, this becomes nutrient formulation, pH, electrical conductivity and root-zone availability.","terms":["ATOMIC / MOLECULAR STRUCTURE","ORGANIC / INORGANIC","BIOCHEMISTRY","ELECTROCHEMISTRY / REDOX","SOLUTIONS / pH / EC"],"glyph":"Au","accent":"#efb15d","motif":"molecule","fieldLabel":"MOLECULAR STRUCTURE","notation":"H₂O · CO₂ · NH₃\npH = −log₁₀[H⁺]\nΔG = ΔH − TΔS\nFe²⁺ ⇌ Fe³⁺ + e⁻\nC₆H₁₂O₆","symbols":"H₂OCO₂NH₃NaClFe²⁺NO₃⁻⇌→"},{"key":"biology","title":"Biology","eyebrow":"04 / THE ORGANISATION OF LIFE","statement":"CELL / METABOLISM / ADAPTATION / ECOLOGY","opening":"Life is a network of coupled processes, not a static object.","copy":"Cell biology, microbiology, plant physiology, photosynthesis, respiration, transpiration and metabolism explain how living organisms exchange matter and energy. Root-zone conditions, water relations, climate and crop steering shape the conditions in which a plant develops.","terms":["CELL BIOLOGY / MICROBIOLOGY","PLANT PHYSIOLOGY","PHOTOSYNTHESIS / METABOLISM","ROOT-ZONE / WATER RELATIONS","ECOLOGY / CROP STEERING"],"glyph":"DNA","accent":"#83d98a","motif":"leaf","fieldLabel":"BIOLOGICAL PROCESSES","notation":"ATP → ADP + Pᵢ\n6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂\nDNA → RNA → Protein\nΨw = Ψs + Ψp","symbols":"ATPDNARNAΨwΨsΨpCO₂O₂"},{"key":"metaphysics","title":"Metaphysics","eyebrow":"05 / THE QUESTION BENEATH THE MODEL","statement":"BEING / IDENTITY / CAUSALITY / MEANING","opening":"Before defining a system, ask what makes it one.","copy":"Ontology, epistemology, identity, boundaries, causality, time, emergence and relation examine what exists and how knowledge is justified. This reflective layer clarifies the assumptions beneath an architecture without replacing empirical evidence or scientific method.","terms":["ONTOLOGY","EPISTEMOLOGY","IDENTITY / BOUNDARIES","CAUSALITY / TIME","EMERGENCE / RELATION"],"glyph":"λόγος","accent":"#d99bc5","motif":"orbit","fieldLabel":"CONCEPTUAL VOCABULARY","notation":"οὐσία  /  being\nλόγος  /  reason\nαἰτία  /  causality\nχρόνος / time\nὄντως  /  actuality","symbols":"λόγοςοὐσίααἰτίαχρόνοςφύσιςὄν"},{"key":"cybernetics","title":"Cybernetics","eyebrow":"06 / COMMUNICATION AND REGULATION","statement":"SENSING / STATE / FEEDBACK / RESPONSE","opening":"A system must observe the difference between state and intent.","copy":"Cybernetics studies communication, control and feedback in living, mechanical and computational systems. Measurements are validated, state is established, bounded responses are applied and outcomes are checked. Deterministic control, observability and independent safety mechanisms matter at the physical boundary.","terms":["CONTROL THEORY","FEEDBACK / STATE MACHINES","SYSTEM IDENTIFICATION","SIGNAL PROCESSING","OBSERVABILITY / RESILIENCE"],"glyph":"↻","accent":"#d0df7a","motif":"feedback","fieldLabel":"FEEDBACK & CONTROL","notation":"INPUT → STATE\nSTATE → CONTROL\nCONTROL → OUTPUT\nΔe(t) = r(t) − y(t)\nG(s) = Y(s) / U(s)","symbols":"ΣΔ∑e(t)r(t)y(t)↻→←"},{"key":"computer-science","title":"Computer Science","eyebrow":"07 / FORMAL METHODS EXECUTED","statement":"ALGORITHMS / DATA / COMPUTATION / COMPLEXITY","opening":"A procedure becomes useful when its behaviour is explicit.","copy":"Algorithms, data structures, formal logic, operating systems, concurrency, databases, networking and distributed systems provide the foundations for reliable computation. Correctness, complexity and reproducibility connect abstract procedures to executable systems.","terms":["ALGORITHMS / DATA STRUCTURES","FORMAL METHODS","OPERATING SYSTEMS","DATABASES / NETWORKING","DISTRIBUTED SYSTEMS"],"glyph":"λ","accent":"#a5b7ff","motif":"algorithm","fieldLabel":"COMPUTATIONAL STRUCTURE","notation":"λx . f(x)\nT(n) ∈ O(n log n)\nS = (Q, Σ, δ, q₀)\n∀x ∈ D : P(x)\n0x7F  /  0xFF","symbols":"λ→∴∀∃⊢⊨∧∨¬∅"},{"key":"it","title":"IT","eyebrow":"08 / INFORMATION TECHNOLOGY","statement":"INFRASTRUCTURE / NETWORKS / SERVICES / DATA","opening":"Computation needs an operational environment.","copy":"Linux systems, networks, identity, storage, virtualisation, services, APIs, databases and observability form the operational substrate. Local-first architecture, explicit configuration, backups, access boundaries and recoverability keep infrastructure understandable and maintainable.","terms":["LINUX / SYSTEMS","NETWORKING / IDENTITY","STORAGE / BACKUP","APIs / SERVICES","OBSERVABILITY / OPERATIONS"],"glyph":"/etc","accent":"#8ac9c0","motif":"network","fieldLabel":"SYSTEMS & INFRASTRUCTURE","notation":"/etc  /  /var  /  /dev\nPID → process state\nTCP · UDP · DNS\nREAD → WRITE → SYNC\nBACKUP → VERIFY → RESTORE","symbols":"rootusrbinetcsysdevvarproc"},{"key":"cryptography-web3-digital-twin","title":"Cryptography / Web3 / Digital Twin","eyebrow":"09 / TRUST, OWNERSHIP AND REPRESENTATION","statement":"CRYPTOGRAPHY / DISTRIBUTED TRUST / DIGITAL MODELS","opening":"A digital representation is only as trustworthy as its provenance.","copy":"Applied cryptography, hashes, signatures, key management, distributed ledgers, Web3 protocols and digital twins address integrity, provenance and shared state. Security assumptions, custody, consistency and the relationship between a model and its physical counterpart must remain explicit.","terms":["HASHES / DIGITAL SIGNATURES","KEY MANAGEMENT","DISTRIBUTED LEDGERS","WEB3 PROTOCOLS","DIGITAL TWIN / PROVENANCE"],"glyph":"H(x)","accent":"#c3a6ff","motif":"cipher","fieldLabel":"CRYPTOGRAPHIC PRIMITIVES","notation":"h = H(message)\nsig = Sign(sk, m)\nVerify(pk, m, sig)\nKDF(secret, salt)\nMODEL ⇄ PHYSICAL STATE","symbols":"₀₁₀₁H(x)∥⊕⊗κσₚₖₛₖ"},{"key":"ai-ml","title":"AI / ML","eyebrow":"10 / LEARNING AND INFERENCE","statement":"DATA / TRAINING / EVALUATION / INFERENCE","opening":"A model learns patterns; engineering defines its boundaries.","copy":"Statistical learning, neural networks, training, validation, testing, inference, retrieval and model evaluation turn data into bounded estimates and recommendations. Models require provenance, measurable performance, drift monitoring and rollback. AI analyses and advises; it does not bypass deterministic control or safety boundaries.","terms":["STATISTICAL LEARNING","NEURAL NETWORKS","TRAIN / VALIDATE / TEST","INFERENCE / RETRIEVAL","EVALUATION / ROLLBACK"],"glyph":"fθ","accent":"#b0a1ff","motif":"neural","fieldLabel":"LEARNING & INFERENCE","notation":"x → fθ(x) → ŷ\nL(θ) = Σ ℓ(y, ŷ)\nTRAIN → VALIDATE → TEST\nINFERENCE ≠ CONTROL\nDATA → EVIDENCE → ADVICE","symbols":"fθxyŷ∇θL(x)∑∂"},{"key":"runtime","title":"Runtime","eyebrow":"11 / EXECUTION IN A LIVE ENVIRONMENT","statement":"PROCESS / STATE / SCHEDULING / RECOVERY","opening":"Software architecture is proven by what happens at runtime.","copy":"Processes, scheduling, memory, configuration, interfaces, queues, telemetry, logging, health checks and recovery govern actual execution. Runtime state must be observable. Versioning, deterministic startup, fault isolation and rollback turn deployment into a controlled process.","terms":["PROCESSES / SCHEDULING","MEMORY / RESOURCES","STATE / CONFIGURATION","LOGGING / TELEMETRY","RECOVERY / ROLLBACK"],"glyph":"RUN","accent":"#8db6ce","motif":"pulse","fieldLabel":"EXECUTION STATE","notation":"PID  /  TID  /  EXIT\nCPU · MEM · IO\nREADY → RUN → BLOCK\nHEALTH → FAULT → RECOVER\nBOOT → VERIFY → COMMIT","symbols":"PIDTIDCPU_MEM_IO0x00SIGTERM"},{"key":"embedded-ot","title":"Embedded / OT","eyebrow":"12 / COMPUTATION AT THE PHYSICAL BOUNDARY","statement":"MCU / FIRMWARE / SENSORS / ACTUATORS","opening":"The physical world does not wait for an unreliable software loop.","copy":"Microcontrollers, firmware, real-time I/O, sensors, actuators, industrial controllers and field networks connect computation to equipment. Watchdogs, signal validation, electrical isolation, fault states and explicit safety interlocks constrain physical action.","terms":["MICROCONTROLLERS","FIRMWARE / REAL-TIME I/O","SENSORS / ACTUATORS","PLC / FIELD NETWORKS","WATCHDOGS / SAFETY"],"glyph":"µC","accent":"#e2b16b","motif":"circuit","fieldLabel":"FIRMWARE & SIGNALS","notation":"ADC → VALIDATE → STATE\nGPIO · PWM · I²C · SPI\nISR / WATCHDOG / RTC\nFAULT → SAFE STATE\nSENSOR ≠ ACTUATOR","symbols":"µCADCISRGPIOPWMI²CSPIΩ"},{"key":"iot-automation","title":"IoT / Automation","eyebrow":"13 / CONNECTED DEVICES AND CONTROL","statement":"SENSORS / TELEMETRY / ORCHESTRATION","opening":"A connected device is useful when its state can be trusted.","copy":"Industrial IoT, device identity, telemetry, gateways, protocols, event pipelines and automation connect distributed equipment. Reliable orchestration requires validated measurements, explicit ownership of control, bounded commands, offline behaviour and traceable events.","terms":["DEVICE IDENTITY","MQTT / INDUSTRIAL PROTOCOLS","GATEWAYS / EDGE","TELEMETRY / EVENTS","AUTOMATION / ORCHESTRATION"],"glyph":"MQTT","accent":"#83cdb7","motif":"mesh","fieldLabel":"CONNECTED SYSTEMS","notation":"PUBLISH → BROKER → SUBSCRIBE\nQoS 0 / 1 / 2\nDEVICE → GATEWAY → EDGE\nEVENT → VALIDATE → ROUTE\nOFFLINE → BUFFER → SYNC","symbols":"MQTTPUBSUBQoSJSONTLS→↔"},{"key":"cps","title":"CPS","eyebrow":"14 / CYBER-PHYSICAL SYSTEMS","statement":"SENSORS → STATE → CONTROL → SAFETY → ACTUATORS","opening":"The system is the verified relationship between code and physics.","copy":"CPS integrates sensing, validation, state estimation, deterministic controllers, safety mechanisms, actuators and feedback around a physical process. Hardware, firmware, OT, Linux, networks, data and software must agree on interfaces, timing, ownership and failure states.","terms":["SYSTEM BOUNDARIES","STATE ESTIMATION","DETERMINISTIC CONTROL","SAFETY / INTERLOCKS","INTEGRATION / VERIFICATION"],"glyph":"CPS","accent":"#d3d97d","motif":"coupled","fieldLabel":"CYBER-PHYSICAL LOOP","notation":"SENSOR → VALIDATION\n→ STATE → CONTROLLER\n→ SAFETY → ACTUATOR\n→ PHYSICAL PROCESS\nAI / LLM = ADVISORY ONLY","symbols":"SENSORSTATECONTROLSAFETYIO↔"},{"key":"cea-applications","title":"CEA Applications","eyebrow":"15 / CONTROLLED-ENVIRONMENT AGRICULTURE","statement":"LIGHT / CLIMATE / WATER / NUTRIENTS / PLANT","opening":"Engineering meets a living process that continues to change.","copy":"CEA connects plant physiology with climate, light, water, nutrient delivery, root-zone conditions, sensing, dosing, embedded control and edge infrastructure. The application is the integrated growing environment: biological processes remain central, while engineering makes conditions measurable, controllable and verifiable.","terms":["PLANT PHYSIOLOGY / CROP STEERING","PPFD / LIGHT / CLIMATE","WATER / NUTRIENT DELIVERY","SENSING / DOSING / CONTROL","CEA / AGTECH / CPBS"],"glyph":"CEA","accent":"#8dd17b","motif":"leaf","fieldLabel":"CONTROLLED ENVIRONMENT","notation":"PPFD · DLI · VPD\npH · EC · TDS · DO\nAIR → LEAF → ROOT ZONE\nSENSE → VALIDATE → DOSE\nBIOLOGY + DETERMINISTIC CONTROL","symbols":"PPFDDLIVPDpHECTDSH₂OCO₂"},{"key":"appsec-secops","title":"AppSec / SecOps","eyebrow":"16 / SECURITY ENGINEERING AND OPERATIONS","statement":"THREAT MODEL / ASSURANCE / DETECTION / RESPONSE","opening":"Trust is maintained through evidence, isolation and recovery.","copy":"Application security, secure development, identity and access control, secrets management, hardening, monitoring, incident response and operational security protect the software and infrastructure lifecycle. Security controls must be testable, observable and proportionate to demonstrated risk and impact.","terms":["THREAT MODELLING","SECURE DESIGN / CODE","IDENTITY / SECRETS","MONITORING / DETECTION","INCIDENT RESPONSE / RECOVERY"],"glyph":"SEC","accent":"#e19b8b","motif":"shield","fieldLabel":"SECURITY OPERATIONS","notation":"ASSET → THREAT → CONTROL\nIOC · TTP · CVE · SBOM\nDETECT → TRIAGE → ISOLATE\nCONTAIN → RECOVER → VERIFY\nEVIDENCE → IMPACT → FIX","symbols":"CVEIOCTTPSBOMSHA256SIG"}];

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function fragment(node, order, sequenceIndex = 0, sequenceCount = 1) {
    node.classList.add("spatial-fragment");
    node.dataset.motionOrder = String(order);
    node.dataset.motionIndex = String(sequenceIndex);
    node.dataset.motionCount = String(Math.max(1, sequenceCount));
    return node;
  }

  function assemblyLayer(node, key) {
    node.dataset.assemblyLayer = key;
    return node;
  }

  function countWords(value) {
    return String(value).trim().match(/\S+/gu)?.length || 0;
  }

  function appendWords(parent, text, baseOrder, wordClass, sequenceOffset = 0, sequenceTotal = null) {
    const parts = String(text).split(/(\s+)/u);
    const wordCount = countWords(text);
    const motionCount = Math.max(1, Number(sequenceTotal) || wordCount);
    let wordIndex = 0;
    parts.forEach(part => {
      if (!part) return;
      if (/^\s+$/u.test(part)) {
        parent.appendChild(document.createTextNode(part));
        return;
      }
      const word = fragment(
        element("span", wordClass, part),
        baseOrder + wordIndex * 0.045,
        sequenceOffset + wordIndex,
        motionCount
      );
      word.dataset.motionPart = "word";
      parent.appendChild(word);
      wordIndex += 1;
    });
  }

  function splitSentences(text) {
    return String(text).match(/[^.!?]+[.!?]+|[^.!?]+$/gu)?.map(value => value.trim()).filter(Boolean) || [String(text)];
  }

  function buildRain(chapter, index) {
    const rain = element("div", "field-rain");
    rain.setAttribute("aria-hidden", "true");
    const symbols = Array.from(chapter.symbols);
    for (let column = 0; column < 3; column += 1) {
      const offset = (index * 3 + column * 5) % symbols.length;
      const stream = Array.from({length: 34}, (_, row) => {
        return symbols[(offset + row * (column + 2)) % symbols.length];
      }).join("\n");
      const lane = element("span", "field-rain-lane", stream);
      lane.style.setProperty("--lane-index", String(column));
      lane.dataset.rainLane = String(column);
      rain.appendChild(lane);
    }
    return rain;
  }

  function buildStage(chapter, index) {
    const stage = element("section", "world-stage");
    stage.dataset.stage = chapter.key;
    stage.dataset.motif = chapter.motif;
    stage.setAttribute("aria-label", String(index + 1).padStart(2, "0") + " / 16 " + chapter.title);
    stage.setAttribute("aria-hidden", "true");
    stage.inert = true;
    stage.style.setProperty("--stage-accent", chapter.accent);

    const frame = element("div", "editorial-frame");
    const head = assemblyLayer(element("header", "editorial-head"), "head");
    head.appendChild(fragment(element("span", "spatial-index", String(index + 1).padStart(2, "0") + " / 16"), 0.2, 0, 2));
    head.appendChild(fragment(element("span", "spatial-eyebrow", chapter.eyebrow), 0.45, 1, 2));
    frame.appendChild(head);

    const main = element("div", "editorial-main");
    const copy = element("div", "editorial-copy");

    const title = assemblyLayer(element("h2", "spatial-title"), "title");
    title.setAttribute("aria-label", chapter.title);
    if (chapter.title.length > 22) title.dataset.long = "true";
    appendWords(title, chapter.title, 0.9, "spatial-title-word");
    copy.appendChild(title);

    const statement = assemblyLayer(element("p", "spatial-statement"), "statement");
    appendWords(statement, chapter.statement, 2.0, "spatial-inline-word");
    copy.appendChild(statement);

    const opening = assemblyLayer(element("div", "spatial-opening-layer"), "opening");
    const openingText = element("p", "spatial-opening");
    appendWords(openingText, chapter.opening, 3.0, "spatial-inline-word");
    opening.appendChild(openingText);
    copy.appendChild(opening);

    const copyLines = assemblyLayer(element("div", "spatial-copy-group"), "copy");
    const copySentences = splitSentences(chapter.copy);
    const copyWordCount = copySentences.reduce((count, sentence) => count + countWords(sentence), 0);
    let copyWordOffset = 0;
    copySentences.forEach((sentence, lineIndex) => {
      const paragraph = element("p", "spatial-copy");
      const sentenceWordCount = countWords(sentence);
      appendWords(
        paragraph,
        sentence,
        4.0 + lineIndex * 0.52,
        "spatial-inline-word",
        copyWordOffset,
        copyWordCount
      );
      copyLines.appendChild(paragraph);
      copyWordOffset += sentenceWordCount;
    });
    copy.appendChild(copyLines);

    const terms = assemblyLayer(element("ul", "spatial-terms"), "terms");
    const termWordCount = chapter.terms.reduce((count, term) => count + countWords(term), 0);
    let termWordOffset = 0;
    chapter.terms.forEach((term, termIndex) => {
      const item = element("li", "spatial-term");
      const itemWordCount = countWords(term);
      appendWords(
        item,
        term,
        6.4 + termIndex * 0.34,
        "spatial-inline-word",
        termWordOffset,
        termWordCount
      );
      terms.appendChild(item);
      termWordOffset += itemWordCount;
    });
    copy.appendChild(terms);
    main.appendChild(copy);

    const field = assemblyLayer(element("aside", "editorial-field"), "field");
    field.setAttribute("aria-hidden", "true");
    field.appendChild(buildRain(chapter, index));
    field.appendChild(fragment(element("span", "field-label", chapter.fieldLabel), 2.7, 0, 3));
    field.appendChild(fragment(element("span", "spatial-mark", chapter.glyph), 3.8, 1, 3));

    const notation = element("div", "field-notation");
    const notationLines = chapter.notation.split("\n").filter(Boolean);
    notationLines.forEach((line, lineIndex) => {
      notation.appendChild(fragment(
        element("span", "field-equation", line),
        5.2 + lineIndex * 0.36,
        lineIndex,
        notationLines.length
      ));
    });
    field.appendChild(notation);
    main.appendChild(field);
    frame.appendChild(main);

    const footer = assemblyLayer(element("footer", "editorial-foot"), "footer");
    const footerCount = chapter.key === "cea-applications" ? 3 : 2;
    footer.appendChild(fragment(element("span", "editorial-foot-label", "BIO-DIGITAL / SYSTEM LAYERS"), 9.2, 0, footerCount));
    footer.appendChild(fragment(element("span", "editorial-foot-number", String(index + 1).padStart(2, "0") + " — 16"), 9.4, 1, footerCount));
    if (chapter.key === "cea-applications") {
      const action = fragment(element("a", "spatial-action", "EXPLORE ENGINEERING SERVICES ↗"), 9.6, 2, footerCount);
      action.href = "../services/";
      footer.appendChild(action);
    }
    frame.appendChild(footer);
    stage.appendChild(frame);
    return stage;
  }

  chapters.forEach((chapter, index) => root.appendChild(buildStage(chapter, index)));
  root.classList.add("editorial-scene-ready");
  window.bioSpatialContentReady = true;
})();
