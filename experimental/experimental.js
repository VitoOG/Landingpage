(() => {
 "use strict";
 const root=document.documentElement;
 const languageButton=document.getElementById("language-toggle");
 const motionButton=document.getElementById("motion-toggle");
 const canvas=document.getElementById("living-matrix");
 const ctx=canvas&&canvas.getContext("2d");
 if(!canvas||!ctx)return;
 let language="en",width=0,height=0,dpr=1,points=[],raf=0,activeScene="ORIGIN";
 const pointer={x:-1000,y:-1000,down:false};
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const palette={
  ORIGIN:["199,255,114","164,160,255","231,225,212"],
  PHILOSOPHY:["199,255,114","164,160,255","231,225,212"],
  BIOLOGY:["199,255,114","119,196,143","231,225,212"],
  ENGINEERING:["164,160,255","199,255,114","231,225,212"],
  INTELLIGENCE:["164,160,255","199,255,114","231,225,212"],
  INTEGRATION:["199,255,114","164,160,255","231,225,212"],
  RESEARCH:["223,192,108","199,255,114","231,225,212"],
  CONTACT:["199,255,114","164,160,255","231,225,212"]
 };
 function rgba(index,alpha){return "rgba("+palette[activeScene][index%3]+","+alpha+")";}
 function setLanguage(next){
  language=next;root.dataset.language=next;root.lang=next;
  document.querySelectorAll("[data-en][data-ru]").forEach(el=>{
   const value=el.dataset[next];
   if(value!==undefined)el.textContent=value;
  });
  document.querySelectorAll("[data-html-en][data-html-ru]").forEach(el=>{
   const value=el.getAttribute("data-html-"+next);
   if(value!==null)el.innerHTML=value;
  });
  languageButton.textContent=next==="en"?"RU":"EN";
  languageButton.setAttribute("aria-label",next==="en"?"Switch language to Russian":"Переключить язык на английский");
 }
 languageButton.addEventListener("click",()=>setLanguage(language==="en"?"ru":"en"));
 function resize(){
  dpr=Math.min(window.devicePixelRatio||1,1.5);
  width=window.innerWidth;height=window.innerHeight;
  canvas.width=Math.floor(width*dpr);canvas.height=Math.floor(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const mobile=width<700;
  const count=Math.max(28,Math.min(mobile?48:118,Math.floor(width*height/(mobile?11500:7200))));
  points=Array.from({length:count},(_,i)=>{
   const angle=Math.random()*Math.PI*2;
   return {x:Math.random()*width,y:Math.random()*height,
    vx:Math.cos(angle)*(.08+Math.random()*.16),vy:Math.sin(angle)*(.08+Math.random()*.16),
    size:.5+Math.random()*1.5,phase:Math.random()*Math.PI*2,seed:i};
  });
 }
 function draw(){
  ctx.clearRect(0,0,width,height);
  const time=Date.now()*.00012;
  const moving=!reduced&&!document.body.classList.contains("motion-paused")&&document.visibilityState==="visible";
  for(let i=0;i<points.length;i++){
   const p=points[i];
   if(moving){
    p.x+=p.vx+Math.sin(time+p.phase)*.12;p.y+=p.vy+Math.cos(time+p.phase)*.12;
    if(p.x<-5)p.x=width+5;if(p.x>width+5)p.x=-5;
    if(p.y<-5)p.y=height+5;if(p.y>height+5)p.y=-5;
    const dx=p.x-pointer.x,dy=p.y-pointer.y,dist=Math.hypot(dx,dy);
    if(dist<145&&dist>0){const force=(1-dist/145)*(pointer.down?1.7:.34);p.x+=dx/dist*force;p.y+=dy/dist*force;}
   }
   for(let j=i+1;j<points.length;j++){
    const q=points[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);
    if(d<112){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=rgba((p.seed+q.seed)%3,(1-d/112)*.17);ctx.lineWidth=.55;ctx.stroke();}
   }
   ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
   ctx.fillStyle=rgba(p.seed%3,.22+(Math.sin(time+p.phase)+1)*.12);ctx.fill();
  }
  if(moving)raf=requestAnimationFrame(draw);
 }
 function start(){if(!reduced&&!raf)raf=requestAnimationFrame(draw);else draw();}
 function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
 const sceneObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){
    const section=entry.target;activeScene=section.dataset.scene||"ORIGIN";
    document.getElementById("matrix-mode").textContent="MATRIX / "+activeScene;
    const activeLink=document.querySelector('.chapter-nav a[href="#'+section.id+'"]');
    document.querySelectorAll(".chapter-nav a").forEach(a=>a.classList.toggle("is-active",a===activeLink));
   }
  });
 },{rootMargin:"-42% 0px -42% 0px",threshold:0});
 document.querySelectorAll("[data-scene]").forEach(section=>sceneObserver.observe(section));
 const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}});
 },{threshold:.12});
 document.querySelectorAll(".scene-head,.philosophy-statement,.philosophy-copy,.biology-intro,.biology-art,.engineering-heading,.engineering-drawing,.intelligence-layout,.integration-top,.integration-map,.research-heading,.research-feature,.research-index,.contact-composition,.closing-manifesto").forEach(el=>{
  el.setAttribute("data-reveal","");revealObserver.observe(el);
 });
 window.addEventListener("pointermove",e=>{
  pointer.x=e.clientX;pointer.y=e.clientY;
  const readout=document.getElementById("matrix-coordinates");
  readout.textContent="FIELD "+(e.clientX/Math.max(1,width)).toFixed(2)+" / "+(e.clientY/Math.max(1,height)).toFixed(2);
 });
 window.addEventListener("pointerdown",()=>{pointer.down=true;});
 window.addEventListener("pointerup",()=>{pointer.down=false;});
 window.addEventListener("pointerleave",()=>{pointer.x=-1000;pointer.y=-1000;pointer.down=false;});
 window.addEventListener("resize",()=>{resize();draw();});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")start();else stop();});
 motionButton.addEventListener("click",()=>{
  const paused=document.body.classList.toggle("motion-paused");
  motionButton.setAttribute("aria-pressed",String(paused));motionButton.textContent=paused?"▶":"Ⅱ";
  if(paused)stop();else start();
 });
 document.getElementById("year").textContent=String(new Date().getFullYear());
 resize();setLanguage("en");if(!reduced)start();else draw();
})();