(() => {
  'use strict';
  const track = document.getElementById('scroll-track');
  const shell = document.getElementById('tunnel-shell');
  const particleField = document.getElementById('particle-field');
  const foregroundField = document.getElementById('foreground-field');
  const readout = document.getElementById('camera-readout');
  const depthReadout = document.getElementById('depth-readout');
  const progressBar = document.getElementById('progress');
  const hint = document.getElementById('scroll-hint');
  const world = document.getElementById('world-space');
  if (!track || !shell || !world || !particleField || !foregroundField) return;

  const NS = 'http://www.w3.org/2000/svg';
  const ringCount = 24;
  const ringStep = 280;
  const firstRingZ = -380;
  const ribCount = 12;
  const travelDistance = 6400;
  const palette = ['#c7ff72','#a4a0ff','#e7e1d4','#c7ff72','#a4a0ff'];

  function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
  function svgEl(name,attrs){
    const node=document.createElementNS(NS,name);
    Object.keys(attrs).forEach(key=>node.setAttribute(key,attrs[key]));
    return node;
  }
  function dimensions(){
    const mobile=window.innerWidth<=700;
    const width=mobile?window.innerWidth*1.38:Math.min(window.innerWidth*1.12,1600);
    const height=mobile?window.innerHeight:Math.min(window.innerHeight*1.06,1050);
    return {width,height};
  }
  function profile(index,angle,scale=1){
    const twist=index*.038+Math.sin(index*.17)*.018;
    const a=angle+twist;
    const wave=1+.052*Math.sin(3*angle+index*.19)+.026*Math.cos(5*angle-index*.13);
    const rx=421*(1+.035*Math.sin(index*.21))*wave*scale;
    const ry=298*(1+.038*Math.cos(index*.18))*wave*scale;
    const cx=500+18*Math.sin(index*.24);
    const cy=350+13*Math.cos(index*.20);
    return {x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry,z:firstRingZ-index*ringStep};
  }
  function pathForRing(index,scale=1){
    const samples=64,points=[];
    for(let k=0;k<samples;k++)points.push(profile(index,k*Math.PI*2/samples,scale));
    return 'M'+points.map((p,k)=>(k?'L':'')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ')+'Z';
  }
  function worldPoint(index,angle,scale,size){
    const point=profile(index,angle,scale);
    return {
      x:(point.x-500)/1000*size.width,
      y:(point.y-350)/700*size.height,
      z:point.z
    };
  }
  function createPortal(index,size){
    const portal=document.createElement('div');
    portal.className='portal'+(index===0?' is-near':'');
    portal.style.setProperty('--portal-color',palette[index%palette.length]);
    portal.style.transform='translate3d(-50%,-50%,'+(firstRingZ-index*ringStep)+'px) rotateZ('+(Math.sin(index*.22)*2.8).toFixed(2)+'deg)';
    const svg=svgEl('svg',{viewBox:'0 0 1000 700',preserveAspectRatio:'none','aria-hidden':'true'});
    const echo=svgEl('path',{d:pathForRing(index,1.065),class:'echo'});
    const inner=svgEl('path',{d:pathForRing(index,.82),class:'inner'});
    const outer=svgEl('path',{d:pathForRing(index),class:'outer'});
    const ticks=svgEl('path',{d:pathForRing(index,1.012),class:'ticks'});
    svg.append(echo,inner,outer,ticks);
    portal.appendChild(svg);
    shell.appendChild(portal);
  }
  function addBeam(parent,p1,p2,kind,color,opacity){
    const dx=p2.x-p1.x,dy=p2.y-p1.y,dz=p2.z-p1.z;
    const length=Math.hypot(dx,dy,dz);
    if(length<1)return;
    const axisX=dz,axisZ=-dx;
    const axisLength=Math.hypot(axisX,axisZ)||1;
    const angle=Math.acos(clamp(dy/length,-1,1));
    const midX=(p1.x+p2.x)/2,midY=(p1.y+p2.y)/2,midZ=(p1.z+p2.z)/2;
    const beam=document.createElement('i');
    beam.className='tunnel-beam'+(kind==='helix'?' is-helix':'');
    beam.style.height=length.toFixed(2)+'px';
    beam.style.marginTop=(-length/2).toFixed(2)+'px';
    beam.style.setProperty('--beam-color',color);
    beam.style.setProperty('--beam-opacity',String(opacity));
    beam.style.transform='translate3d('+midX.toFixed(2)+'px,'+midY.toFixed(2)+'px,'+midZ.toFixed(2)+'px) rotate3d('+(axisX/axisLength).toFixed(5)+',0,'+(axisZ/axisLength).toFixed(5)+','+angle.toFixed(5)+'rad)';
    parent.appendChild(beam);
  }
  function buildTunnel(){
    const size=dimensions();
    const {width,height}=size;
    shell.replaceChildren();
    particleField.replaceChildren();
    for(let i=0;i<ringCount;i++)createPortal(i,{width,height});

    for(let i=0;i<ringCount-1;i++){
      for(let r=0;r<ribCount;r++){
        const angle=r*Math.PI*2/ribCount;
        const p1=worldPoint(i,angle,1,size);
        const p2=worldPoint(i+1,angle,1,size);
        addBeam(shell,p1,p2,'rib',r%4===0?'#c7ff72':'#e7e1d4',r%4===0?.34:.22);
      }
      for(let h=0;h<4;h++){
        const p1=worldPoint(i,h*Math.PI/2+i*.18,1.018,size);
        const p2=worldPoint(i+1,h*Math.PI/2+(i+1)*.18,1.018,size);
        addBeam(shell,p1,p2,'helix','#a4a0ff',.25);
      }
    }

    let seed=73129;
    function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
    for(let i=0;i<42;i++){
      const depth=-180-random()*(ringCount*ringStep-300);
      const angle=random()*Math.PI*2;
      const radius=.28+random()*.62;
      const p=worldPoint(clamp(Math.round((-depth+firstRingZ)/ringStep),0,ringCount-1),angle,radius,size);
      const particle=document.createElement('i');
      particle.className='tunnel-particle';
      particle.style.setProperty('--px',p.x.toFixed(2)+'px');
      particle.style.setProperty('--py',p.y.toFixed(2)+'px');
      particle.style.setProperty('--pz',depth.toFixed(1)+'px');
      particle.style.setProperty('--particle-color',i%3===0?'#c7ff72':'#e7e1d4');
      particle.style.setProperty('--particle-opacity',(0.12+random()*.28).toFixed(2));
      particleField.appendChild(particle);
    }

    const edges=[
      [-.47,-.36,.42,-.22],[-.47,.36,.42,.22],[.47,-.36,-.42,-.22],[.47,.36,-.42,.22]
    ];
    edges.forEach((v,i)=>{
      const line=document.createElement('i');
      line.className='foreground-line';
      line.style.width=(width*.22)+'px';
      line.style.marginLeft=(-width*.11)+'px';
      line.style.marginTop='-.5px';
      line.style.opacity='.22';
      line.style.transform='translate3d('+(v[0]*width*.82)+'px,'+(v[1]*height*.82)+'px,220px) rotate('+Math.atan2(v[3]-v[1],v[2]-v[0])+'rad)';
      foregroundField.appendChild(line);
    });
    document.documentElement.dataset.tunnelRings=String(ringCount);
    document.documentElement.dataset.tunnelRibs=String((ringCount-1)*ribCount);
    document.documentElement.dataset.tunnelHelices=String((ringCount-1)*4);
  }

  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf=0;
  let lastWidth=window.innerWidth,lastHeight=window.innerHeight;
  function update(){
    raf=0;
    const maxScroll=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
    const progress=clamp(window.scrollY/maxScroll,0,1);
    const travel=reduced?0:progress*travelDistance;
    world.style.setProperty('--camera-z',travel.toFixed(2)+'px');
    world.style.transform='translate3d(0,0,'+travel.toFixed(2)+'px)';
    readout.textContent=String(Math.round(travel)).padStart(4,'0');
    depthReadout.textContent=progress<.12?'FAR FIELD':progress<.82?'TUNNEL / THRESHOLD':'EXIT FIELD';
    progressBar.style.width=(progress*100).toFixed(2)+'%';
    hint.style.opacity=progress>.025?'0':'1';
    document.documentElement.dataset.cameraProgress=progress.toFixed(3);
  }
  function requestUpdate(){if(!raf)raf=requestAnimationFrame(update);}
  window.addEventListener('scroll',requestUpdate,{passive:true});
  window.addEventListener('resize',()=>{
    if(window.innerWidth!==lastWidth||window.innerHeight!==lastHeight){
      lastWidth=window.innerWidth;lastHeight=window.innerHeight;buildTunnel();
    }
    requestUpdate();
  },{passive:true});
  window.addEventListener('pageshow',requestUpdate);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestUpdate();});
  buildTunnel();
  requestUpdate();
})();
