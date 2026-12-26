const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.animate([{opacity:0,transform:'translateY(45px)'},{opacity:1,transform:'none'}],{duration:850,easing:'ease-out'});
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('h2,.arch').forEach(el=>reveal.observe(el));
}
const projects = [
  ['MY-FIRST-WEBSITE','My first website introduces AURYZE, a virtual fitting experience. Visitors can explore the 3D studio, adjust a model and preview an outfit from different angles.','https://shobithmc5-coder.github.io/MY-FIRST-WEBSITE/'],
  ['AURYZE','My virtual fitting project connects a web experience with a mobile wardrobe. The idea is to see how an outfit looks from different angles before choosing what to wear.'],
  ['AURYZE · Mobile App','I’m building a mobile wardrobe and fitting app. The prototype lets you organize garments, put outfits together and view a 3D avatar from the front, side and back.']
];
const cards = [...document.querySelectorAll('.stage button')];
let current = 0;
function show(index) {
  current = (index + cards.length) % cards.length;
  cards.forEach((card,i)=>{
    const side = (i-current+4)%3-1;
    card.style.transform = 'translateX('+side*92+'%) rotateY('+side*-32+'deg) scale('+(side ? .83 : 1)+')';
    card.setAttribute('aria-pressed',String(!side));
  });
  $('#count').textContent = '0'+(current+1)+' / 03';
  const link = $('#visit');
  link.hidden = !projects[current][2];
  if (!link.hidden) link.href = projects[current][2];
  else link.removeAttribute('href');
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
const reel = $('.reel');
const panels = Array.from({length:9},(_,i)=>{
  const img = cards[i%3].firstElementChild.cloneNode();
  img.alt='';
  reel.append(img);
  return img;
});
let reelFrame, offset=0, lastTime;
function spin(time){
  const spacing=innerWidth<=760 ? 59 : 31;
  if(lastTime) offset+=Math.min(50,time-lastTime)*.00036;
  lastTime=time;
  panels.forEach((img,i)=>{
    const slot=((i+4.5-offset%9)%9+9)%9-4.5;
    const x=slot*spacing;
    img.style.transform='translate3d('+x+'vw,0,'+(x*x*.003)+'vw) rotateY('+(-x*.42)+'deg)';
    img.style.visibility=Math.abs(x)>95?'hidden':'visible';
  });
  if(!reduced) reelFrame=requestAnimationFrame(spin);
}
new IntersectionObserver(([entry])=>{
  cancelAnimationFrame(reelFrame);
  lastTime=0;
  if(entry.isIntersecting) spin(performance.now());
}).observe(reel);
$('a[href="#journey"]' ).onclick=()=>$('#journey').open=true;
