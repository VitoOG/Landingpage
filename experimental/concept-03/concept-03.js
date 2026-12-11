(() => {
 "use strict";
 const html=document.documentElement;
 const body=document.body;
 const canvas=document.getElementById("matter-field");
 const stage=document.getElementById("visual-stage");
 const liquid=document.getElementById("liquid-object");
 const langButton=document.getElementById("language-toggle");
 const motionButton=document.getElementById("motion-toggle");
 const progressBar=document.getElementById("page-progress");
 const stageIndex=document.getElementById("stage-caption-index");
 const stageState=document.getElementById("stage-caption-state");
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const mobileQuery=window.matchMedia("(max-width: 700px)");
 let language="en",paused=reduced,gl=null,ctx2d=null,program=null;
 let buffers={},locations={},count=0,dpr=1,width=1,height=1;
 let targetMorph=0,currentMorph=0,activeStage=0,raf=0,startTime=performance.now();
 let pointerX=0,pointerY=0,lastScroll=0,needsStaticDraw=true;
 const stageCaptions=[
  ["01 / MATERIAL","COLLOIDAL GOLD","МАТЕРИАЛ / КОЛЛОИДНОЕ ЗОЛОТО"],
  ["02 / DISPERSION","PARTICLE FIELD","ДИСПЕРСИЯ / ПОЛЕ ЧАСТИЦ"],
  ["03 / INTERFACE","ROOT NETWORK","ИНТЕРФЕЙС / КОРНЕВАЯ СЕТЬ"],
  ["04 / MATERIAL FATE","THREE POSSIBLE ROUTES","СУДЬБА МАТЕРИАЛА / ТРИ ВОЗМОЖНЫХ ПУТИ"]
 ];
 const fates={
  surface:{
   en:"Gold may remain associated with the outer root surface or material around it. That is retention at an interface — not proof that the plant has internalised the particles.",
   ru:"Золото может оставаться связанным с внешней поверхностью корня или окружающим её материалом. Это удержание на интерфейсе, но не доказательство проникновения частиц внутрь растения."
  },
  particle:{
   en:"Some studies report nanoparticle uptake and transport in particular plant systems; others report limited or no direct uptake under their tested conditions. Species and particle properties matter.",
   ru:"Некоторые исследования описывают поглощение и перенос наночастиц в определённых растительных системах; другие обнаруживают ограниченное или отсутствующее прямое поглощение в изученных условиях. Важны вид растения и свойства частиц."
  },
  ionic:{
   en:"Gold may change form in the rhizosphere. In some research, ionic gold was taken up and reduced to nanoparticle forms within plant tissues. That is not the same pathway as direct particle uptake.",
   ru:"Золото может менять форму в ризосфере. В ряде исследований ионное золото поглощалось и восстанавливалось до наночастиц внутри растительных тканей. Это не тот же механизм, что прямое поглощение готовых частиц."
  }
 };

 function setLanguage(next){
  language=next;html.lang=next;html.dataset.language=next;
  document.querySelectorAll("[data-en][data-ru]").forEach(el=>{
   const value=el.getAttribute("data-"+next);
   if(value!==null)el.textContent=value;
  });
  document.querySelectorAll("[data-html-en][data-html-ru]").forEach(el=>{
   const value=el.getAttribute("data-html-"+next);
   if(value!==null)el.innerHTML=value;
  });
  langButton.textContent=next==="en"?"RU":"EN";
  langButton.setAttribute("aria-label",next==="en"?"Switch language to Russian":"Переключить язык на английский");
  updateFateDescription();
  updateStageCaption();
 }
 function updateFateDescription(){
  const selected=document.querySelector(".fate-option.is-selected");
  if(!selected)return;
  const key=selected.dataset.fate;
  document.getElementById("fate-description").textContent=fates[key][language];
 }
 function updateStageCaption(){
  const item=stageCaptions[activeStage]||stageCaptions[0];
  stageIndex.textContent=item[0];
  stageState.textContent=language==="en"?item[1]:item[2];
 }
 langButton.addEventListener("click",()=>setLanguage(language==="en"?"ru":"en"));

 document.querySelectorAll("[data-fate]").forEach(button=>{
  button.addEventListener("click",()=>{
   document.querySelectorAll("[data-fate]").forEach(item=>{
    const active=item===button;
    item.classList.toggle("is-selected",active);
    item.setAttribute("aria-pressed",String(active));
   });
   stage.dataset.fate=button.dataset.fate;
   updateFateDescription();
  });
 });

 function randomFactory(seed){
  let value=seed>>>0;
  return function(){
   value=(value*1664525+1013904223)>>>0;
   return value/4294967296;
  };
 }
 function cubic(a,b,c,d,t){
  const mt=1-t;
  return [
   mt*mt*mt*a[0]+3*mt*mt*t*b[0]+3*mt*t*t*c[0]+t*t*t*d[0],
   mt*mt*mt*a[1]+3*mt*mt*t*b[1]+3*mt*t*t*c[1]+t*t*t*d[1],
   mt*mt*mt*a[2]+3*mt*mt*t*b[2]+3*mt*t*t*c[2]+t*t*t*d[2]
  ];
 }
 function makeRootPaths(){
  const paths=[];
  const trunk=[];
  for(let i=0;i<180;i++){
   const t=i/179;
   trunk.push([Math.sin(t*5.2)*.035,.9-t*1.85,.035*Math.cos(t*7)]);
  }
  paths.push(trunk);
  for(let level=0;level<7;level++){
   const y=.42-level*.19;
   for(const side of [-1,1]){
    const length=.28+level*.075;
    const start=[Math.sin((.9-y)*2)*.03,y,.03*Math.sin(level)];
    const end=[side*length,y-.29-(level%2)*.055,.11*Math.sin(level*1.7+side)];
    const path=[];
    for(let i=0;i<90;i++)path.push(cubic(start,[side*.08,y-.11,.07],[side*length*.68,end[1]+.04,-.05],end,i/89));
    paths.push(path);
    const mid=cubic(start,[side*.08,y-.11,.07],[side*length*.68,end[1]+.04,-.05],end,.58);
    const subEnd=[end[0]+side*(.18+(level%3)*.035),end[1]-.23,end[2]+.08*side];
    const sub=[];
    for(let i=0;i<62;i++)sub.push(cubic(mid,[mid[0]+side*.07,mid[1]-.06,mid[2]],[subEnd[0]-side*.06,subEnd[1]+.04,subEnd[2]],subEnd,i/61));
    paths.push(sub);
   }
  }
  return paths;
 }
 function makeGeometry(total){
  const rand=randomFactory(79);
  const drop=new Float32Array(total*3);
  const cloud=new Float32Array(total*3);
  const roots=new Float32Array(total*3);
  const seed=new Float32Array(total);
  const paths=makeRootPaths();
  for(let i=0;i<total;i++){
   const u=(i+.5)/total;
   const y=1-2*u;
   const theta=Math.acos(Math.max(-1,Math.min(1,y)));
   const phi=i*2.399963229728653;
   const radius=.68*(1-.18*y);
   drop[i*3]=radius*Math.sin(theta)*Math.cos(phi);
   drop[i*3+1]=radius*Math.cos(theta)+.08;
   drop[i*3+2]=radius*Math.sin(theta)*Math.sin(phi);
   const az=rand()*Math.PI*2;
   const zz=rand()*2-1;
   const planar=Math.sqrt(1-zz*zz);
   const spread=.23+Math.pow(rand(),.72)*1.12;
   cloud[i*3]=Math.cos(az)*planar*spread*1.13;
   cloud[i*3+1]=zz*spread*.93;
   cloud[i*3+2]=Math.sin(az)*planar*spread*.55;
   const path=paths[Math.floor(rand()*paths.length)];
   const rootPoint=path[Math.floor(rand()*path.length)];
   roots[i*3]=rootPoint[0]+(rand()-.5)*.045;
   roots[i*3+1]=rootPoint[1]+(rand()-.5)*.045;
   roots[i*3+2]=rootPoint[2]+(rand()-.5)*.09;
   seed[i]=rand();
  }
  return {drop,cloud,roots,seed};
 }
 const vertexSource=[
  "attribute vec3 aDrop;",
  "attribute vec3 aCloud;",
  "attribute vec3 aRoot;",
  "attribute float aSeed;",
  "uniform float uMorph;",
  "uniform float uTime;",
  "uniform float uPointerX;",
  "uniform float uPointerY;",
  "uniform float uPointScale;",
  "uniform float uMobile;",
  "uniform float uAspect;",
  "varying float vSeed;",
  "varying float vMorph;",
  "varying float vAlpha;",
  "varying vec3 vColour;",
  "mat2 rotate2d(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}",
  "void main(){",
  " float first=smoothstep(.04,.96,uMorph);",
  " float second=smoothstep(1.04,1.96,uMorph);",
  " vec3 p=mix(aDrop,aCloud,first);",
  " p=mix(p,aRoot,second);",
  " float drift=sin(uTime*.52+aSeed*26.0)*.014;",
  " p.x+=drift;",
  " p.xz=rotate2d(uPointerX*.19+sin(uTime*.11)*.035)*p.xz;",
  " p.yz=rotate2d(uPointerY*.12+cos(uTime*.09)*.025)*p.yz;",
  " vec2 position=vec2(p.x*.68+.32,p.y*.78);",
  " position.x*=min(1.0,1.28/uAspect);",
  " position.x=mix(position.x,p.x*.88,uMobile);",
  " gl_Position=vec4(position,0.0,1.0);",
  " float size=(1.0+aSeed*1.55)*(1.0+p.z*.13);",
  " gl_PointSize=clamp(size*uPointScale,1.0,8.0);",
  " vec3 gold=vec3(.83,.65,.34);",
  " vec3 mineral=vec3(.91,.88,.79);",
  " vec3 lime=vec3(.78,1.0,.45);",
  " vec3 iris=vec3(.65,.63,1.0);",
  " vec3 col=mix(gold,mineral,first*.7);",
  " col=mix(col,lime,second*.86);",
  " col=mix(col,iris,smoothstep(.65,1.28,uMorph)*.24);",
  " vColour=col;vSeed=aSeed;vMorph=uMorph;",
  " vAlpha=.45+.48*(.5+.5*sin(uTime*.32+aSeed*14.0));",
  "}"
 ].join("\n");
 const fragmentSource=[
  "precision mediump float;",
  "varying float vSeed;",
  "varying float vMorph;",
  "varying float vAlpha;",
  "varying vec3 vColour;",
  "void main(){",
  " vec2 uv=gl_PointCoord-.5;",
  " float d=length(uv);",
  " float core=1.0-smoothstep(.04,.24,d);",
  " float halo=exp(-d*13.0)*.42;",
  " float alpha=max(core,halo)*vAlpha;",
  " vec3 colour=vColour*(.72+core*.7);",
  " gl_FragColor=vec4(colour,alpha);",
  "}"
 ].join("\n");
 function compileShader(context,type,source){
  const shader=context.createShader(type);
  context.shaderSource(shader,source);
  context.compileShader(shader);
  if(!context.getShaderParameter(shader,context.COMPILE_STATUS)){
   const error=context.getShaderInfoLog(shader)||"Unknown shader compilation error";
   context.deleteShader(shader);throw new Error(error);
  }
  return shader;
 }
 function initWebGL(){
  try{
   gl=canvas.getContext("webgl",{alpha:true,antialias:false,powerPreference:"low-power",depth:false,stencil:false});
   if(!gl)return false;
   const vertex=compileShader(gl,gl.VERTEX_SHADER,vertexSource);
   const fragment=compileShader(gl,gl.FRAGMENT_SHADER,fragmentSource);
   program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||"Program link error");
   gl.useProgram(program);
   locations={
    drop:gl.getAttribLocation(program,"aDrop"),
    cloud:gl.getAttribLocation(program,"aCloud"),
    root:gl.getAttribLocation(program,"aRoot"),
    seed:gl.getAttribLocation(program,"aSeed"),
    morph:gl.getUniformLocation(program,"uMorph"),
    time:gl.getUniformLocation(program,"uTime"),
    pointerX:gl.getUniformLocation(program,"uPointerX"),
    pointerY:gl.getUniformLocation(program,"uPointerY"),
    pointScale:gl.getUniformLocation(program,"uPointScale"),
    mobile:gl.getUniformLocation(program,"uMobile"),
    aspect:gl.getUniformLocation(program,"uAspect")
   };
   const geometry=makeGeometry(count);
   Object.keys({drop:1,cloud:1,roots:1,seed:1}).forEach(key=>{
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,geometry[key],gl.STATIC_DRAW);
    buffers[key]=buffer;
   });
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
   gl.disable(gl.DEPTH_TEST);
   gl.clearColor(0,0,0,0);
   return true;
  }catch(error){
   console.warn("WebGL Living Thread unavailable:",error);
   gl=null;program=null;return false;
  }
 }
 function bindAttribute(name,buffer,size){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.enableVertexAttribArray(locations[name]);
  gl.vertexAttribPointer(locations[name],size,gl.FLOAT,false,0,0);
 }
 function resize(){
  dpr=Math.min(window.devicePixelRatio||1,1.45);
  width=Math.max(1,Math.floor(window.innerWidth*dpr));
  height=Math.max(1,Math.floor(window.innerHeight*dpr));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  if(gl){
   gl.viewport(0,0,width,height);
   gl.useProgram(program);
   gl.uniform1f(locations.aspect,width/height);
   gl.uniform1f(locations.mobile,mobileQuery.matches?1:0);
   gl.uniform1f(locations.pointScale,dpr*(mobileQuery.matches?.94:1.04));
  }else if(ctx2d){
   ctx2d.setTransform(dpr,0,0,dpr,0,0);
  }
  needsStaticDraw=true;
 }
 function drawWebGL(time){
  if(!gl||!program)return;
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  bindAttribute("drop",buffers.drop,3);
  bindAttribute("cloud",buffers.cloud,3);
  bindAttribute("root",buffers.roots,3);
  bindAttribute("seed",buffers.seed,1);
  gl.uniform1f(locations.morph,currentMorph);
  gl.uniform1f(locations.time,time);
  gl.uniform1f(locations.pointerX,pointerX);
  gl.uniform1f(locations.pointerY,pointerY);
  gl.drawArrays(gl.POINTS,0,count);
 }
 function drawFallback(time){
  if(!ctx2d)return;
  ctx2d.clearRect(0,0,window.innerWidth,window.innerHeight);
  const first=Math.max(0,Math.min(1,currentMorph));
  const second=Math.max(0,Math.min(1,currentMorph-1));
  const ease=(v)=>v*v*(3-2*v);
  const a=ease(first),b=ease(second);
  const geometry=fallbackGeometry;
  const w=window.innerWidth,h=window.innerHeight;
  const centerX=mobileQuery.matches?w*.5:w*.73;
  const centerY=mobileQuery.matches?h*.26:h*.51;
  const scale=Math.min(w,h)*.34;
  for(let i=0;i<count;i++){
   const j=i*3;
   const x0=geometry.drop[j],y0=geometry.drop[j+1];
   const x1=geometry.cloud[j],y1=geometry.cloud[j+1];
   const x2=geometry.roots[j],y2=geometry.roots[j+1];
   const x=(x0+(x1-x0)*a)+(x2-(x0+(x1-x0)*a))*b;
   const y=(y0+(y1-y0)*a)+(y2-(y0+(y1-y0)*a))*b;
   const px=centerX+x*scale+Math.sin(time*.4+i)*.5;
   const py=centerY-y*scale;
   ctx2d.beginPath();ctx2d.arc(px,py,.7+geometry.seed[i]*1.2,0,Math.PI*2);
   const hue=currentMorph<.8?"214,177,108":(currentMorph<1.6?"231,225,212":"199,255,114");
   ctx2d.fillStyle="rgba("+hue+","+(0.35+geometry.seed[i]*.42)+")";ctx2d.fill();
  }
 }
 let fallbackGeometry=null;
 function render(now){
  const delta=Math.min(48,now-lastScroll);
  lastScroll=now;
  if(!paused&&!reduced){
   currentMorph+=(targetMorph-currentMorph)*.055;
   if(Math.abs(targetMorph-currentMorph)<.001)currentMorph=targetMorph;
  }else currentMorph=targetMorph;
  const time=(now-startTime)*.001;
  if(gl)drawWebGL(time);else drawFallback(time);
  liquid.style.opacity=String(Math.max(0,1-currentMorph*.92));
  liquid.style.transform="translateY(-50%) rotate("+(-4+currentMorph*11)+"deg) scale("+(1-currentMorph*.18)+")";
  if(!paused&&!reduced&&!document.hidden)raf=requestAnimationFrame(render);
 }
 function start(){
  if(raf)cancelAnimationFrame(raf);
  if(paused||reduced){renderStatic();return;}
  lastScroll=performance.now();raf=requestAnimationFrame(render);
 }
 function stop(){
  if(raf){cancelAnimationFrame(raf);raf=0;}
  renderStatic();
 }
 function renderStatic(){
  currentMorph=targetMorph;
  if(gl)drawWebGL((performance.now()-startTime)*.001);
  else drawFallback((performance.now()-startTime)*.001);
  liquid.style.opacity=String(Math.max(0,1-currentMorph*.92));
 }
 function activateStage(panel){
  const stageNumber=Number(panel.dataset.stage)||0;
  activeStage=stageNumber;
  targetMorph=Number(panel.dataset.morph)||0;
  stage.dataset.stage=String(stageNumber);
  stageCaptionIndex.textContent=stageCaptions[stageNumber][0];
  stageCaptionState.textContent=language==="en"?stageCaptions[stageNumber][1]:stageCaptions[stageNumber][2];
 }
 const stageObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){
    activateStage(entry.target);
    if(paused||reduced)renderStatic();
   }
  });
 },{rootMargin:"-42% 0px -42% 0px",threshold:0});
 document.querySelectorAll(".story-panel").forEach(panel=>stageObserver.observe(panel));
 const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}
  });
 },{threshold:.12});
 document.querySelectorAll(".panel-copy,.panel-margin,.name-origin-title,.name-definitions article,.name-origin-quote,.evidence-layout>div,.evidence-sequence li,.literature h2,.literature-intro,.paper,.finale-mark,.finale h2,.finale-thesis").forEach(el=>{
  el.setAttribute("data-reveal","");revealObserver.observe(el);
 });
 function updateProgress(){
  const max=document.documentElement.scrollHeight-window.innerHeight;
  const amount=max>0?window.scrollY/max:0;
  progressBar.style.width=(amount*100).toFixed(2)+"%";
 }
 window.addEventListener("scroll",updateProgress,{passive:true});
 window.addEventListener("pointermove",event=>{
  pointerX=(event.clientX/window.innerWidth-.5)*2;
  pointerY=(event.clientY/window.innerHeight-.5)*2;
 });
 window.addEventListener("resize",()=>{resize();if(paused||reduced)renderStatic();});
 motionButton.addEventListener("click",()=>{
  paused=!paused;
  body.classList.toggle("motion-paused",paused);
  motionButton.textContent=paused?"▶":"Ⅱ";
  motionButton.setAttribute("aria-pressed",String(paused));
  motionButton.setAttribute("aria-label",paused?"Resume motion":"Pause motion");
  if(paused)stop();else start();
 });
 document.addEventListener("visibilitychange",()=>{
  if(document.hidden)stop();
  else if(!paused&&!reduced)start();else renderStatic();
 });

 count=mobileQuery.matches?850:1550;
 const webglReady=initWebGL();
 if(!webglReady){
  fallbackGeometry=makeGeometry(count);
  ctx2d=canvas.getContext("2d");
  if(!ctx2d)canvas.style.display="none";
 }
 resize();
 setLanguage("en");
 updateProgress();
 if(paused||reduced)renderStatic();else start();
})();