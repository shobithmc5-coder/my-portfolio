const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wave = $('svg');
for (let i=0;i<44;i++) {
  const line = document.createElementNS(wave.namespaceURI,'path');
  line.setAttribute('d', 'M-20 '+(620+i*4)+' C520 '+(940-i*7)+' 850 '+(350+i*13)+' 1470 '+(120+i*8));
  line.setAttribute('stroke','#76aeff');
  line.setAttribute('stroke-width','.7');
  line.setAttribute('fill','none');
  wave.append(line);
}
if (!reduced) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.animate([{opacity:0,transform:'translateY(45px)'},{opacity:1,transform:'none'}],{duration:850,easing:'ease-out'});
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('h2,.arch,.stage').forEach(el=>reveal.observe(el));
}
const projects = [
  ['Pulseboard','A JavaScript dashboard that turns raw CSV files into interactive charts.'],
  ['Scripta','A Python command-line tool that sorts and renames files by metadata. A dry run previews each change.'],
  ['Lumen Grid','A responsive CSS grid system with customizable themes and visible keyboard focus.']
];
const cards = [...document.querySelectorAll('.stage button')];
let current = 0;
function show(index) {
  current = (index + cards.length) % cards.length;
  cards.forEach((card,i)=>{
    const side = (i-current+4)%3-1;
    card.style.transform = 'translateX('+side*97+'%) rotateY('+side*-25+'deg) scale('+(side ? .83 : 1)+')';
    card.setAttribute('aria-pressed',String(!side));
  });
  $('#count').textContent = '0'+(current+1)+' / 03';
  $('h3').textContent = projects[current][0];
  $('#summary').textContent = projects[current][1];
}
cards.forEach((card,i)=>card.onclick=()=>show(i));
$('.controls button').onclick=()=>show(current-1);
$('.controls button:last-child').onclick=()=>show(current+1);
let start;
$('.stage').ontouchstart=e=>start=e.touches[0].clientX;
$('.stage').ontouchend=e=>{
  const dx=start-e.changedTouches[0].clientX;
  if(Math.abs(dx)>35) show(current+Math.sign(dx));
};
show(0);

const field = $('.field');
const balls = [...field.children].map(el=>({el}));
let w,h,d,frame,until=0;
function layout(){
  w=field.clientWidth; h=field.clientHeight; d=balls[0].el.offsetWidth;
  const cols=w>=6*d?6:3;
  balls.forEach((ball,i)=>{
    ball.x=(i%cols+.5)*w/cols-d/2;
    ball.y=h-d*(1+Math.floor(i/cols))-(reduced?0:60+30*Math.sin(i));
    ball.vx=ball.vy=0;
  });
  tick();
}
function tick(timestamp){
  if(!timestamp) until=performance.now()+4500;
  cancelAnimationFrame(frame);
  let moving=false;
  for(const ball of balls){
    if(!ball.held && !reduced){
      ball.vy+=.38;
      ball.x+=ball.vx; ball.y+=ball.vy;
      for(const other of balls){
        if(ball===other) continue;
        const dx=ball.x-other.x, dy=ball.y-other.y;
        const distance=Math.hypot(dx,dy)||.01;
        if(distance>=d) continue;
        const push=(d-distance)*(other.held?1:.5);
        ball.x+=dx/distance*push; ball.y+=dy/distance*push;
        if(!other.held){
          other.x-=dx/distance*push; other.y-=dy/distance*push;
          other.vx-=dx/distance*push*.12;
        }
      }
      if(ball.y>=h-d) ball.vy=Math.abs(ball.vy)<1?0:-Math.abs(ball.vy)*.58;
      if(ball.x<0||ball.x>w-d) ball.vx*=-.7;
      ball.vx*=.978;
      moving ||= Math.abs(ball.vx)+Math.abs(ball.vy)>.1;
    }
    ball.x=Math.max(0,Math.min(w-d,ball.x));
    ball.y=Math.max(0,Math.min(h-d,ball.y));
    ball.el.style.transform='translate('+ball.x+'px,'+ball.y+'px)';
  }
  if(moving && performance.now()<until) frame=requestAnimationFrame(tick);
}
balls.forEach(ball=>{
  const el=ball.el;
  el.onpointerdown=e=>{
    el.setPointerCapture(e.pointerId);
    ball.held=true;
    ball.dragged=false;
  };
  el.onpointermove=e=>{
    if(!ball.held) return;
    const rect=field.getBoundingClientRect();
    ball.x=e.clientX-rect.left-d/2; ball.y=e.clientY-rect.top-d/2;
    ball.dragged=true;
    tick();
  };
  el.onlostpointercapture=()=>{ball.held=false;ball.vy=0;tick()};
  el.onclick=e=>{
    if(e.detail && ball.dragged) return;
    if(reduced) ball.y=ball.y<h/2?h-d:0;
    else ball.vy=-Math.min(14,Math.sqrt(h*.6));
    tick();
  };
});
new ResizeObserver(layout).observe(field);
const drop=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){layout();drop.disconnect()}
});
drop.observe(field);
