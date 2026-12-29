(() => {
 "use strict";
 const root=document.documentElement,body=document.body;
 const canvas=document.getElementById("world-canvas");
 const languageButton=document.getElementById("language-toggle");
 const motionButton=document.getElementById("motion-toggle");
 const progressBar=document.getElementById("scroll-progress-bar");
 const sceneLabel=document.getElementById("world-scene");
 const depthLabel=document.getElementById("world-depth");
  const scaleLabel=document.getElementById("world-coordinate");
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 let language="en",activeScene=0,raf=0,paused=false,gl=null,program=null,contextLost=false,travelProgress=0;
 let uniforms={},startTime=performance.now(),lastPointer=[.5,.5],lastFrameTime=0;
 const finePointer=window.matchMedia("(hover: hover) and (pointer: fine)").matches;
 const fallback=document.getElementById("world-fallback");
 const sceneNames={
   en:["ORIGIN","PHILOSOPHY","BIOLOGY","ENGINEERING","INTELLIGENCE","INTEGRATION","RESEARCH","CONTACT"],
   ru:["ИСТОК","ФИЛОСОФИЯ","БИОЛОГИЯ","ИНЖЕНЕРИЯ","ИНТЕЛЛЕКТ","ИНТЕГРАЦИЯ","ИССЛЕДОВАНИЯ","КОНТАКТ"]
  };
  const scaleNotes={
   en:["BIOLOGY → ENGINEERING → COMPUTATION","PHYSICAL PROCESS / BOUNDARIES","ROOT ZONE / MATERIAL EXCHANGE","SENSORS / CONTROL / SAFETY","LOCAL INFERENCE / AUTHORITY","HARDWARE / OT / EDGE / DATA","RESEARCH / HYPOTHESIS / EVIDENCE","ENGINEERING / CONTACT"],
   ru:["БИОЛОГИЯ → ИНЖЕНЕРИЯ → ВЫЧИСЛЕНИЯ","ФИЗИЧЕСКИЙ ПРОЦЕСС / ГРАНИЦЫ","КОРНЕВАЯ ЗОНА / ОБМЕН ВЕЩЕСТВОМ","ДАТЧИКИ / УПРАВЛЕНИЕ / БЕЗОПАСНОСТЬ","ЛОКАЛЬНЫЙ ИНФЕРЕНС / ПОЛНОМОЧИЯ","HARDWARE / OT / EDGE / DATA","ИССЛЕДОВАНИЯ / ГИПОТЕЗА / ДОКАЗАТЕЛЬСТВА","ИНЖЕНЕРИЯ / КОНТАКТ"]
  };
 function setLanguage(next){
  language=next;root.lang=next;root.dataset.language=next;
  if(scaleLabel)scaleLabel.textContent=scaleNotes[next][activeScene]||scaleNotes.en[0];
  document.querySelectorAll("[data-en][data-ru]").forEach(el=>{
   const value=el.getAttribute("data-"+next);if(value!==null)el.textContent=value;
  });
  document.querySelectorAll("[data-html-en][data-html-ru]").forEach(el=>{
   const value=el.getAttribute("data-html-"+next);if(value!==null)el.innerHTML=value;
  });
  document.querySelectorAll("img[data-en-src][data-ru-src]").forEach(img=>{
   const src=img.getAttribute("data-"+next+"-src");
   const alt=img.getAttribute("data-"+next+"-alt");
   if(src)img.setAttribute("src",src);
   if(alt!==null)img.setAttribute("alt",alt);
  });
  languageButton.textContent=next==="en"?"RU":"EN";
  languageButton.setAttribute("aria-label",next==="en"?"RU — Switch language to Russian":"EN — Переключить язык на английский");
  document.dispatchEvent(new CustomEvent("bio:language",{detail:{language:next}}));
 }
 languageButton.addEventListener("click",()=>setLanguage(language==="en"?"ru":"en"));

 const vertexSource=`
 attribute vec2 aPosition;
 varying vec2 vUv;
 void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.0,1.0);}
 `;
 const fragmentSource=`
 precision highp float;
 varying vec2 vUv;
 uniform vec2 uResolution;
 uniform vec2 uPointer;
 uniform float uTime;
 uniform float uScene;
 uniform float uMotion;
 uniform float uMobile;
 uniform float uTravel;
 mat2 rotate2d(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
 float organicWave(vec3 p,float t){
   float a=sin(p.x*3.2+p.z*1.7+t*.18)*cos(p.y*3.7-p.z*2.1);
   float b=sin(p.y*5.1+p.x*1.4-t*.12)*cos(p.z*4.0+p.x*2.0);
   return a*.62+b*.38;
 }
 float sdEllipsoid(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.0)/max(k1,.0001);}
 float sdSphere(vec3 p,float r){return length(p)-r;}
 float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0);}
 float sdTorus(vec3 p,vec2 t){return length(vec2(length(p.xz)-t.x,p.y))-t.y;}
 float sdCapsule(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h)-r;}
 float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}
 float sdTunnelRing(vec3 p,float radius,float tube){
   return length(vec2(length(p.xy)-radius,p.z))-tube;
 }
 vec2 mapWorld(vec3 p){
   float t=uTime*uMotion;vec3 q=p;
   q.xz=rotate2d(.23*sin(t*.17)+uScene*.12)*q.xz;
   q.xy=rotate2d(.18*sin(t*.13+uScene*.4)+uPointer.x*.18)*q.xy;
   float d=10.0,material=0.0;

   if(uScene<.5){
     // Origin benchmark: paired cotyledon masses and a differentiated embryonic axis.
     vec3 seed=q;seed.y+=.025*sin(t*.3);
     vec3 cotA=seed-vec3(-.16,.0,0.0);
     vec3 cotB=seed-vec3(.16,.0,0.0);
     float lobeA=sdEllipsoid(cotA,vec3(.39,.72,.35))+organicWave(cotA*1.8,t)*.018;
     float lobeB=sdEllipsoid(cotB,vec3(.39,.72,.35))+organicWave(cotB*1.8,t+.7)*.018;
     float body=smin(lobeA,lobeB,.16);
     float axis=sdCapsule(seed,vec3(.0,.48,.0),vec3(.02,-.53,.02),.038);
     float radicle=sdCapsule(seed,vec3(.02,-.48,.02),vec3(.12,-1.08,.07),.027);
     float plumuleA=sdCapsule(seed,vec3(-.01,.46,.0),vec3(-.22,.84,.03),.028);
     float plumuleB=sdCapsule(seed,vec3(.0,.48,.0),vec3(.20,.80,.02),.024);
     float embryo=min(axis,min(radicle,min(plumuleA,plumuleB)));
     d=smin(body,embryo,.075);
     material=embryo<body+.08?1.0:0.0;
     float cotyledonSeam=sdCapsule(seed,vec3(-.015,-.28,-.335),vec3(.015,.34,-.335),.012);
     if(cotyledonSeam<d){d=cotyledonSeam;material=2.0;}
   }else if(uScene<1.5){
     d=sdEllipsoid(q,vec3(.42,.70,.38));
     float orbitA=sdTorus(q,vec2(.96,.016));
     float orbitB=sdTorus(q.xzy,vec2(.86,.012));
     float orbitC=sdTorus(q.yxz,vec2(.74,.01));
     if(orbitA<d){d=orbitA;material=1.0;}
     if(orbitB<d){d=orbitB;material=2.0;}
     if(orbitC<d){d=orbitC;material=2.0;}
   }else if(uScene<2.5){
     float n=organicWave(q*1.4,t);
     float pulse=sin(q.x*4.4+q.y*2.7+t*.2)*.035+cos(q.z*5.2-q.y*2.1-t*.16)*.027;
     d=sdEllipsoid(q,vec3(.54,.91,.43))+(n-.48)*.17+pulse;
     vec3 leafA=q-vec3(-.52,.25,.02);leafA.xy=rotate2d(-.72)*leafA.xy;
     vec3 leafB=q-vec3(.52,.46,-.02);leafB.xy=rotate2d(.78)*leafB.xy;
     float dlA=sdEllipsoid(leafA,vec3(.55,.16,.27))+organicWave(leafA*2.0,t)*.018;
     float dlB=sdEllipsoid(leafB,vec3(.50,.15,.25))+organicWave(leafB*2.0,t+1.0)*.018;
     d=smin(d,dlA,.22);d=smin(d,dlB,.20);
     float root1=sdCapsule(q,vec3(-.10,-.62,.02),vec3(-.36,-1.30,.0),.035);
     float root2=sdCapsule(q,vec3(.10,-.62,.0),vec3(.38,-1.27,.02),.032);
     float root3=sdCapsule(q,vec3(-.27,-1.11,.0),vec3(-.57,-1.36,.0),.018);
     d=smin(d,min(root1,min(root2,root3)),.065);
   }else if(uScene<3.5){
     vec3 frame=q;frame.xz=rotate2d(.35)*frame.xz;
     float boxShell=abs(sdBox(frame,vec3(.67,.69,.43)))-.019;
     float innerShell=abs(sdBox(frame-vec3(.0,.0,.04),vec3(.35,.38,.26)))-.014;
     float spine=sdCapsule(q,vec3(-.62,0.0,0.0),vec3(.62,0.0,0.0),.022);
     d=min(min(boxShell,innerShell),spine);material=2.0;
   }else if(uScene<4.5){
     d=sdSphere(q,.43);
     float orbitA=sdTorus(q,vec2(.82,.015));
     vec3 orbitQ=q;orbitQ.xy=rotate2d(.9)*orbitQ.xy;
     float orbitB=sdTorus(orbitQ.xzy,vec2(.91,.012));
     float nodeA=sdSphere(q-vec3(.0,.86,0.0),.065);
     float nodeB=sdSphere(q-vec3(-.78,-.22,.0),.055);
     float nodeC=sdSphere(q-vec3(.72,-.29,.0),.055);
     d=min(d,min(orbitA,min(orbitB,min(nodeA,min(nodeB,nodeC)))));
     material=2.0;
   }else if(uScene<5.5){
     float pathA=sdCapsule(q,vec3(-.82,.33,.0),vec3(-.28,.05,.0),.035);
     float pathB=sdCapsule(q,vec3(-.28,.05,.0),vec3(.22,-.20,.0),.035);
     float pathC=sdCapsule(q,vec3(.22,-.20,.0),vec3(.78,.28,.0),.035);
     float hubA=sdSphere(q-vec3(-.28,.05,0.0),.09);
     float hubB=sdSphere(q-vec3(.22,-.20,0.0),.09);
     d=min(min(pathA,min(pathB,pathC)),min(hubA,hubB));
     material=1.0;
   }else if(uScene<6.5){
     vec3 droplet=q;droplet.y+=.10;
     d=sdEllipsoid(droplet,vec3(.47,.72,.40))+organicWave(droplet*1.9,t)*.022;
     float particleA=sdSphere(q-vec3(-.58,.44,.02),.085);
     float particleB=sdSphere(q-vec3(.48,-.31,.10),.065);
     float particleC=sdSphere(q-vec3(.12,.76,-.07),.05);
     d=min(d,min(particleA,min(particleB,particleC)));
     material=1.0;
   }else{
     d=sdEllipsoid(q,vec3(.46,.68,.39));
     float halo=sdTorus(q.xzy,vec2(.94,.009));
     if(halo<d){d=halo;material=2.0;}
   }
   // Periodic transverse rings and longitudinal ribs form an open-ended tunnel.
   // The centre remains clear so each chapter's authored object stays visible.
   float tunnelRadius=1.56+.12*uTravel+.04*sin(uScene*.72);
   float ringPeriod=1.95;
   float ringZ=mod(p.z+ringPeriod*.5,ringPeriod)-ringPeriod*.5;
   float ring=sdTunnelRing(vec3(p.xy,ringZ),tunnelRadius,.02);
   float radial=length(p.xy);
   float angle=atan(p.y,p.x);
   float ribs=max(abs(radial-tunnelRadius)-.016,abs(sin(angle*12.0))*tunnelRadius-.009);
   float tunnel=min(ring,ribs);
   if(tunnel<d){d=tunnel;material=3.0;}
   return vec2(d,material);
 }
 vec3 getNormal(vec3 p){
   vec2 e=vec2(.0015,0.0);
   return normalize(vec3(mapWorld(p+e.xyy).x-mapWorld(p-e.xyy).x,mapWorld(p+e.yxy).x-mapWorld(p-e.yxy).x,mapWorld(p+e.yyx).x-mapWorld(p-e.yyx).x));
 }
 vec3 palette(float scene){
   vec3 lime=vec3(.78,1.0,.45),iris=vec3(.64,.62,1.0),mineral=vec3(.90,.88,.81),gold=vec3(.83,.64,.29);
   if(scene<.5)return lime;if(scene<1.5)return mix(iris,lime,.3);if(scene<2.5)return mix(lime,vec3(.38,.75,.48),.25);
   if(scene<4.5)return iris;if(scene<5.5)return mix(lime,iris,.45);if(scene<6.5)return gold;return mineral;
 }
 void main(){
   vec2 uv=(gl_FragCoord.xy-.5*uResolution.xy)/uResolution.y;
   uv.x-=mix(.43,.05,uMobile);
   vec2 mouse=(uPointer-.5)*vec2(uResolution.x/uResolution.y,1.0);uv+=mouse*.055;
   float t=uTime*uMotion;uv=rotate2d(.08*sin(t*.14)+uScene*.045)*uv;
   vec3 ro=vec3(0.0,0.0,-4.7-uTravel*12.0),rd=normalize(vec3(uv,1.72));
   vec3 bgA=vec3(.055,.067,.071),bgB=vec3(.085,.075,.13);
   if(uScene>2.5&&uScene<4.5)bgB=vec3(.11,.09,.19);
   if(uScene>5.5&&uScene<6.5)bgB=vec3(.13,.105,.065);
   vec3 col=mix(bgA,bgB,smoothstep(-.8,.9,uv.y)*.45);
   float halo=exp(-length(uv-vec2(.10,.05))*2.2);col+=palette(uScene)*halo*.045;
   float orbitA=abs(length(vec2(uv.x*.84,uv.y))-1.03),orbitB=abs(length(vec2(uv.x*1.1,uv.y*.7))-1.22);
   col+=palette(uScene)*exp(-orbitA*65.0)*.045;col+=vec3(.64,.62,1.0)*exp(-orbitB*75.0)*.025;
   float travel=0.0,material=0.0;bool hit=false;vec3 pos=ro;
   for(int i=0;i<62;i++){pos=ro+rd*travel;vec2 d=mapWorld(pos);if(d.x<.0018){hit=true;material=d.y;break;}travel+=d.x*.78;if(travel>22.0)break;}
   if(hit){
     vec3 n=getNormal(pos),lightDir=normalize(vec3(-.52,.77,-.65)),viewDir=normalize(ro-pos),halfDir=normalize(lightDir+viewDir);
     float diff=max(dot(n,lightDir),0.0),spec=pow(max(dot(n,halfDir),0.0),52.0),fres=pow(1.0-max(dot(n,viewDir),0.0),3.0);
     float grain=.5+.5*sin(pos.x*17.0+sin(pos.y*13.0))*cos(pos.z*16.0+pos.y*3.0),vein=abs(sin(atan(pos.y,pos.x)*18.0+pos.z*14.0+grain*5.0)),filament=smoothstep(.91,.99,vein);
     vec3 base=palette(uScene);
     if(material>2.5)base=mix(vec3(.10,.18,.18),base,.62);else if(material>1.5)base=mix(base,vec3(.64,.62,1.0),.72);else if(material>.5)base=mix(base,vec3(.90,.88,.81),.42);
     if(uScene>5.5&&uScene<6.5)base=mix(base,vec3(.91,.69,.32),.58);
     float ao=smoothstep(.0,.85,grain)*.22+.72;
     vec3 surface=base*(.16+.86*diff)*ao+vec3(1.0,.94,.78)*spec*.75+base*fres*.68+mix(base,vec3(.91,.77,.48),.6)*filament*.32+base*(.08+grain*.08);
     float rim=pow(1.0-max(dot(n,viewDir),0.0),4.0);col=surface+base*rim*.22;if(material>2.5)col+=base*.82;
     float fog=1.0-exp(-travel*.035);col=mix(col,vec3(.07,.08,.08),fog*.45);
   }
   float vignette=1.0-smoothstep(.58,1.38,length((gl_FragCoord.xy-.5*uResolution.xy)/uResolution.y)*1.15);
   col*=.72+.28*vignette;col=pow(max(col,0.0),vec3(.92));gl_FragColor=vec4(col,1.0);
 }
 `;
 function compileShader(type,source){
  const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const error=gl.getShaderInfoLog(shader)||"Unknown GLSL compile error";gl.deleteShader(shader);throw new Error(error);}
  return shader;
 }
 function setFallback(active){body.classList.toggle("webgl-fallback-active",active);if(fallback)fallback.setAttribute("aria-hidden",String(!active));}
 function initWebGL(){
  try{
   gl=canvas.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power",depth:false,stencil:false});
   if(!gl)return false;
   const vs=compileShader(gl.VERTEX_SHADER,vertexSource),fs=compileShader(gl.FRAGMENT_SHADER,fragmentSource);
   program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||"Program link error");
   gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   const position=gl.getAttribLocation(program,"aPosition");gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
   ["uResolution","uPointer","uTime","uScene","uMotion","uMobile","uTravel"].forEach(name=>uniforms[name]=gl.getUniformLocation(program,name));
   return true;
  }catch(error){console.warn("Living Matrix WebGL unavailable:",error);gl=null;return false;}
 }
 function resize(){
  const quality=window.innerWidth<700?.56:.72;const dpr=Math.min(window.devicePixelRatio||1,1.25)*quality,w=Math.max(1,Math.floor(window.innerWidth*dpr)),h=Math.max(1,Math.floor(window.innerHeight*dpr));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  if(gl&&!contextLost){gl.viewport(0,0,w,h);gl.useProgram(program);gl.uniform2f(uniforms.uResolution,w,h);gl.uniform1f(uniforms.uMobile,window.innerWidth<700?1:0);}
 }
 function draw(now){
  if(!gl||!program||contextLost)return;
  const frameInterval=1000/(window.innerWidth<700?30:45);
  if(now-lastFrameTime<frameInterval){raf=requestAnimationFrame(draw);return;}
  lastFrameTime=now;
  gl.useProgram(program);gl.uniform1f(uniforms.uTime,(now-startTime)*.001);gl.uniform1f(uniforms.uScene,activeScene);
  gl.uniform1f(uniforms.uMotion,paused||reduced||document.hidden?0:1);gl.uniform1f(uniforms.uTravel,paused||reduced?0:travelProgress);gl.uniform2f(uniforms.uPointer,lastPointer[0],lastPointer[1]);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(!paused&&!reduced&&!document.hidden&&!contextLost)raf=requestAnimationFrame(draw);
 }
 function renderStatic(){if(!gl||!program||contextLost)return;gl.useProgram(program);gl.uniform1f(uniforms.uTime,(performance.now()-startTime)*.001);gl.uniform1f(uniforms.uScene,activeScene);gl.uniform1f(uniforms.uMotion,0);gl.uniform1f(uniforms.uTravel,0);gl.uniform2f(uniforms.uPointer,lastPointer[0],lastPointer[1]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
 function start(){if(!gl||paused||reduced||contextLost||document.hidden)return;if(raf)cancelAnimationFrame(raf);lastFrameTime=0;raf=requestAnimationFrame(draw);}
 function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}renderStatic();}
 canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();contextLost=true;if(raf){cancelAnimationFrame(raf);raf=0;}gl=null;program=null;setFallback(true);});
 canvas.addEventListener("webglcontextrestored",()=>{contextLost=false;if(initWebGL()){resize();setFallback(false);if(paused||reduced)renderStatic();else start();}else setFallback(true);});
 const webglReady=initWebGL();if(!webglReady){canvas.style.display="none";setFallback(true);}else{setFallback(false);}
 function activateScene(scene){
  activeScene=Number(scene)||0;sceneLabel.textContent=String(activeScene).padStart(2,"0")+" / "+sceneNames[language][activeScene];
  if(scaleLabel)scaleLabel.textContent=scaleNotes[language][activeScene]||scaleNotes.en[0];
  const targetId=document.querySelector('[data-scene="'+activeScene+'"]')?.id;
  document.querySelectorAll(".chapter-nav a,.chapter-rail a").forEach(a=>a.classList.toggle("is-active",a.getAttribute("href")==="#"+targetId));
  if(paused||reduced)renderStatic();
 }
 const sceneObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)activateScene(entry.target.dataset.scene);}),{rootMargin:"-42% 0px -42% 0px",threshold:0});
 document.querySelectorAll("[data-scene]").forEach(section=>sceneObserver.observe(section));
 const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}}),{threshold:.12});
 document.querySelectorAll(".chapter-heading,.origin-content,.origin-art-caption,.origin-side-note,.philosophy-stage,.principle-strip,.biology-copy,.root-art,.biology-foot,.engineering-head,.blueprint,.engineering-foot,.intelligence-copy,.neural-art,.authority-line,.integration-title,.integration-river,.integration-footer,.research-art,.research-copy,.research-bottom,.contact-composition,.final-equation").forEach(el=>{el.setAttribute("data-reveal","");revealObserver.observe(el);});
 function updateProgress(){
  const max=document.documentElement.scrollHeight-window.innerHeight;
  travelProgress=max>0?Math.min(1,Math.max(0,window.scrollY/max)):0;
  const progressPercent=Math.round(travelProgress*100);
  if(depthLabel)depthLabel.textContent="DEPTH / "+String(progressPercent).padStart(3,"0")+"%";
  const visualProgress=paused||reduced?0:travelProgress;
  root.style.setProperty("--depth-progress",visualProgress.toFixed(4));
  root.style.setProperty("--depth-scale",(1+visualProgress*.38).toFixed(4));
  progressBar.style.width=(travelProgress*100).toFixed(2)+"%";
  if(paused||reduced)renderStatic();
 }
 window.addEventListener("scroll",updateProgress,{passive:true});updateProgress();
 if(finePointer)window.addEventListener("pointermove",e=>{lastPointer=[e.clientX/window.innerWidth,1-e.clientY/window.innerHeight];});
 window.addEventListener("resize",()=>{resize();if(gl&&(paused||reduced))renderStatic();});
 motionButton.addEventListener("click",()=>{paused=!paused;body.classList.toggle("motion-paused",paused);motionButton.textContent=paused?"▶":"Ⅱ";motionButton.setAttribute("aria-pressed",String(paused));motionButton.setAttribute("aria-label",paused?"Resume motion":"Pause motion");updateProgress();if(paused)stop();else start();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(!paused&&!reduced)start();else renderStatic();});
 document.getElementById("year").textContent=String(new Date().getFullYear());
 setLanguage("en");resize();if(webglReady){if(reduced)renderStatic();else start();}
})();