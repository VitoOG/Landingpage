(() => {
"use strict";
const chapters = {
chemistry:{index:"01",title:"CHEMISTRY",eyebrow:"THE MATERIAL LANGUAGE OF LIFE",statement:"ELEMENTS BECOME NUTRITION.",copy:"Metals and non-metals, gases, ions, salts, acids, bases and molecular bonds form the chemistry of cultivation. Fertilizers are engineered mixtures, not magic ingredients: their elements must dissolve, remain available and stay within a balanced nutrient solution. Composition, solubility, pH and electrical conductivity shape what the plant can access.",tags:["MINERAL ELEMENTS","pH / ACID–BASE","IONS / SALTS","EC / AVAILABILITY"],note:"FROM ELEMENTS TO FORMULATION",svg:'<svg viewBox="0 0 220 190" role="img" aria-label="Molecular structure diagram"><g class="diagram-orbit"><ellipse cx="110" cy="94" rx="83" ry="35" transform="rotate(-32 110 94)"/><ellipse cx="110" cy="94" rx="83" ry="35" transform="rotate(32 110 94)"/><ellipse cx="110" cy="94" rx="83" ry="35"/></g><g class="diagram-bonds"><path d="M110 94 48 53 73 145 167 144 178 56 110 94M48 53 178 56M73 145 110 94"/></g><g class="diagram-nodes"><circle cx="110" cy="94" r="13"/><circle cx="48" cy="53" r="7"/><circle cx="73" cy="145" r="8"/><circle cx="167" cy="144" r="6"/><circle cx="178" cy="56" r="9"/></g><text x="110" y="98" text-anchor="middle">Au</text><text x="35" y="37">Fe</text><text x="65" y="165">K</text><text x="180" y="166">Ca</text><text x="190" y="42">Mg</text></svg>'},
physics:{index:"02",title:"PHYSICS",eyebrow:"ENERGY HAS A SPECTRUM",statement:"PHOTONS POWER THE PROCESS.",copy:"Light is energy carried by photons, distributed across wavelengths. A plant does not experience a lamp as a colour or a wattage label: it receives a spectrum, intensity and photoperiod. PPFD and DLI help describe the light delivered to the canopy, while heat, airflow, pressure and fluid dynamics shape the environment around it.",tags:["PHOTONS / WAVELENGTH","SPECTRAL POWER","PPFD / DLI","HEAT / FLUID DYNAMICS"],note:"FROM LIGHT TO ENERGY FLOW",svg:'<svg viewBox="0 0 220 190" role="img" aria-label="Light spectrum and wave diagram"><path class="diagram-wave" d="M8 92 C28 25 48 25 68 92 S108 159 128 92 168 25 188 92 208 159 220 92"/><path class="diagram-spectrum" d="M18 142H202"/><path class="diagram-ray" d="M30 127 78 54M68 127 104 39M106 127 130 34M144 127 154 44M182 127 178 59"/><g class="diagram-nodes"><circle cx="78" cy="54" r="4"/><circle cx="104" cy="39" r="4"/><circle cx="130" cy="34" r="4"/><circle cx="154" cy="44" r="4"/><circle cx="178" cy="59" r="4"/></g><text x="18" y="164">400 nm</text><text x="202" y="164" text-anchor="end">700 nm</text></svg>'},
biology:{index:"03",title:"BIOLOGY",eyebrow:"LIFE IS A SELF-ORGANISING PROCESS",statement:"THE PLANT CONVERTS LIGHT INTO CHEMICAL ENERGY.",copy:"A plant is not a passive object inside a machine. It is a living biochemical system: photosynthesis captures light energy, metabolism builds and maintains tissue, respiration releases usable energy, and transpiration couples water movement to the surrounding climate. The grower shapes conditions; the organism responds. This is the living core of CEA.",tags:["PHOTOSYNTHESIS","METABOLISM / RESPIRATION","WATER / TRANSPIRATION","CROP STEERING"],note:"FROM CELL TO CULTIVATION ENVIRONMENT",svg:'<svg viewBox="0 0 220 190" role="img" aria-label="Plant leaf and vascular structure"><path class="leaf-shape" d="M110 164C35 132 28 62 111 22 187 49 194 117 110 164Z"/><path class="leaf-vein" d="M110 164Q107 91 111 22M109 127 64 76M109 105 158 65M108 143 73 112M111 84 139 48"/><circle class="diagram-core" cx="111" cy="22" r="5"/><path class="diagram-ray" d="M110 8V0M35 55 20 43M185 55 201 43"/></svg>'},
mathematics:{index:"04",title:"MATHEMATICS",eyebrow:"THE STRUCTURE BENEATH THE VISIBLE",statement:"MEASURE. MODEL. PREDICT. OPTIMISE.",copy:"Mathematics is an abstract universe of structures, relations and transformations. Algebra describes relationships; geometry describes form and space; calculus describes change; statistics describes uncertainty. Linear algebra, differential equations, optimisation and control theory turn complex behaviour into models that can be examined, tested and improved. The golden ratio guides visual composition here, not a universal explanation of nature.",tags:["ALGEBRA / GEOMETRY","CALCULUS / ANALYSIS","STATISTICS / MODELLING","OPTIMISATION / CONTROL"],note:"FROM PATTERN TO MATHEMATICAL MODEL",svg:'<svg viewBox="0 0 220 190" role="img" aria-label="Golden ratio spiral and geometric construction"><path class="diagram-grid" d="M18 18H202V172H18ZM18 18H132V172H18ZM132 18H202V113H132ZM132 113H175V172H132Z"/><path class="golden-spiral" d="M18 172A154 154 0 0 1 172 18A95 95 0 0 1 77 113A59 59 0 0 1 136 172A36 36 0 0 1 100 136A22 22 0 0 1 122 158"/></svg>'},
technology:{index:"05",title:"TECHNOLOGY",eyebrow:"COMPUTATION MEETS THE PHYSICAL WORLD",statement:"SENSING → STATE → CONTROL → ACTION.",copy:"At nanometre scales, semiconductor structures turn physical behaviour into computation. At system scale, embedded processors, firmware, networks, Linux and edge services turn signals into information and coordinated action. Cybernetics connects them through feedback: observe a system, estimate its state, decide deterministically, act, then measure the result. The same language can help analyse organisations and states, without pretending that a society is a microprocessor.",tags:["SEMICONDUCTORS / EMBEDDED","FIRMWARE / LINUX / EDGE","NETWORKS / DATA / AI","CYBERNETICS / FEEDBACK"],note:"FROM TRANSISTOR TO SYSTEM",svg:'<svg viewBox="0 0 220 190" role="img" aria-label="Microprocessor and feedback loop"><rect class="chip-body" x="65" y="48" width="90" height="90" rx="5"/><rect class="chip-core" x="88" y="71" width="44" height="44" rx="2"/><g class="chip-pins"><path d="M78 48V28M98 48V20M118 48V20M138 48V28M78 138V158M98 138V168M118 138V168M138 138V158M65 61H45M65 83H35M65 105H35M65 127H45M155 61H175M155 83H185M155 105H185M155 127H175"/></g><path class="diagram-loop" d="M26 48C10 15 45 4 76 16M144 174C177 188 209 162 198 132"/><path class="diagram-ray" d="m69 9 9 7-11 5M190 125l8 7-1 11"/></svg>'},
metaphysics:{index:"06",title:"METAPHYSICS",eyebrow:"IDENTITY. TRUST. MEANING.",statement:"WHAT MAKES A SYSTEM ONE SYSTEM?",copy:"Metaphysics asks what exists, what identity means and how parts relate to a whole. Alchemy offers a historical language of transformation; here it is a metaphor for the human search to understand and remake matter, not a substitute for chemistry. Modern cryptography approaches trust with mathematics: identity, keys, integrity, proof and verifiable relationships. Information architecture asks how knowledge can retain meaning and provenance.",tags:["METAPHYSICS / ONTOLOGY","ALCHEMY AS SYMBOLIC HISTORY","CRYPTOGRAPHY / TRUST","INFORMATION / PROVENANCE"],note:"FROM TRANSFORMATION TO TRUST",svg:'<svg viewBox="0 0 220 190" role="img" aria-label="Geometric alchemical and cryptographic symbol"><circle class="diagram-orbit" cx="110" cy="92" r="70"/><path class="diagram-geometry" d="M110 18 174 132H46ZM46 52H174L110 166Z"/><circle class="diagram-core" cx="110" cy="92" r="22"/><path class="diagram-lock" d="M101 91V83a9 9 0 0 1 18 0v8m-21 0h24v20H98Z"/><circle class="diagram-nodes" cx="110" cy="18" r="4"/><circle class="diagram-nodes" cx="174" cy="132" r="4"/><circle class="diagram-nodes" cx="46" cy="132" r="4"/></svg>'},
cosmos:{index:"07",title:"COSMOS",eyebrow:"ONE WORLD. MANY SCALES.",statement:"FROM MATTER TO MEANING. FROM LIFE TO SYSTEMS.",copy:"The disciplines are different lenses on one reality. Chemistry explains composition. Physics explains energy and interaction. Biology explains living organisation. Mathematics makes relationships legible. Computer science and cybernetics build models and feedback systems. Cryptography protects trust. Philosophy asks what the whole means. The work is to connect these perspectives without confusing their boundaries.",tags:["SCIENCE → ENGINEERING","BIOLOGY → CEA / AGTECH","COMPUTATION → CYBER-PHYSICAL SYSTEMS","KNOWLEDGE → EVIDENCE / TRUST"],note:"THE GOLDEN GREENS CROP STORY",timeline:[["2018","Smart-greenhouse research"],["2020","Independent systems R&D"],["31.07.2026","SIA established in Latvia"]],closing:"Golden Greens Crop is the applied centre of this philosophy: understanding and engineering controlled growing environments. The wider practice connects physical processes, hardware, software, infrastructure, data and intelligence. One founder-led systems approach. Distinct projects. A shared way of thinking.",svg:'<svg viewBox="0 0 220 190" role="img" aria-label="Nested orbital systems across scales"><circle class="diagram-orbit" cx="110" cy="94" r="20"/><circle class="diagram-orbit" cx="110" cy="94" r="46"/><circle class="diagram-orbit" cx="110" cy="94" r="72"/><ellipse class="diagram-orbit" cx="110" cy="94" rx="96" ry="36" transform="rotate(-35 110 94)"/><ellipse class="diagram-orbit" cx="110" cy="94" rx="96" ry="36" transform="rotate(35 110 94)"/><circle class="diagram-core" cx="110" cy="94" r="7"/><circle class="diagram-nodes" cx="110" cy="22" r="5"/><circle class="diagram-nodes" cx="174" cy="132" r="4"/><circle class="diagram-nodes" cx="47" cy="57" r="4"/></svg>'}
};
const esc = value => String(value).replace(/[&<>"]/g, char => ({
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
        '<span class="editorial-copy-label" data-reveal>FIELD NOTES / ' + chapter.index + '</span>',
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