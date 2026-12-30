(() => {
  'use strict';
  const svg=document.getElementById('tunnel-svg');
  const ribLayer=document.getElementById('tunnel-ribs');
  const helixLayer=document.getElementById('tunnel-helices');
  const ringLayer=document.getElementById('tunnel-rings');
  const particleLayer=document.getElementById('tunnel-particles');
  const readout=document.getElementById('camera-readout');
  const depthReadout=document.getElementById('depth-readout');
  const progressBar=document.getElementById('scroll-progress-bar')||document.getElementById('progress');
  const hint=document.getElementById('scroll-hint');
  const track=document.getElementById('scroll-track')||document.getElementById('main');
  if(!svg||!ribLayer||!helixLayer||!ringLayer||!particleLayer||!track)return;

  const NS='http://www.w3.org/2000/svg';
  const ringCount=40;
  const ringSpacing=300;
  const firstDistance=340;
  const ribCount=16;
  const helixCount=4;
  const sampleCount=64;
  const travelDistance=6400;
  const focalLength=960;
  const farClip=9800;
  const nearClip=42;
  const palette=['#c7ff72','#a4a0ff','#e7e1d4','#c7ff72','#a4a0ff'];
  const ringNodes=[];
  const ribNodes=[];
  const helixNodes=[];
  const particleNodes=[];
  let width=0,height=0,raf=0,sections=[];
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function node(name,attrs){
    const el=document.createElementNS(NS,name);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));
    return el;
  }
  function dimensions(){
    const rect=svg.getBoundingClientRect();
    return {width:Math.max(1,rect.width),height:Math.max(1,rect.height)};
  }
  function profile(index,angle,scale=1){
    const phase=index*.145;
    const twist=index*.026+Math.sin(phase*1.4)*.045;
    const a=angle+twist;
    const wave=1+.048*Math.sin(3*angle+phase*1.15)+.026*Math.cos(5*angle-phase*.82);
    const rx=.91*(1+.035*Math.sin(phase*.9))*wave*scale;
    const ry=.86*(1+.038*Math.cos(phase*1.1))*wave*scale;
    const cx=.035*Math.sin(phase*.85);
    const cy=.026*Math.cos(phase*1.25);
    return {x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry};
  }
  function project(point,distance){
    const perspective=focalLength/(focalLength+distance);
    return {
      x:width*.5+point.x*width*.52*perspective,
      y:height*.5+point.y*height*.56*perspective,
      scale:perspective
    };
  }
  function makePath(points){
    let d='';
    for(let i=0;i<points.length;i++){
      const p=points[i];
      d+=(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2);
    }
    return d;
  }
  function build(){
    const size=dimensions();
    width=size.width;height=size.height;
    svg.setAttribute('viewBox','0 0 '+width.toFixed(1)+' '+height.toFixed(1));
    ribLayer.replaceChildren();helixLayer.replaceChildren();ringLayer.replaceChildren();particleLayer.replaceChildren();
    ringNodes.length=0;ribNodes.length=0;helixNodes.length=0;particleNodes.length=0;
    sections=Array.from({length:ringCount},(_,i)=>Array.from({length:sampleCount},(_,k)=>profile(i,k*Math.PI*2/sampleCount)));
    for(let i=0;i<ringCount;i++){
      const color=palette[i%palette.length];
      const outer=node('path',{class:'tunnel-ring',stroke:color});
      const echo=node('path',{class:'tunnel-ring-echo'});
      ringLayer.append(outer,echo);
      ringNodes.push({outer,echo,index:i});
    }
    for(let r=0;r<ribCount;r++){
      const path=node('path',{class:'tunnel-rib'+(r%4===0?' is-energy':'')});
      ribLayer.appendChild(path);
      ribNodes.push({path,angle:r*Math.PI*2/ribCount});
    }
    for(let h=0;h<helixCount;h++){
      const path=node('path',{class:'tunnel-helix'});
      helixLayer.appendChild(path);
      helixNodes.push({path,angle:h*Math.PI*2/helixCount});
    }
    let seed=73129;
    function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
    for(let i=0;i<56;i++){
      const circle=node('circle',{class:'tunnel-particle',r:(1.1+random()*1.7).toFixed(2)});
      const item={
        circle,
        x:(random()*2-1)*.92,
        y:(random()*2-1)*.88,
        z:180+random()*(farClip-220),
        alpha:.12+random()*.32,
        color:i%4===0?'#c7ff72':'#e7e1d4'
      };
      circle.style.setProperty('--particle-color',item.color);
      particleLayer.appendChild(circle);
      particleNodes.push(item);
    }
    document.documentElement.dataset.tunnelRings=String(ringCount);
    document.documentElement.dataset.tunnelRibs=String(ribCount);
    document.documentElement.dataset.tunnelHelices=String(helixCount);
  }
  function updateGeometry(cameraZ){
    let visibleRings=0;
    let firstRingVisible=false;
    let nextRingVisible=false;
    for(const item of ringNodes){
      const distance=firstDistance+item.index*ringSpacing-cameraZ;
      if(distance<=nearClip||distance>=farClip){
        item.outer.setAttribute('d','');
        item.echo.setAttribute('d','');
        continue;
      }
      const points=sections[item.index].map(p=>project(p,distance));
      item.outer.setAttribute('d',makePath(points)+'Z');
      const echoPoints=sections[item.index].map(p=>project({x:p.x*.91,y:p.y*.91},distance));
      item.echo.setAttribute('d',makePath(echoPoints)+'Z');
      const opacity=clamp(.86-distance/12500,.18,.78);
      item.outer.style.opacity=opacity.toFixed(3);
      item.echo.style.opacity=(opacity*.42).toFixed(3);
      if(item.index===0)firstRingVisible=true;
      if(item.index===1)nextRingVisible=true;
      visibleRings++;
    }
    for(const item of ribNodes){
      const points=[];
      for(let i=0;i<ringCount;i++){
        const distance=firstDistance+i*ringSpacing-cameraZ;
        if(distance<=nearClip||distance>=farClip)continue;
        const p=project(profile(i,item.angle),distance);
        points.push(p);
      }
      item.path.setAttribute('d',points.length>1?makePath(points):'');
    }
    for(const item of helixNodes){
      const points=[];
      for(let i=0;i<ringCount;i++){
        const distance=firstDistance+i*ringSpacing-cameraZ;
        if(distance<=nearClip||distance>=farClip)continue;
        const angle=item.angle+i*.115;
        const p=project(profile(i,angle,1.015),distance);
        points.push(p);
      }
      item.path.setAttribute('d',points.length>1?makePath(points):'');
    }
    for(const item of particleNodes){
      const distance=item.z-cameraZ;
      if(distance<=nearClip||distance>=farClip){
        item.circle.setAttribute('display','none');
        continue;
      }
      const p=project({x:item.x,y:item.y},distance);
      item.circle.setAttribute('display','');
      item.circle.setAttribute('cx',p.x.toFixed(2));
      item.circle.setAttribute('cy',p.y.toFixed(2));
      item.circle.style.opacity=(item.alpha*clamp(1-distance/farClip,.15,1)).toFixed(3);
    }
    document.documentElement.dataset.visibleRings=String(visibleRings);
    document.documentElement.dataset.firstRingVisible=String(firstRingVisible);
    document.documentElement.dataset.nextRingVisible=String(nextRingVisible);
  }
  function render(){
    raf=0;
    const maxScroll=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
    const progress=clamp(Number.isFinite(window.bioSpatialProgress)?window.bioSpatialProgress:window.scrollY/maxScroll,0,1);
    const cameraZ=reduced?0:progress*travelDistance;
    updateGeometry(cameraZ);
    if(readout)readout.textContent=String(Math.round(cameraZ)).padStart(4,'0');
    if(depthReadout)depthReadout.textContent=progress<.12?'FAR FIELD':progress<.82?'TUNNEL / THRESHOLD':'DEEP FIELD';
    if(progressBar)progressBar.style.width=(progress*100).toFixed(2)+'%';
    if(hint)hint.style.opacity=progress>.025?'0':'1';
    document.documentElement.dataset.cameraZ=cameraZ.toFixed(1);
    document.documentElement.dataset.cameraProgress=progress.toFixed(3);
  }
  function requestRender(){if(!raf)raf=requestAnimationFrame(render);}
  let lastWidth=0,lastHeight=0;
  function onResize(){
    const size=dimensions();
    if(Math.abs(size.width-lastWidth)>1||Math.abs(size.height-lastHeight)>1){
      lastWidth=size.width;lastHeight=size.height;build();
    }
    requestRender();
  }
  build();
  const initial=dimensions();lastWidth=initial.width;lastHeight=initial.height;
  window.addEventListener('scroll',requestRender,{passive:true});
  document.addEventListener('bio:progress',requestRender);
  window.addEventListener('resize',onResize,{passive:true});
  window.addEventListener('pageshow',requestRender);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestRender();});
  requestRender();
})();
