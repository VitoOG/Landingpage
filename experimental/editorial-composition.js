(() => {
"use strict";
const chapters = {
  "chemistry": {
    "index": "01",
    "title": "CHEMISTRY",
    "eyebrow": "THE GRAMMAR OF MATTER",
    "statement": "COMPOSITION / BONDS / TRANSFORMATION",
    "opening": "Before a living cell, there is a world of elements in relation.",
    "copy": "Chemistry describes how matter is composed, how bonds form and how substances change. Atomic structure, molecular geometry, ions, redox reactions and solution equilibria give us a language for the materials that sustain a living process. In controlled cultivation, that language becomes practical: nutrient formulations, solubility, pH, electrical conductivity and the availability of elements in the root zone.",
    "tags": [
      "ATOMIC & MOLECULAR STRUCTURE",
      "INORGANIC / ORGANIC CHEMISTRY",
      "BIOCHEMISTRY / ELECTROCHEMISTRY",
      "SOLUTIONS / pH / EC",
      "NUTRIENT FORMULATION"
    ],
    "note": "FROM ELEMENTS TO A LIVING SOLUTION",
    "svg": "<svg viewBox=\"0 0 220 190\" role=\"img\" aria-label=\"Molecular bonds and elemental structure\"><g class=\"diagram-orbit\"><ellipse cx=\"110\" cy=\"94\" rx=\"82\" ry=\"34\" transform=\"rotate(-32 110 94)\"/><ellipse cx=\"110\" cy=\"94\" rx=\"82\" ry=\"34\" transform=\"rotate(32 110 94)\"/><ellipse cx=\"110\" cy=\"94\" rx=\"82\" ry=\"34\"/></g><g class=\"diagram-bonds\"><path d=\"M110 94 48 53 73 145 167 144 178 56 110 94M48 53 178 56M73 145 110 94M167 144 48 53\"/></g><g class=\"diagram-nodes\"><circle cx=\"110\" cy=\"94\" r=\"13\"/><circle cx=\"48\" cy=\"53\" r=\"7\"/><circle cx=\"73\" cy=\"145\" r=\"8\"/><circle cx=\"167\" cy=\"144\" r=\"6\"/><circle cx=\"178\" cy=\"56\" r=\"9\"/></g><text x=\"110\" y=\"98\" text-anchor=\"middle\">C</text><text x=\"35\" y=\"37\">O</text><text x=\"65\" y=\"165\">N</text><text x=\"180\" y=\"166\">K</text><text x=\"190\" y=\"42\">Ca</text></svg>"
  },
  "physics": {
    "index": "02",
    "title": "PHYSICS",
    "eyebrow": "THE CONDITIONS OF CHANGE",
    "statement": "ENERGY / FORCE / FIELD / FLOW",
    "opening": "Matter does not merely exist. It moves, exchanges energy and responds to fields.",
    "copy": "Physics reveals the conditions under which matter changes. Mechanics describes motion and force; thermodynamics follows energy and heat; optics studies light; electromagnetism connects fields and charge; fluid mechanics explains the movement of air and water. In a growing environment, these are not abstractions: they shape illumination, heat transfer, airflow, pressure, irrigation and the movement of energy through the system.",
    "tags": [
      "CLASSICAL MECHANICS",
      "THERMODYNAMICS / HEAT TRANSFER",
      "OPTICS / PHOTONICS",
      "ELECTROMAGNETISM",
      "FLUID MECHANICS / AERODYNAMICS"
    ],
    "note": "FROM ENERGY TO ENVIRONMENT",
    "svg": "<svg viewBox=\"0 0 220 190\" role=\"img\" aria-label=\"Wave, light and energy field\"><path class=\"diagram-wave\" d=\"M8 92 C28 25 48 25 68 92 S108 159 128 92 168 25 188 92 208 159 220 92\"/><path class=\"diagram-spectrum\" d=\"M18 142H202\"/><path class=\"diagram-ray\" d=\"M30 127 78 54M68 127 104 39M106 127 130 34M144 127 154 44M182 127 178 59\"/><g class=\"diagram-nodes\"><circle cx=\"78\" cy=\"54\" r=\"4\"/><circle cx=\"104\" cy=\"39\" r=\"4\"/><circle cx=\"130\" cy=\"34\" r=\"4\"/><circle cx=\"154\" cy=\"44\" r=\"4\"/><circle cx=\"178\" cy=\"59\" r=\"4\"/></g><text x=\"18\" y=\"164\">400 nm</text><text x=\"202\" y=\"164\" text-anchor=\"end\">700 nm</text></svg>"
  },
  "biology": {
    "index": "03",
    "title": "BIOLOGY",
    "eyebrow": "WHEN MATTER BECOMES LIFE",
    "statement": "CELL / METABOLISM / ADAPTATION",
    "opening": "At a certain complexity, chemistry becomes a process that can sustain itself.",
    "copy": "Biology studies living organisation, from the cell to the ecosystem. Plant physiology connects photosynthesis, respiration, metabolism, transpiration and growth into one dynamic organism. Roots exchange matter with their environment; leaves transform light into chemical energy; water links the plant to the climate around it. Controlled-environment agriculture begins here: not by treating a plant as a machine, but by understanding the living process and shaping its conditions.",
    "tags": [
      "CELL BIOLOGY / MICROBIOLOGY",
      "PLANT PHYSIOLOGY",
      "PHOTOSYNTHESIS / METABOLISM",
      "ROOT-ZONE / WATER RELATIONS",
      "ECOLOGY / CROP STEERING"
    ],
    "note": "FROM CELLULAR PROCESS TO CULTIVATION",
    "svg": "<svg viewBox=\"0 0 220 190\" role=\"img\" aria-label=\"Leaf, veins and living vascular network\"><path class=\"leaf-shape\" d=\"M110 164C35 132 28 62 111 22 187 49 194 117 110 164Z\"/><path class=\"leaf-vein\" d=\"M110 164Q107 91 111 22M109 127 64 76M109 105 158 65M108 143 73 112M111 84 139 48M108 119 151 99M109 96 76 58\"/><circle class=\"diagram-core\" cx=\"111\" cy=\"22\" r=\"5\"/><path class=\"diagram-ray\" d=\"M110 8V0M35 55 20 43M185 55 201 43\"/></svg>"
  },
  "mathematics": {
    "index": "04",
    "title": "MATHEMATICS",
    "eyebrow": "THE LANGUAGE OF RELATION",
    "statement": "PATTERN / QUANTITY / MODEL / PROOF",
    "opening": "To understand change, we must learn to describe relationships.",
    "copy": "Mathematics makes structure legible. Algebra expresses relations; geometry gives form to space; calculus describes continuous change; linear algebra organises multidimensional systems; statistics separates signal from uncertainty. Numerical methods, optimisation and system identification turn observations into models that can be challenged against reality. A model is not the world. It is a disciplined instrument for asking better questions of it.",
    "tags": [
      "ALGEBRA / GEOMETRY",
      "CALCULUS / LINEAR ALGEBRA",
      "STATISTICS / PROBABILITY",
      "NUMERICAL METHODS",
      "OPTIMISATION / SYSTEM MODELLING"
    ],
    "note": "FROM PATTERN TO MEASURABLE MODEL",
    "svg": "<svg viewBox=\"0 0 220 190\" role=\"img\" aria-label=\"Geometric construction and mathematical spiral\"><path class=\"diagram-grid\" d=\"M18 18H202V172H18ZM18 18H132V172H18ZM132 18H202V113H132ZM132 113H175V172H132Z\"/><path class=\"golden-spiral\" d=\"M18 172A154 154 0 0 1 172 18A95 95 0 0 1 77 113A59 59 0 0 1 136 172A36 36 0 0 1 100 136A22 22 0 0 1 122 158\"/><circle class=\"diagram-nodes\" cx=\"172\" cy=\"18\" r=\"3\"/><circle class=\"diagram-nodes\" cx=\"77\" cy=\"113\" r=\"3\"/></svg>"
  },
  "cybernetics": {
    "index": "05",
    "title": "CYBERNETICS",
    "eyebrow": "THE ART OF REGULATION",
    "statement": "SENSING / STATE / FEEDBACK / RESPONSE",
    "opening": "A system endures by sensing the difference between what is and what should be.",
    "copy": "Cybernetics studies communication, control and feedback in living, mechanical and computational systems. A controller observes a measured state, compares it with a defined objective, chooses a bounded response and checks what changed. This is the logic behind control theory, state machines, system identification, signal processing and resilient automation. In physical systems, the loop must be deterministic, observable and constrained by independent safety mechanisms.",
    "tags": [
      "CONTROL THEORY / AUTOMATION",
      "FEEDBACK / STATE MACHINES",
      "SYSTEM IDENTIFICATION",
      "SIGNAL / INFORMATION THEORY",
      "OBSERVABILITY / RESILIENCE"
    ],
    "note": "FROM MEASUREMENT TO CONTROLLED RESPONSE",
    "svg": "<svg viewBox=\"0 0 220 190\" role=\"img\" aria-label=\"Closed-loop cybernetic control system\"><circle class=\"diagram-orbit\" cx=\"110\" cy=\"94\" r=\"69\"/><circle class=\"diagram-orbit\" cx=\"110\" cy=\"94\" r=\"42\"/><g class=\"diagram-bonds\"><path d=\"M110 25V55M179 94H151M110 163V133M41 94H69M110 55 149 94 110 133 71 94Z\"/></g><g class=\"diagram-nodes\"><circle cx=\"110\" cy=\"25\" r=\"6\"/><circle cx=\"179\" cy=\"94\" r=\"6\"/><circle cx=\"110\" cy=\"163\" r=\"6\"/><circle cx=\"41\" cy=\"94\" r=\"6\"/><circle cx=\"110\" cy=\"94\" r=\"13\"/></g><path class=\"diagram-ray\" d=\"m103 32 7-7 7 7m62 48 7 7-7 7m-55 62-7 7-7-7M41 87l-7 7 7 7\"/></svg>"
  },
  "technology": {
    "index": "06",
    "title": "TECHNOLOGY",
    "eyebrow": "THOUGHT MADE TANGIBLE",
    "statement": "HARDWARE / FIRMWARE / EDGE / INTEGRATION",
    "opening": "An idea becomes engineering when it meets the resistance of the real world.",
    "copy": "Technology gives ideas physical interfaces. Electronics and semiconductors make sensing and computation possible; embedded hardware and firmware connect software to devices; networks, Linux and edge systems move information across machines and services. Industrial IoT, OT/IT integration, databases, data pipelines and applied AI extend what a system can observe and coordinate. Intelligence may analyse and advise. Physical action remains under validated deterministic control.",
    "tags": [
      "ELECTRONICS / SEMICONDUCTORS",
      "EMBEDDED / FIRMWARE / SENSORS",
      "LINUX / EDGE / NETWORKS",
      "OT / IT / INDUSTRIAL IoT",
      "DATA / SOFTWARE / AI"
    ],
    "note": "FROM COMPONENT TO CYBER-PHYSICAL SYSTEM",
    "svg": "<svg viewBox=\"0 0 220 190\" role=\"img\" aria-label=\"Microprocessor connected to physical interfaces\"><rect class=\"chip-body\" x=\"65\" y=\"48\" width=\"90\" height=\"90\" rx=\"5\"/><rect class=\"chip-core\" x=\"88\" y=\"71\" width=\"44\" height=\"44\" rx=\"2\"/><g class=\"chip-pins\"><path d=\"M78 48V28M98 48V20M118 48V20M138 48V28M78 138V158M98 138V168M118 138V168M138 138V158M65 61H45M65 83H35M65 105H35M65 127H45M155 61H175M155 83H185M155 105H185M155 127H175\"/></g><path class=\"diagram-loop\" d=\"M26 48C10 15 45 4 76 16M144 174C177 188 209 162 198 132\"/><path class=\"diagram-ray\" d=\"m69 9 9 7-11 5M190 125l8 7-1 11\"/></svg>"
  },
  "metaphysics": {
    "index": "07",
    "title": "METAPHYSICS",
    "eyebrow": "THE QUESTION BENEATH THE MODEL",
    "statement": "BEING / IDENTITY / CAUSALITY / MEANING",
    "opening": "Before drawing a boundary around a system, we must ask what makes it one.",
    "copy": "Metaphysics asks what exists, what persists and how parts become a whole. Ontology examines categories and being; epistemology asks what can be known and how knowledge is justified. Questions of identity, causality, time, emergence and relation sit beneath every architecture: what belongs to the system, what remains outside it, which changes matter, and what evidence allows us to say that we understand. This is the philosophical lens of the journey, not a substitute for scientific method.",
    "tags": [
      "ONTOLOGY / EPISTEMOLOGY",
      "IDENTITY / BOUNDARIES",
      "CAUSALITY / TIME",
      "EMERGENCE / RELATION",
      "KNOWLEDGE / MEANING"
    ],
    "note": "FROM PARTS TO A COHERENT WHOLE",
    "svg": "<svg viewBox=\"0 0 220 190\" role=\"img\" aria-label=\"Nested forms and relational geometry\"><circle class=\"diagram-orbit\" cx=\"110\" cy=\"94\" r=\"74\"/><ellipse class=\"diagram-orbit\" cx=\"110\" cy=\"94\" rx=\"92\" ry=\"34\" transform=\"rotate(-32 110 94)\"/><ellipse class=\"diagram-orbit\" cx=\"110\" cy=\"94\" rx=\"92\" ry=\"34\" transform=\"rotate(32 110 94)\"/><path class=\"diagram-geometry\" d=\"M110 20 176 132H44ZM44 56H176L110 168Z\"/><circle class=\"diagram-core\" cx=\"110\" cy=\"94\" r=\"18\"/><circle class=\"diagram-nodes\" cx=\"110\" cy=\"20\" r=\"4\"/><circle class=\"diagram-nodes\" cx=\"176\" cy=\"132\" r=\"4\"/><circle class=\"diagram-nodes\" cx=\"44\" cy=\"132\" r=\"4\"/></svg>"
  },
  "cosmos": {
    "index": "08",
    "title": "COSMOS",
    "eyebrow": "THE ARCHITECTURE OF INTERDEPENDENCE",
    "statement": "LIFE / SYSTEMS / SCALE / FUTURE",
    "opening": "The whole is not a final object. It is a web of relations across scale.",
    "copy": "A cell belongs to a plant; a plant belongs to an ecosystem; a cultivation environment belongs to a wider flow of water, energy, materials, knowledge and people. The disciplines are different lenses on one reality, and engineering is the practice of connecting them without erasing their boundaries. This is where my work converges: CEA and AgTech as the applied field, cyber-physical systems as the architecture, and independent research as a way to keep extending what can be understood and built.",
    "tags": [
      "CEA / AGTECH / CPBS",
      "HARDWARE → CONTROL → EDGE",
      "LOCAL-FIRST INTELLIGENCE",
      "ERICA OS / SEED RESEARCH",
      "SYSTEMS ARCHITECTURE / INTEGRATION"
    ],
    "note": "ONE LIVING WORLD / MANY CONNECTED SCALES",
    "timeline": [
      [
        "2018",
        "Smart-greenhouse research"
      ],
      [
        "2020",
        "Independent systems R&D"
      ],
      [
        "31.07.2026",
        "Golden Greens Crop established"
      ]
    ],
    "closing": "Golden Greens Crop brings this systems perspective into controlled-environment agriculture. The work connects biological processes, sensing, embedded systems, deterministic control, Linux and edge infrastructure, data and intelligent tools. Other research tracks, including ERICA OS and Algorithmic Seed, remain distinct projects within the wider intelligence and systems research practice.",
    "svg": "<svg viewBox=\"0 0 220 190\" role=\"img\" aria-label=\"Nested orbital systems across scales\"><circle class=\"diagram-orbit\" cx=\"110\" cy=\"94\" r=\"20\"/><circle class=\"diagram-orbit\" cx=\"110\" cy=\"94\" r=\"46\"/><circle class=\"diagram-orbit\" cx=\"110\" cy=\"94\" r=\"72\"/><ellipse class=\"diagram-orbit\" cx=\"110\" cy=\"94\" rx=\"96\" ry=\"36\" transform=\"rotate(-35 110 94)\"/><ellipse class=\"diagram-orbit\" cx=\"110\" cy=\"94\" rx=\"96\" ry=\"36\" transform=\"rotate(35 110 94)\"/><circle class=\"diagram-core\" cx=\"110\" cy=\"94\" r=\"7\"/><circle class=\"diagram-nodes\" cx=\"110\" cy=\"22\" r=\"5\"/><circle class=\"diagram-nodes\" cx=\"174\" cy=\"132\" r=\"4\"/><circle class=\"diagram-nodes\" cx=\"47\" cy=\"57\" r=\"4\"/></svg>"
  }
};const esc = value => String(value).replace(/[&<>"]/g, char => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"
}[char]));

const sentences = value => String(value)
  .match(/[^.!?]+[.!?]+|[^.!?]+$/g)
  ?.map(part => part.trim())
  .filter(Boolean) || [];

const renderFragments = (value, className) => sentences(value)
  .map((part, index) => '<p class="' + className + '" data-reveal style="--reveal-order:' + index + '">' + esc(part) + '</p>')
  .join("");

function render(chapter) {
  const tags = chapter.tags.map((tag, index) =>
    '<span class="editorial-term" data-reveal style="--reveal-order:' + index + '">' + esc(tag) + '</span>'
  ).join("");

  const timeline = chapter.timeline
    ? '<div class="editorial-timeline" style="--assembly-order:4" aria-label="Golden Greens Crop milestones">' +
      chapter.timeline.map((item, index) =>
        '<div class="editorial-milestone" data-reveal style="--reveal-order:' + index + '">' +
          '<strong>' + esc(item[0]) + '</strong><small>' + esc(item[1]) + '</small>' +
        '</div>'
      ).join("") +
      '</div>'
    : "";

  const closing = chapter.closing
    ? '<div class="editorial-closing" style="--assembly-order:5">' + renderFragments(chapter.closing, "editorial-fragment") + '</div>'
    : "";

  const link = chapter.index === "07"
    ? '<a class="world-panel__link" style="--assembly-order:6" href="../services/" data-reveal>EXPLORE ENGINEERING SERVICES <span aria-hidden="true">↗</span></a>'
    : "";

  return [
    '<div class="editorial-head" style="--assembly-order:0">',
      '<span class="editorial-index" data-reveal>' + chapter.index + ' <i>/ 07</i></span>',
      '<span class="editorial-eyebrow" data-reveal>' + esc(chapter.eyebrow) + '</span>',
      '<span class="editorial-wordmark" data-reveal>GGC / BIO-DIGITAL</span>',
    '</div>',
    '<div class="editorial-title" style="--assembly-order:1">',
      '<span class="editorial-number" data-reveal aria-hidden="true">' + chapter.index + '</span>',
      '<div class="editorial-title-copy">',
        '<h2 data-reveal>' + chapter.title + '<i>.</i></h2>',
        '<p class="editorial-statement" data-reveal>' + esc(chapter.statement) + '</p>',
      '</div>',
    '</div>',
    '<div class="editorial-stage" style="--assembly-order:2">',
      '<div class="editorial-copy">',
        '<span class="editorial-copy-label" data-reveal>DISCIPLINE / SUBDOMAINS ' + chapter.index + '</span>',
        '<p class="editorial-opening" data-reveal style="--reveal-order:0">' + esc(chapter.opening) + '</p>',
        renderFragments(chapter.copy, "editorial-fragment"),
      '</div>',
      '<figure class="editorial-figure">',
        chapter.svg,
        '<figcaption data-reveal>' + esc(chapter.note) + '</figcaption>',
      '</figure>',
    '</div>',
    '<div class="editorial-meta" style="--assembly-order:3"><div class="editorial-tags">' + tags + '</div></div>',
    timeline,
    closing,
    link,
    '<div class="editorial-footer" style="--assembly-order:7">',
      '<span data-reveal>THE ARCHITECTURE OF LIFE</span>',
      '<span data-reveal>' + chapter.index + ' / 07</span>',
    '</div>'
  ].join("");
}

Object.entries(chapters).forEach(([key, chapter]) => {
  const target = document.querySelector('.world-panel[data-zone="' + key + '"] .world-panel__frame');
  if (target) {
    target.innerHTML = render(chapter);
    target.querySelectorAll(".editorial-figure svg path,.editorial-figure svg ellipse,.editorial-figure svg rect,.editorial-figure svg circle").forEach(shape => {
      try {
        const length = shape.getTotalLength();
        if (Number.isFinite(length) && length > 0) {
          shape.style.setProperty("--draw-length", String(length));
        }
      } catch (_error) {
        /* Keep the static vector visible if geometry measurement is unavailable. */
      }
    });
  }
});

document.documentElement.classList.add("editorial-composition-ready");
})();