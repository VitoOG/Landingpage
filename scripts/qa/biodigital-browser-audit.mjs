import { chromium } from "playwright";
import axe from "axe-core";
import fs from "node:fs/promises";
import path from "node:path";

const baseUrl=process.env.BIO_DIGITAL_BASE_URL||"http://127.0.0.1:8081";
const outputDir=process.env.BIO_DIGITAL_AUDIT_DIR||"artifacts/biodigital-spatial";
await fs.mkdir(outputDir,{recursive:true});

const viewports=[
  {name:"desktop-1920",width:1920,height:1080},
  {name:"desktop-1440",width:1440,height:900},
  {name:"laptop-1366",width:1366,height:768},
  {name:"tablet-1024",width:1024,height:768},
  {name:"tablet-768",width:768,height:1024},
  {name:"mobile-390",width:390,height:844},
  {name:"mobile-320",width:320,height:640}
];
const failures=[],warnings=[],records=[],screenshots=[],pageErrors=[],consoleErrors=[];
function fail(message){failures.push(message);}
function warn(message){warnings.push(message);}
function assert(condition,message){if(!condition)fail(message);}

async function settle(page){
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.waitForTimeout(70);
}
async function goToProgress(page,progress){
  const target=await page.evaluate(p=>{
    const trigger=window.ScrollTrigger&&window.ScrollTrigger.getById("biodigital-origin-philosophy");
    return trigger?trigger.start+(trigger.end-trigger.start)*p:null;
  },progress);
  if(target===null)throw new Error("ScrollTrigger biodigital-origin-philosophy was not created");
  await page.evaluate(y=>{document.documentElement.style.scrollBehavior="auto";window.scrollTo(0,y);},target);
  await settle(page);
}
async function readState(page){
  return page.evaluate(()=>{
    const origin=document.getElementById("origin"),philosophy=document.getElementById("philosophy");
    const opacity=selector=>Number.parseFloat(getComputedStyle(document.querySelector(selector)).opacity);
    const readZ=element=>window.gsap?Number(window.gsap.getProperty(element,"z")):0;
    return {
      mode:window.bioSpatialMode,ready:window.bioSpatialReady,
      progress:Number(window.bioSpatialProgress||0),
      cameraZ:Number(document.documentElement.dataset.cameraZ||"0"),
      targetCameraZ:Number(document.documentElement.dataset.cameraTargetZ||"0"),
      activeScene:Number(document.documentElement.dataset.activeScene),
      zOrigin:readZ(origin),
      zPhilosophy:readZ(philosophy),
      originOpacity:opacity("#origin .scene-copy"),
      philosophyOpacity:opacity("#philosophy .scene-copy"),
      originInert:origin.inert,philosophyInert:philosophy.inert,
      originAria:origin.getAttribute("aria-hidden"),philosophyAria:philosophy.getAttribute("aria-hidden"),
      sceneReadout:document.getElementById("scene-readout").textContent,
      ringCount:document.querySelectorAll(".tunnel-ring").length,
      ribCount:document.querySelectorAll(".tunnel-rib").length,
      helixCount:document.querySelectorAll(".tunnel-helix").length,
      particleCount:document.querySelectorAll(".tunnel-particle").length,
      scrollWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,
      perspective:getComputedStyle(document.getElementById("scene-stage")).perspective
    };
  });
}
async function auditViewport(browser,viewport){
  const context=await browser.newContext({
    viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1,
    isMobile:viewport.width<=760,hasTouch:viewport.width<=760,reducedMotion:"no-preference"
  });
  const page=await context.newPage();page.setDefaultTimeout(20000);
  page.on("pageerror",error=>pageErrors.push(viewport.name+": "+String(error)));
  page.on("console",message=>{if(message.type()==="error")consoleErrors.push(viewport.name+": "+message.text());});
  await page.goto(baseUrl+"/experimental/",{waitUntil:"domcontentloaded"});
  await page.addStyleTag({content:"html{scroll-behavior:auto!important}"});
  await page.waitForFunction(()=>window.bioSpatialReady===true&&window.ScrollTrigger);
  await page.waitForFunction(()=>document.querySelectorAll(".tunnel-ring").length===40);
  await settle(page);

  const start=await readState(page);
  assert(start.mode==="3d-scroll",viewport.name+": CSS 3D mode did not activate");
  assert(start.ready,viewport.name+": controller did not become ready");
  assert(start.progress<.01,viewport.name+": initial progress is not zero");
  assert(Math.abs(start.zOrigin)<2,viewport.name+": ORIGIN must start at z=0 (got "+start.zOrigin+")");
  assert(Math.abs(start.zPhilosophy+1800)<2,viewport.name+": PHILOSOPHY must start at z=-1800 (got "+start.zPhilosophy+")");
  assert(start.originOpacity>.98,viewport.name+": ORIGIN layers are not visible at start");
  assert(start.philosophyOpacity<.02,viewport.name+": incoming PHILOSOPHY should be hidden at start");
  assert(start.activeScene===0&&!start.originInert&&start.originAria==="false",viewport.name+": ORIGIN accessibility state is incorrect");
  assert(start.philosophyInert&&start.philosophyAria==="true",viewport.name+": PHILOSOPHY should start inert");
  assert(start.ringCount===40&&start.ribCount===16&&start.helixCount===4&&start.particleCount===56,viewport.name+": tunnel geometry counts differ");
  assert(start.scrollWidth<=viewport.width+1,viewport.name+": horizontal overflow at start ("+start.scrollWidth+")");
  assert(start.perspective!=="none",viewport.name+": shared perspective was not applied");

  if(viewport.name==="desktop-1440"||viewport.name==="mobile-390"){
    const screenshot=path.join(outputDir,viewport.name+"-origin.png");
    await page.screenshot({path:screenshot,fullPage:false});screenshots.push(screenshot);
  }

  await goToProgress(page,.5);
  const midpoint=await readState(page);
  assert(Math.abs(midpoint.progress-.5)<.015,viewport.name+": midpoint progress mismatch");
  assert(Math.abs(midpoint.zOrigin+900)<28,viewport.name+": outgoing plane should be near z=-900 (got "+midpoint.zOrigin+")");
  assert(Math.abs(midpoint.zPhilosophy+900)<28,viewport.name+": incoming plane should be near z=-900 (got "+midpoint.zPhilosophy+")");
  assert(midpoint.originOpacity>.35&&midpoint.originOpacity<.65,viewport.name+": ORIGIN fade is not at midpoint");
  assert(midpoint.philosophyOpacity>.35&&midpoint.philosophyOpacity<.65,viewport.name+": PHILOSOPHY fade is not at midpoint");
  assert(Math.abs(midpoint.cameraZ-900)<24,viewport.name+": SVG camera is not synchronized to 900px");
  assert(Math.abs(midpoint.targetCameraZ-900)<24,viewport.name+": controller camera target is not synchronized");
  assert(midpoint.activeScene===1,viewport.name+": midpoint scene focus did not switch");
  assert(midpoint.philosophyAria==="false"&&!midpoint.philosophyInert,viewport.name+": incoming plane is not accessible");
  assert(midpoint.originAria==="true"&&midpoint.originInert,viewport.name+": outgoing plane remains keyboard-accessible");
  assert(midpoint.scrollWidth<=viewport.width+1,viewport.name+": horizontal overflow at midpoint");
  if(viewport.name==="desktop-1440"||viewport.name==="mobile-390"){
    const screenshot=path.join(outputDir,viewport.name+"-origin-philosophy-midpoint.png");
    await page.screenshot({path:screenshot,fullPage:false});screenshots.push(screenshot);
  }

  await goToProgress(page,1);
  const end=await readState(page);
  assert(end.progress>.99,viewport.name+": end progress did not reach one");
  assert(Math.abs(end.zOrigin+1800)<2,viewport.name+": ORIGIN must end at z=-1800");
  assert(Math.abs(end.zPhilosophy)<2,viewport.name+": PHILOSOPHY must end at z=0");
  assert(end.originOpacity<.02&&end.philosophyOpacity>.98,viewport.name+": end scene layers are incorrect");
  assert(Math.abs(end.cameraZ-1800)<25,viewport.name+": SVG tunnel camera did not reach 1800px");
  assert(end.activeScene===1&&!end.philosophyInert&&end.philosophyAria==="false",viewport.name+": PHILOSOPHY end state is not accessible");
  assert(end.scrollWidth<=viewport.width+1,viewport.name+": horizontal overflow at end");
  if(viewport.name==="desktop-1440"||viewport.name==="mobile-390"){
    const screenshot=path.join(outputDir,viewport.name+"-philosophy.png");
    await page.screenshot({path:screenshot,fullPage:false});screenshots.push(screenshot);
  }

  let accessibility=null;
  if(viewport.name==="desktop-1440"){
    await goToProgress(page,0);await page.addScriptTag({content:axe.source});
    accessibility=await page.evaluate(async()=>{
      const result=await window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
      return {passes:result.passes.length,violations:result.violations.map(item=>({
        id:item.id,impact:item.impact,help:item.help,
        nodes:item.nodes.map(node=>({target:node.target,summary:node.failureSummary}))
      }))};
    });
    const serious=accessibility.violations.filter(item=>item.impact==="serious"||item.impact==="critical");
    assert(serious.length===0,"desktop-1440: serious/critical axe findings: "+serious.map(item=>item.id).join(", "));
    if(accessibility.violations.length)warn("desktop-1440: "+accessibility.violations.length+" non-serious axe findings");
  }
  await context.close();
  return {viewport:start,midpoint,end,accessibility};
}
async function auditStaticMode(browser,reason){
  const context=await browser.newContext({
    viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,
    reducedMotion:reason==="reduced-motion"?"reduce":"no-preference"
  });
  if(reason==="cdn-fallback")await context.route("https://cdn.jsdelivr.net/**",route=>route.abort());
  const page=await context.newPage();page.on("pageerror",error=>pageErrors.push(reason+": "+String(error)));
  await page.goto(baseUrl+"/experimental/",{waitUntil:"domcontentloaded"});
  await page.addStyleTag({content:"html{scroll-behavior:auto!important}"});
  await page.waitForFunction(()=>window.bioSpatialReady===true);
  const state=await readState(page);
  assert(state.mode==="static",reason+": spatial enhancement should be disabled");
  assert(state.cameraZ===0,reason+": static mode must keep camera stationary");
  const accessible=await page.locator(".scene-plane").evaluateAll(planes=>
    planes.length===2&&planes.every(plane=>!plane.inert&&plane.getAttribute("aria-hidden")==="false")
  );
  assert(accessible,reason+": both complete scene planes must remain accessible");
  const visible=await page.locator(".scene-plane").evaluateAll(planes=>
    planes.every(plane=>getComputedStyle(plane).display!=="none"&&getComputedStyle(plane).visibility!=="hidden")
  );
  assert(visible,reason+": both static compositions must remain visible");
  assert(state.scrollWidth<=391,reason+": horizontal overflow");
  const screenshot=path.join(outputDir,"mobile-390-"+reason+".png");
  await page.screenshot({path:screenshot,fullPage:false});screenshots.push(screenshot);
  await context.close();return {state,accessible,visible};
}

const browser=await chromium.launch({headless:true,args:["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
try{
  for(const viewport of viewports)records.push(await auditViewport(browser,viewport));
  records.push({reducedMotion:await auditStaticMode(browser,"reduced-motion")});
  records.push({cdnFallback:await auditStaticMode(browser,"cdn-fallback")});
  pageErrors.forEach(message=>fail("page error: "+message));
  consoleErrors.forEach(message=>warn("console error: "+message));
  const report={generatedAt:new Date().toISOString(),baseUrl,viewports,records,screenshots,pageErrors,consoleErrors,warnings,failures,result:failures.length?"FAIL":"PASS"};
  await fs.writeFile(path.join(outputDir,"report.json"),JSON.stringify(report,null,2));
  await fs.writeFile(path.join(outputDir,"summary.md"),[
    "# BIO-DIGITAL ORIGIN to PHILOSOPHY spatial audit","",
    "Result: **"+report.result+"**","",
    "Failures: "+failures.length,"Warnings: "+warnings.length,"Screenshots: "+screenshots.length,"",
    "## Failures",...(failures.length?failures.map(value=>"- "+value):["- None"]),"",
    "## Warnings",...(warnings.length?warnings.map(value=>"- "+value):["- None"]),"",
    "Full Z positions, opacity values and axe details are in report.json."
  ].join("\n"));
  console.log(JSON.stringify({result:report.result,failures,warnings,screenshots:screenshots.length,pageErrors:pageErrors.length}));
  if(failures.length)process.exitCode=1;
}finally{await browser.close();}
