(() => {
  "use strict";
  const root=document.documentElement,body=document.body;
  const track=document.getElementById("scroll-track"),stage=document.getElementById("scene-stage");
  const planes=track?Array.from(track.querySelectorAll(".scene-plane[data-scene]")):[];
  const sceneReadout=document.getElementById("scene-readout"),hint=document.getElementById("scroll-hint");
  const DEPTH=1800,sceneIds=planes.map(plane=>plane.id),sceneNames=["ORIGIN","PHILOSOPHY"];
  let activeIndex=-1,timeline=null,media=null;

  if(!track||!stage||planes.length!==2){
    body.dataset.spatialMode="static";window.bioSpatialMode="static";window.bioSpatialProgress=0;window.bioSpatialReady=true;return;
  }
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

  function setSceneAccess(index,enhanced){
    if(index===activeIndex&&enhanced)return;
    activeIndex=index;root.dataset.activeScene=String(index);
    planes.forEach((plane,position)=>{
      const active=enhanced?position===index:true;
      plane.inert=!active;plane.setAttribute("aria-hidden",String(!active));
      plane.classList.toggle("is-active",enhanced&&active);
      plane.style.pointerEvents=enhanced&&!active?"none":"auto";
    });
    if(sceneReadout)sceneReadout.textContent=String(index).padStart(2,"0")+" / "+sceneNames[index];
    document.dispatchEvent(new CustomEvent("bio:scene",{detail:{index,id:sceneIds[index],enhanced}}));
  }

  function publishProgress(value,enhanced){
    const progress=clamp(Number(value)||0,0,1),cameraZ=progress*DEPTH;
    window.bioSpatialProgress=progress;
    root.dataset.sceneProgress=progress.toFixed(4);
    root.dataset.cameraTargetZ=cameraZ.toFixed(1);
    root.style.setProperty("--scene-progress",progress.toFixed(4));
    setSceneAccess(progress<.5?0:1,enhanced);
    if(hint)hint.style.opacity=progress>.025?"0":"1";
    document.dispatchEvent(new CustomEvent("bio:progress",{detail:{progress,cameraZ,enhanced}}));
  }

  function setMetrics(){
    stage.style.setProperty("--scene-perspective",clamp(window.innerWidth*1.08,1050,1750)+"px");
  }
  function setDepthLayers(){
    planes.forEach(plane=>plane.querySelectorAll("[data-depth]").forEach(layer=>{
      const depth=Number(layer.dataset.depth);
      if(Number.isFinite(depth))layer.style.setProperty("--layer-z",depth+"px");
    }));
  }

  function staticMode(reason){
    body.classList.remove("spatial-enhanced");body.dataset.spatialMode="static";
    window.bioSpatialMode="static";root.dataset.spatialFallbackReason=reason||"static fallback";
    planes.forEach(plane=>{
      plane.inert=false;plane.setAttribute("aria-hidden","false");plane.classList.remove("is-active");
      plane.style.removeProperty("pointer-events");plane.style.removeProperty("transform");
      plane.style.removeProperty("opacity");plane.style.removeProperty("visibility");
    });
    activeIndex=-1;publishProgress(0,false);window.bioSpatialReady=true;
  }

  function startSpatialMode(){
    setMetrics();setDepthLayers();
    body.classList.add("spatial-enhanced");body.dataset.spatialMode="3d-scroll";
    window.bioSpatialMode="3d-scroll";
    const [origin,philosophy]=planes;
    const originLayers=Array.from(origin.querySelectorAll(".plane-layer"));
    const philosophyLayers=Array.from(philosophy.querySelectorAll(".plane-layer"));

    window.gsap.set(origin,{z:0,rotationY:0,rotationX:0,force3D:true,transformOrigin:"50% 50%"});
    window.gsap.set(philosophy,{z:-DEPTH,rotationY:8,rotationX:-1.6,force3D:true,transformOrigin:"50% 50%"});
    window.gsap.set(originLayers,{autoAlpha:1});window.gsap.set(philosophyLayers,{autoAlpha:0});

    timeline=window.gsap.timeline({
      defaults:{ease:"none"},
      scrollTrigger:{
        id:"biodigital-origin-philosophy",trigger:track,start:"top top",end:"bottom bottom",
        scrub:true,invalidateOnRefresh:true,
        onUpdate:self=>publishProgress(self.progress,true),
        onRefresh:self=>publishProgress(self.progress,true)
      }
    });
    timeline.to(origin,{z:-DEPTH,rotationY:-8,rotationX:1.6,duration:1},0);
    timeline.to(philosophy,{z:0,rotationY:0,rotationX:0,duration:1},0);
    timeline.to(originLayers,{autoAlpha:0,duration:1},0);
    timeline.to(philosophyLayers,{autoAlpha:1,duration:1},0);

    function navigate(event){
      const link=event.target.closest('a[href="#origin"],a[href="#philosophy"]');
      if(!link||!timeline||!timeline.scrollTrigger)return;
      const index=sceneIds.indexOf(link.getAttribute("href").slice(1));
      if(index<0)return;
      event.preventDefault();
      const trigger=timeline.scrollTrigger;
      window.scrollTo({top:index===0?trigger.start:trigger.end,behavior:"smooth"});
    }
    document.addEventListener("click",navigate);

    function refresh(){setMetrics();window.ScrollTrigger.refresh();}
    window.addEventListener("resize",refresh,{passive:true});window.addEventListener("load",refresh,{once:true});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refresh);
    Promise.all(Array.from(track.querySelectorAll("img")).map(image=>image.decode?image.decode().catch(()=>undefined):Promise.resolve())).then(refresh);

    publishProgress(0,true);window.bioSpatialReady=true;
    return ()=>{
      document.removeEventListener("click",navigate);window.removeEventListener("resize",refresh);
      if(timeline&&timeline.scrollTrigger)timeline.scrollTrigger.kill();
      if(timeline)timeline.kill();timeline=null;
      planes.forEach(plane=>{plane.style.removeProperty("pointer-events");plane.classList.remove("is-active");plane.inert=false;plane.setAttribute("aria-hidden","false");});
      body.classList.remove("spatial-enhanced");activeIndex=-1;
    };
  }

  if(!window.gsap||!window.ScrollTrigger||typeof window.gsap.matchMedia!=="function"){
    staticMode("GSAP / ScrollTrigger unavailable");return;
  }
  try{
    window.gsap.registerPlugin(window.ScrollTrigger);
    media=window.gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)",startSpatialMode);
    media.add("(prefers-reduced-motion: reduce)",()=>staticMode("prefers-reduced-motion"));
    window.addEventListener("pagehide",()=>{if(media)media.revert();},{once:true});
  }catch(error){
    console.error("BIO-DIGITAL spatial controller initialization failed:",error);
    staticMode("controller initialization error");
  }
})();