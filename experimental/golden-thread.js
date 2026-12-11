(() => {
  "use strict";
  const art = document.querySelector(".golden-thread-art");
  if (!art) return;
  const stageButtons = Array.from(document.querySelectorAll("button[data-golden-stage]"));
  const fateButtons = Array.from(document.querySelectorAll("button[data-golden-fate]"));
  const fateDetail = document.getElementById("research-fate-detail");
  const stageCaption = document.getElementById("golden-stage-caption");
  const fateCopy = {
    surface: {
      en: "Gold may remain associated with the outer root surface or material around it. That is retention at an interface — not proof that the plant has internalised the particles.",
      ru: "Золото может оставаться связанным с внешней поверхностью корня или окружающим его материалом. Это удержание на интерфейсе, но не доказательство проникновения частиц внутрь растения."
    },
    particle: {
      en: "Some studies report nanoparticle uptake and transport in particular plant systems; others report limited or no direct uptake under their tested conditions. Species and particle properties matter.",
      ru: "Некоторые исследования описывают поглощение и перенос наночастиц в определённых растительных системах; другие обнаруживают ограниченное или отсутствующее прямое поглощение в изученных условиях. Важны вид растения и свойства частиц."
    },
    ionic: {
      en: "Gold may change form in the rhizosphere. In some research, ionic gold was taken up and reduced to nanoparticle forms within plant tissues. This is not the same pathway as direct particle uptake.",
      ru: "Золото может менять форму в ризосфере. В ряде исследований ионное золото поглощалось и восстанавливалось до наночастиц внутри растительных тканей. Это не тот же механизм, что прямое поглощение готовых частиц."
    }
  };
  const stageLabels = {
    material: ["01 / MATERIAL — COLLOIDAL GOLD", "01 / МАТЕРИАЛ — КОЛЛОИДНОЕ ЗОЛОТО"],
    dispersion: ["02 / DISPERSION — PARTICLE FIELD", "02 / ДИСПЕРСИЯ — ПОЛЕ ЧАСТИЦ"],
    interface: ["03 / ROOT-CELL INTERFACE — POSSIBLE FATES", "03 / ИНТЕРФЕЙС КОРЕНЬ–КЛЕТКА — ВОЗМОЖНЫЕ ПУТИ"]
  };
  let language = document.documentElement.lang.startsWith("ru") ? "ru" : "en";
  function setStage(name) {
    if (!stageLabels[name]) return;
    art.dataset.goldenStage = name;
    stageButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.goldenStage === name)));
    if (stageCaption) stageCaption.textContent = stageLabels[name][language === "ru" ? 1 : 0];
  }
  function setFate(name) {
    const copy = fateCopy[name];
    if (!copy) return;
    fateButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.goldenFate === name)));
    if (fateDetail) fateDetail.textContent = copy[language];
  }
  stageButtons.forEach((button) => button.addEventListener("click", () => setStage(button.dataset.goldenStage)));
  fateButtons.forEach((button) => button.addEventListener("click", () => setFate(button.dataset.goldenFate)));
  document.addEventListener("bio:language", (event) => {
    language = event.detail.language === "ru" ? "ru" : "en";
    setStage(art.dataset.goldenStage || "material");
    const selected = fateButtons.find((button) => button.getAttribute("aria-pressed") === "true");
    setFate(selected ? selected.dataset.goldenFate : "surface");
  });
  setStage("material");
  setFate("surface");
})();
