(() => {
 "use strict";
 const body=document.body,world=document.querySelector(".world"),chapters=[...document.querySelectorAll('.chapter[data-scene="0"],.chapter[data-scene="1"]')];
 if(!world||chapters.length!==2)return;
 const svgNS="http://www.w3.org/2000/svg";
 const stage=document.createElement("div");stage.className="camera-tunnel";stage.setAttribute("aria-hidden","true");
 stage.innerHTML='<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="cameraGlow"><stop offset="0" stop-color="#C7FF72" stop-opacity=".16"/><stop offset="1" stop-color="#C7FF72" stop-opacity="0"/></radialGradient></defs><ellipse class="tunnel-glow" cx="980" cy="450" rx="520" ry="390"/><g class="portal-set"><path class="portal portal--a" d="M720 92 C1010 92 1265 220 1265 450 C1265 680 1010 808 720 808 C430 808 175 680 175 450 C175 220 430 92 720 92Z"/><path class="portal portal--b" d="M720 190 C950 190 1150 290 1150 450 C1150 610 950 710 720 710 C490 710 290 610 290 450 C290 290 490 190 720 190Z"/><path class="portal portal--c" d="M720 275 C900 275 1040 345 1040 450 C1040 555 900 625 720 625 C540 625 400 555 400 450 C400 345 540 275 720 275Z"/><path class="portal portal--d" d="M720 335 C840 335 930 385 930 450 C930 515 840 565 720 565 C600 565 510 515 510 450 C510 385 600 335 720 335Z"/><path class="portal portal--e" d="M720 385 C790 385 840 414 840 450 C840 486 790 515 720 515 C650 515 600 486 600 450 C600 414 650 385 720 385Z"/></g><path class="tunnel-axis" d="M0 450H1440 M980 0V900"/></svg>';
 world.appendChild(stage);
 const portals=[...stage.querySelectorAll(".portal")],reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 chapters.forEach(el=>el.dataset.cameraScene=el.dataset.scene);
 body.classList.add("spatial-camera-ready");
 let raf=0,lastY=-1;
 function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
 function render(){
  raf=0;
  const vh=innerHeight||1,scrollY=window.scrollY||0;
  const origin=chapters[0],philosophy=chapters[1];
  const originCenter=origin.offsetTop+origin.offsetHeight*.5;
  const philosophyCenter=philosophy.offsetTop+philosophy.offsetHeight*.5;
  const span=Math.max(1,philosophyCenter-originCenter);
  const progress=clamp((scrollY+vh*.5-originCenter)/span,0,1);
  const phase=progress*Math.PI*.5;
  portals.forEach((portal,i)=>{
   const depth=i+1,scale=clamp(.24+progress*.58+depth*.095,.18,1.35);
   const drift=(i-2)*progress*18;
   portal.style.transform='translate3d('+drift+'px,'+(drift*.34)+'px,0) scale('+scale.toFixed(4)+')';
   portal.style.opacity=String(clamp(.18+progress*.55+(4-i)*.055,.12,.88));
  });
  const sceneState=chapters.map((el,index)=>{
   const rect=el.getBoundingClientRect(),center=rect.top+rect.height*.5;
   const distance=(center-vh*.5)/vh;
   const proximity=clamp(1-Math.abs(distance)*.76,0,1);
   const z=-Math.min(1100,Math.abs(distance)*720);
   const scale=.46+proximity*.54;
   const x=(index===0?-1:1)*Math.min(12,Math.abs(distance)*10);
   el.style.transform='perspective(1400px) translate3d('+x.toFixed(2)+'px,0,'+z.toFixed(1)+'px) scale('+scale.toFixed(4)+')';
   el.style.opacity=String(.28+proximity*.72);
   const layers=el.querySelectorAll(".origin-artwork,.origin-content,.philosophy-stage,.philosophy-visual");\n   layers.forEach((layer,layerIndex)=>{const depth=[-42,18,28,-34][layerIndex]||0;layer.style.transform="translate3d(0,0,"+(depth*progress).toFixed(1)+"px)";});\n   return distance;
  });
  stage.style.setProperty("--camera-progress",progress.toFixed(4));
  lastY=scrollY;
 }
 function request(){if(reduced){chapters.forEach(el=>{el.style.transform="none";el.style.opacity="1"});return;}if(!raf)raf=requestAnimationFrame(render);}
 addEventListener("scroll",request,{passive:true});
 addEventListener("resize",request,{passive:true});
 addEventListener("pageshow",request);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)request();});
 request();
})();