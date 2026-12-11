(() => {
 "use strict";
 const content={
  biology:{
   "root-cap":{
    en:{title:"Root cap",text:"The root cap protects the growing root tip and helps the plant interact with its immediate surroundings. It is a biological boundary, not a passive opening."},
    ru:{title:"Корневой чехлик",text:"Корневой чехлик защищает растущую верхушку корня и участвует во взаимодействии с ближайшей средой. Это биологическая граница, а не пассивное отверстие."}
   },
   epidermis:{
    en:{title:"Epidermis / root hairs",text:"The epidermis is the outer root tissue. Root hairs expand the contact area with the substrate and its dissolved compounds; contact alone does not demonstrate internalisation of a nanoparticle."},
    ru:{title:"Эпидермис / корневые волоски",text:"Эпидермис — наружная ткань корня. Корневые волоски увеличивают площадь контакта с субстратом и растворёнными соединениями; сам контакт не доказывает проникновение наночастицы внутрь."}
   },
   exudates:{
    en:{title:"Root exudates",text:"Roots release a changing mixture of organic compounds. These exudates can influence local chemistry and microbial activity, changing the conditions at the root–medium interface."},
    ru:{title:"Корневые экссудаты",text:"Корни выделяют изменяющуюся смесь органических соединений. Экссудаты могут влиять на локальную химию и активность микроорганизмов, меняя условия на границе корня и среды."}
   },
   rhizosphere:{
    en:{title:"Rhizosphere",text:"The rhizosphere is the zone of substrate influenced by root activity and associated microorganisms. Material may transform or associate with this zone before any uptake is established."},
    ru:{title:"Ризосфера",text:"Ризосфера — область субстрата, на которую влияют корневая активность и связанные микроорганизмы. Материал может преобразовываться или удерживаться здесь до установления факта поглощения."}
   }
  },
  engineering:{
   physical:{
    en:{title:"Physical process",text:"Define the physical boundary, energy and material flows, operating envelope, disturbances and safe state before selecting sensors or automation."},
    ru:{title:"Физический процесс",text:"До выбора датчиков и автоматизации определяются физические границы, потоки энергии и вещества, рабочий диапазон, возмущения и безопасное состояние."}
   },
   sensors:{
    en:{title:"Sensors and transducers",text:"Sensors convert selected physical quantities into signals. Their range, units, calibration status, uncertainty, sampling interval and failure modes belong to the interface contract."},
    ru:{title:"Датчики и преобразователи",text:"Датчики преобразуют выбранные физические величины в сигналы. Диапазон, единицы, калибровка, неопределённость, интервал опроса и режимы отказа входят в контракт интерфейса."}
   },
   validation:{
    en:{title:"Signal validation",text:"Validate source, range, units, freshness, plausibility and quality flags. Invalid or stale measurements must not be silently promoted to trusted system state."},
    ru:{title:"Валидация сигнала",text:"Проверяются источник, диапазон, единицы, актуальность, правдоподобие и признаки качества. Некорректные или устаревшие измерения нельзя молча считать достоверным состоянием системы."}
   },
   controller:{
    en:{title:"Deterministic controller",text:"A controller executes explicit, testable state transitions and control rules. Its permitted inputs and outputs are bounded by the system design and safety requirements."},
    ru:{title:"Детерминированный контроллер",text:"Контроллер выполняет явные, проверяемые переходы состояний и правила управления. Разрешённые входы и выходы ограничены архитектурой и требованиями безопасности."}
   },
   safety:{
    en:{title:"Independent safety boundary",text:"Protective functions and interlocks constrain hazardous actuation. Their authority and failure response must not depend on a generative model behaving as expected."},
    ru:{title:"Независимая граница безопасности",text:"Защитные функции и блокировки ограничивают опасное воздействие. Их полномочия и реакция на отказ не должны зависеть от ожидаемого поведения генеративной модели."}
   },
   actuator:{
    en:{title:"Actuator",text:"An actuator receives an authorised command and changes the physical process. Feedback is required to establish whether the intended physical response occurred."},
    ru:{title:"Исполнительный механизм",text:"Исполнительный механизм получает разрешённую команду и изменяет физический процесс. Обратная связь необходима, чтобы установить, произошло ли требуемое физическое воздействие."}
   }
  },
  intelligence:{
   ai:{
    en:{title:"AI / advisory",text:"AI may analyse, classify, compare scenarios and propose a candidate action. It has no direct authority to command a safety-critical actuator."},
    ru:{title:"ИИ / рекомендации",text:"ИИ может анализировать, классифицировать, сравнивать сценарии и предлагать вариант действия. Он не имеет прямых полномочий управлять критическим исполнительным механизмом."}
   },
   validation:{
    en:{title:"Validation gate",text:"Candidate outputs are checked for provenance, permitted range, freshness, consistency and policy constraints. Rejected or uncertain output does not enter the control path."},
    ru:{title:"Контур валидации",text:"Предлагаемые выходы проверяются по происхождению, разрешённому диапазону, актуальности, согласованности и ограничениям. Отклонённый или неопределённый результат не попадает в контур управления."}
   },
   deterministic:{
    en:{title:"Deterministic controller",text:"The controller consumes validated inputs and applies explicit, reproducible logic. State transitions and command limits remain testable without relying on AI inference."},
    ru:{title:"Детерминированный контроллер",text:"Контроллер принимает проверенные входы и применяет явную воспроизводимую логику. Переходы состояний и ограничения команд тестируются независимо от выводов ИИ."}
   },
   safety:{
    en:{title:"Safety boundary",text:"Independent interlocks and protective functions enforce the safe operating envelope. They remain authoritative even when analytics, networks or supervisory services fail."},
    ru:{title:"Граница безопасности",text:"Независимые блокировки и защитные функции обеспечивают безопасный рабочий диапазон. Они сохраняют полномочия даже при отказе аналитики, сети или верхнеуровневых сервисов."}
   },
   actuator:{
    en:{title:"Actuator / physical output",text:"Physical actuation occurs only through the permitted deterministic and safety path. A measured feedback signal verifies the resulting process state."},
    ru:{title:"Исполнительный механизм / физический выход",text:"Физическое воздействие происходит только через разрешённый детерминированный контур и механизмы безопасности. Измеренная обратная связь подтверждает состояние процесса."}
   }
  },
  integration:{
   physical:{
    en:{title:"Physical process",text:"The physical system exists independently of its digital representation. Define the process boundary and measurable properties before designing telemetry."},
    ru:{title:"Физический процесс",text:"Физическая система существует независимо от цифрового представления. Сначала определяются границы процесса и измеряемые свойства, затем проектируется телеметрия."}
   },
   sensors:{
    en:{title:"Sensors",text:"Sensors provide sampled observations with units, timestamps, calibration context and uncertainty. A reading is evidence about the process, not the process itself."},
    ru:{title:"Датчики",text:"Датчики предоставляют выборочные наблюдения с единицами, временными метками, сведениями о калибровке и неопределённости. Показание — свидетельство о процессе, а не сам процесс."}
   },
   validation:{
    en:{title:"Validation",text:"Check range, plausibility, freshness, quality and provenance before accepting a measurement into system state."},
    ru:{title:"Валидация",text:"До включения измерения в состояние системы проверяются диапазон, правдоподобие, актуальность, качество и происхождение данных."}
   },
   state:{
    en:{title:"Explicit state",text:"Represent the accepted condition with an owner, timestamp, source and validity. Unknown, stale and degraded states must remain distinguishable."},
    ru:{title:"Явное состояние",text:"Принятое состояние должно иметь владельца, время, источник и признак достоверности. Неизвестное, устаревшее и деградированное состояния необходимо различать."}
   },
   control:{
    en:{title:"Deterministic control",text:"Control rules operate on validated state and defined setpoints. AI can advise but does not bypass the deterministic controller."},
    ru:{title:"Детерминированное управление",text:"Правила управления используют проверенное состояние и заданные уставки. ИИ может рекомендовать, но не обходит детерминированный контроллер."}
   },
   safety:{
    en:{title:"Safety",text:"Independent safety functions limit hazardous states and constrain actuation. Failure behaviour and recovery transitions are designed explicitly."},
    ru:{title:"Безопасность",text:"Независимые функции безопасности ограничивают опасные состояния и физическое воздействие. Поведение при отказах и переходы восстановления проектируются явно."}
   },
   actuation:{
    en:{title:"Actuation",text:"Authorised commands reach the physical actuator through defined interfaces. The requested command and resulting physical state are separate observations."},
    ru:{title:"Исполнение",text:"Разрешённые команды поступают к физическому исполнительному механизму через определённые интерфейсы. Команда и фактическое состояние после воздействия — разные наблюдения."}
   },
   feedback:{
    en:{title:"Feedback",text:"Measured response closes the loop. Compare expected and observed behaviour, detect deviation, isolate faults, degrade safely and verify recovery."},
    ru:{title:"Обратная связь",text:"Измеренная реакция замыкает контур. Сопоставляются ожидаемое и наблюдаемое поведение, обнаруживается отклонение, изолируется отказ, выполняется безопасная деградация и проверяется восстановление."}
   }
  },
  research:{
   cea:{
    en:{title:"CEA / cyber-physical systems",text:"Current work centres on architecture and development of measurement, embedded, data and deterministic-control subsystems. This does not claim ownership of an operating greenhouse or a validated production deployment."},
    ru:{title:"CEA / киберфизические системы",text:"Текущая работа сосредоточена на архитектуре и разработке подсистем измерения, embedded-оборудования, данных и детерминированного управления. Это не заявление о владении действующей теплицей или подтверждённом промышленном внедрении."}
   },
   erica:{
    en:{title:"ERICA OS",text:"A local-first research and engineering environment for knowledge infrastructure, edge computation and analytical workflows. It is under development; no production-grade operating-system claim is made."},
    ru:{title:"ERICA OS",text:"Локальная исследовательская и инженерная среда для инфраструктуры знаний, edge-вычислений и аналитических процессов. Проект развивается; утверждение о готовой промышленной ОС не делается."}
   },
   spatial:{
    en:{title:"Golden Greens Spatial Product System",text:"A browser-based spatial configurator demonstration. The web demo demonstrates digital configuration and does not prove physical manufacture, installation or field validation."},
    ru:{title:"Golden Greens Spatial Product System",text:"Браузерная демонстрация пространственного конфигуратора. Она показывает цифровую конфигурацию, но не подтверждает физическое производство, монтаж или полевую валидацию."}
   },
   sep:{
    en:{title:"Sovereign Engineering Platform",text:"An engineering architecture and evidence-contract initiative. Its public maturity remains concept/design; it is not presented as a certified or completed commercial product."},
    ru:{title:"Sovereign Engineering Platform",text:"Инженерная архитектура и работа над контрактами доказательств. Публичная зрелость остаётся на уровне концепции и проектирования; платформа не представляется сертифицированным или завершённым коммерческим продуктом."}
   },
   colloid:{
    en:{title:"Colloidal gold / plant interface",text:"A research hypothesis about the fate of gold at plant and rhizosphere interfaces. Uptake routes, chemical speciation, mass balance and practical recovery remain to be separately validated."},
    ru:{title:"Коллоидное золото / интерфейс растения",text:"Исследовательская гипотеза о судьбе золота на границе растения и ризосферы. Пути поглощения, химическая форма, материальный баланс и практическое извлечение требуют отдельной проверки."}
   }
  }
 };
 function activeLanguage(){return document.documentElement.dataset.language==="ru"?"ru":"en";}
 function renderDetail(diagram,key){
  const panel=document.querySelector('[data-detail-panel="'+diagram+'"]');
  const item=content[diagram]&&content[diagram][key];
  if(!panel||!item)return;
  const language=activeLanguage();
  const translated=item[language]||item.en;
  const title=panel.querySelector("[data-detail-title]");
  const text=panel.querySelector("[data-detail-text]");
  if(title)title.textContent=translated.title;
  if(text)text.textContent=translated.text;
  const heading=panel.querySelector("span");
  if(heading)heading.textContent=String(Object.keys(content[diagram]).indexOf(key)+1).padStart(2,"0")+" / "+diagram.toUpperCase();
 }
 function select(button){
  const diagram=button.dataset.diagram;
  const key=button.dataset.key;
  if(!content[diagram]||!content[diagram][key])return;
  document.querySelectorAll('[data-diagram="'+diagram+'"]').forEach(item=>{
   const selected=item===button;
   item.setAttribute("aria-pressed",String(selected));
   item.classList.toggle("is-selected",selected);
  });
  renderDetail(diagram,key);
 }
 document.addEventListener("click",event=>{
  const button=event.target.closest("button[data-diagram][data-key]");
  if(button)select(button);
 });
 document.addEventListener("bio:language",()=>{
  document.querySelectorAll("button[data-diagram][data-key][aria-pressed=true]").forEach(button=>{
   renderDetail(button.dataset.diagram,button.dataset.key);
  });
 });
 document.querySelectorAll("button[data-diagram][data-key][aria-pressed=true]").forEach(button=>{
  renderDetail(button.dataset.diagram,button.dataset.key);
 });
})();