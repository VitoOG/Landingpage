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
{name:"tablet-768",width:768,height:1024},
{name:"mobile-390",width:390,height:844},
{name:"mobile-360",width:360,height:800},
{name:"mobile-320",width:320,height:640}
];
const failures=[],warnings=[],records=[],screenshots=[],pageErrors=[],consoleErrors=[],contexts=new Map();
function fail(s){failures.push(s)}
function warn(s){warnings.push(s)}
async function contextFor(v,reduced=false){
 const key=v.name+(reduced?"-reduced":"");
 if(!contexts.has(key))contexts.set(key,await browser.newContext({
  viewport:{width:v.width,height:v.height},deviceScaleFactor:1,
  isMobile:v.width<=760,hasTouch:v.width<=760,reducedMotion:reduced?"reduce":"no-preference"
 }));
 return contexts.get(key);
}
async function inspectPage(page,v){
 await page.goto(baseUrl+"/experimental/",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.querySelectorAll(".tunnel-ring").length===40&&document.querySelectorAll(".tunnel-rib").length===16);
 const start=await page.evaluate(()=>({
  width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
  scrollHeight:document.documentElement.scrollHeight,
  rings:document.querySelectorAll(".tunnel-ring").length,
  ribs:document.querySelectorAll(".tunnel-rib").length,
  helices:document.querySelectorAll(".tunnel-helix").length,
  particles:document.querySelectorAll(".tunnel-particle").length,
  visibleRings:Number(document.documentElement.dataset.visibleRings),
  legacyCanvas:!!document.querySelector("#world-canvas"),
  legacyChapters:document.querySelectorAll(".chapter").length,
  cameraZ:document.documentElement.dataset.cameraZ
 }));
 if(start.scrollWidth>v.width+1)fail(v.name+": horizontal overflow "+start.scrollWidth+" > "+v.width);
 if(start.rings!==40)fail(v.name+": expected 40 cross-sections, got "+start.rings);
 if(start.ribs!==16)fail(v.name+": expected 16 longitudinal rails, got "+start.ribs);
 if(start.helices!==4)fail(v.name+": expected four helical rails, got "+start.helices);
 if(start.particles<50)fail(v.name+": insufficient depth particles "+start.particles);
 if(start.visibleRings<20)fail(v.name+": far field contains too few visible rings "+start.visibleRings);
 if(start.legacyCanvas||start.legacyChapters)fail(v.name+": legacy exhibition implementation is loaded");
 if(start.scrollHeight<v.height*6)fail(v.name+": camera travel runway is too short");
 const startShot=path.join(outputDir,v.name+"-start.png");
 await page.screenshot({path:startShot});screenshots.push(startShot);

 const maxScroll=await page.evaluate(()=>Math.max(1,document.documentElement.scrollHeight-window.innerHeight));
 await page.evaluate(max=>window.scrollTo(0,max*(280/6400)),maxScroll);
 await page.waitForTimeout(100);
 const approach=await page.evaluate(()=>({
  cameraZ:Number(document.documentElement.dataset.cameraZ),
  visibleRings:Number(document.documentElement.dataset.visibleRings),
  firstRingVisible:document.documentElement.dataset.firstRingVisible==="true"
 }));
 if(Math.abs(approach.cameraZ-280)>2)fail(v.name+": portal approach camera coordinate is incorrect ("+approach.cameraZ+")");
 if(!approach.firstRingVisible)fail(v.name+": first portal disappeared before threshold crossing");
 if(v.name==="desktop-1440"||v.name==="mobile-390"){
  const crossingApproach=path.join(outputDir,v.name+"-crossing-approach.png");
  await page.screenshot({path:crossingApproach});screenshots.push(crossingApproach);
 }

 await page.evaluate(max=>window.scrollTo(0,max*(320/6400)),maxScroll);
 await page.waitForTimeout(100);
 const crossing=await page.evaluate(()=>({
  cameraZ:Number(document.documentElement.dataset.cameraZ),
  visibleRings:Number(document.documentElement.dataset.visibleRings),
  firstRingVisible:document.documentElement.dataset.firstRingVisible==="true",
  nextRingVisible:document.documentElement.dataset.nextRingVisible==="true"
 }));
 if(Math.abs(crossing.cameraZ-320)>2)fail(v.name+": portal crossing camera coordinate is incorrect ("+crossing.cameraZ+")");
 if(crossing.firstRingVisible)fail(v.name+": near portal remained visible after crossing the camera");
 if(!crossing.nextRingVisible)fail(v.name+": next portal did not remain visible after crossing");
 if(crossing.visibleRings<10)fail(v.name+": tunnel did not retain enough geometry after crossing");
 if(v.name==="desktop-1440"||v.name==="mobile-390"){
  const crossingExit=path.join(outputDir,v.name+"-crossing-exit.png");
  await page.screenshot({path:crossingExit});screenshots.push(crossingExit);
 }

 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight*.5));
 await page.waitForTimeout(100);
 const middle=await page.evaluate(()=>({
  cameraZ:Number(document.documentElement.dataset.cameraZ),
  visibleRings:Number(document.documentElement.dataset.visibleRings),
  progress:document.querySelector("#progress").getBoundingClientRect().width
 }));
 if(middle.cameraZ<2500)fail(v.name+": camera translation below expected mid-travel");
 if(middle.visibleRings<12)fail(v.name+": tunnel collapses before middle travel ("+middle.visibleRings+" rings)");
 if(middle.progress<v.width*.45)fail(v.name+": progress bar did not advance");
 const middleShot=path.join(outputDir,v.name+"-middle.png");
 await page.screenshot({path:middleShot});screenshots.push(middleShot);
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 await page.waitForTimeout(100);
 const end=await page.evaluate(()=>({
  cameraZ:Number(document.documentElement.dataset.cameraZ),
  visibleRings:Number(document.documentElement.dataset.visibleRings),
  progress:document.querySelector("#progress").getBoundingClientRect().width
 }));
 if(end.cameraZ<6300)fail(v.name+": camera did not reach exit travel coordinate");
 if(end.visibleRings<10)fail(v.name+": tunnel disappears at end field ("+end.visibleRings+" rings)");
 if(end.progress<v.width-3)fail(v.name+": progress did not reach 100%");
 const endShot=path.join(outputDir,v.name+"-end.png");
 await page.screenshot({path:endShot});screenshots.push(endShot);
 return {viewport:v,start,crossing:{approach,crossing},middle,end};
}
async function axeCheck(page){
 await page.addScriptTag({content:axe.source});
 const result=await page.evaluate(()=>window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));
 const violations=result.violations.map(v=>({
  id:v.id,impact:v.impact,help:v.help,
  nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))
 }));
 const severe=violations.filter(v=>v.impact==="critical"||v.impact==="serious");
 if(severe.length)fail("desktop: "+severe.length+" serious/critical accessibility violations");
 if(violations.length)warn("desktop: "+violations.length+" accessibility findings");
 return {passes:result.passes.length,violations};
}
const browser=await chromium.launch({headless:true,args:["--use-gl=swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
try{
 for(const v of viewports){
  const page=await (await contextFor(v)).newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror",e=>pageErrors.push(v.name+": "+String(e)));
  page.on("console",m=>{if(m.type()==="error")consoleErrors.push(v.name+": "+m.text())});
  records.push(await inspectPage(page,v));
  if(v.name==="desktop-1440")records.push({accessibility:await axeCheck(page)});
  await page.close();
 }
 const mobile=viewports.find(v=>v.name==="mobile-390");
 const reduced=await (await contextFor(mobile,true)).newPage();
 await reduced.goto(baseUrl+"/experimental/",{waitUntil:"domcontentloaded"});
 await reduced.waitForFunction(()=>document.querySelectorAll(".tunnel-ring").length===40);
 await reduced.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight*.5));
 await reduced.waitForTimeout(100);
 const reducedState=await reduced.evaluate(()=>({
  cameraZ:Number(document.documentElement.dataset.cameraZ),
  visibleRings:Number(document.documentElement.dataset.visibleRings)
 }));
 if(reducedState.cameraZ!==0)fail("reduced motion: camera must remain stationary");
 if(reducedState.visibleRings<20)fail("reduced motion: tunnel geometry must remain visible");
 records.push({reducedMotion:reducedState});
 await reduced.close();
 pageErrors.forEach(e=>fail("browser error: "+e));
 consoleErrors.forEach(e=>warn("console error: "+e));
 const report={generatedAt:new Date().toISOString(),baseUrl,viewports,records,screenshots,pageErrors,consoleErrors,warnings,failures,result:failures.length?"FAIL":"PASS"};
 await fs.writeFile(path.join(outputDir,"report.json"),JSON.stringify(report,null,2));
 await fs.writeFile(path.join(outputDir,"summary.md"),[
 "# BIO-DIGITAL Perspective Camera Audit","",
 "Result: **"+report.result+"**","",
 "Failures: "+failures.length,"Warnings: "+warnings.length,"Screenshots: "+screenshots.length,"",
 "## Failures",...(failures.length?failures.map(x=>"- "+x):["- None"]),"",
 "## Warnings",...(warnings.length?warnings.map(x=>"- "+x):["- None"]),"",
 "Full measurements and accessibility findings are in report.json."
 ].join("\n"));
 console.log(JSON.stringify({result:report.result,failures,warnings,screenshots:screenshots.length,pageErrors:pageErrors.length}));
 if(failures.length)process.exitCode=1;
}finally{
 await Promise.all([...contexts.values()].map(c=>c.close().catch(()=>undefined)));
 await browser.close();
}
