(() => {
  'use strict';
  const track = document.getElementById('scroll-track');
  const shell = document.getElementById('tunnel-shell');
  const readout = document.getElementById('camera-readout');
  const depthReadout = document.getElementById('depth-readout');
  const progressBar = document.getElementById('progress');
  const hint = document.getElementById('scroll-hint');
  const world = document.getElementById('world-space');
  if (!track || !shell || !world) return;

  const NS = 'http://www.w3.org/2000/svg';
  const palette = ['#c7ff72','#a4a0ff','#e7e1d4','#c7ff72','#a4a0ff'];
  const shapes = [
    'M500 54 C690 38 904 126 942 300 C982 474 816 634 610 654 C404 676 146 590 92 414 C36 230 254 76 500 54Z',
    'M500 40 C724 60 916 176 914 356 C910 526 730 648 500 650 C270 652 92 520 86 344 C80 164 280 28 500 40Z',
    'M500 58 C680 8 872 154 930 322 C986 486 768 640 550 650 C330 660 118 532 80 372 C42 212 292 100 500 58Z',
    'M500 44 C710 82 930 130 900 354 C872 554 708 654 486 638 C264 622 82 520 104 324 C126 128 294 6 500 44Z'
  ];

  function svgEl(name, attrs) {
    const node = document.createElementNS(NS, name);
    Object.keys(attrs).forEach(key => node.setAttribute(key, attrs[key]));
    return node;
  }
  for (let i = 0; i < 13; i++) {
    const portal = document.createElement('div');
    portal.className = 'portal' + (i < 2 ? ' is-near' : '');
    portal.style.setProperty('--portal-color', palette[i % palette.length]);
    portal.style.transform = 'translate3d(-50%,-50%,' + (-720 - i * 510) + 'px) rotateZ(' + ((i % 2 ? -1 : 1) * (i * 2.2)) + 'deg) scale(' + (1 + (i % 3) * .045) + ')';
    const svg = svgEl('svg', {viewBox:'0 0 1000 700', preserveAspectRatio:'none', 'aria-hidden':'true'});
    const defs = svgEl('defs', {});
    const glow = svgEl('filter', {id:'portal-glow-' + i, x:'-40%', y:'-40%', width:'180%', height:'180%'});
    glow.appendChild(svgEl('feGaussianBlur', {stdDeviation:'4', result:'blur'}));
    defs.appendChild(glow);
    svg.appendChild(defs);
    const d = shapes[i % shapes.length];
    const echo = svgEl('path', {d:d, class:'echo'});
    const outer = svgEl('path', {d:d, class:'outer'});
    const inner = svgEl('path', {d:d, class:'inner'});
    const ticks = svgEl('path', {d:d, class:'ticks'});
    svg.append(echo, outer, inner, ticks);
    portal.appendChild(svg);
    shell.appendChild(portal);
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const maxTravel = 6200;
  let raf = 0;
  let progress = 0;
  let lastWidth = window.innerWidth;
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function update() {
    raf = 0;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    progress = clamp(window.scrollY / maxScroll, 0, 1);
    const travel = reduced ? 0 : progress * maxTravel;
    world.style.setProperty('--camera-z', travel.toFixed(2) + 'px');
    world.style.transform = 'translate3d(0,0,' + travel.toFixed(2) + 'px)';
    readout.textContent = String(Math.round(travel)).padStart(4, '0');
    depthReadout.textContent = progress < .18 ? 'FAR FIELD' : progress < .72 ? 'THRESHOLD / TRAVEL' : 'DEEP FIELD';
    progressBar.style.width = (progress * 100).toFixed(2) + '%';
    hint.style.opacity = progress > .025 ? '0' : '1';
  }
  function requestUpdate() { if (!raf) raf = requestAnimationFrame(update); }
  window.addEventListener('scroll', requestUpdate, {passive:true});
  window.addEventListener('resize', () => {
    if (window.innerWidth !== lastWidth) lastWidth = window.innerWidth;
    requestUpdate();
  }, {passive:true});
  window.addEventListener('pageshow', requestUpdate);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestUpdate(); });
  requestUpdate();
})();
