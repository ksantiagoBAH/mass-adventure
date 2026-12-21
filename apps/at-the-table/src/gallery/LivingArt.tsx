import {useEffect,useRef} from 'react';

const {sin,cos,PI}=Math;
const frac=(v:number)=>v-Math.floor(v);
const seed=(n:number)=>frac(sin(n*72.41+3.2)*49317.71);
type Brush=CanvasRenderingContext2D;

// Evaluate the scene at a given subtitle time, so scrubbing and replay
// reproduce the same trajectories, even on a slower device.
function paint(c:Brush,id:string,t:number,progress:number){
  const width=id==='invitation'?750:500;
  c.setTransform(c.canvas.width/width,0,0,c.canvas.height/500,0,0);
  c.clearRect(0,0,width,500);
  c.lineCap='round';
  function glow(x:number,y:number,r:number,color:string,opacity:number){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function stroke(x:number,y:number,dx:number,dy:number,w:number,color:string,a:number){
    c.globalAlpha=a;c.lineWidth=w;c.strokeStyle=color;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
  }
  function flock(x:number,y:number,count:number,speed:number){
    for(let i=0;i<count;i++){
      const u=frac(t*speed+seed(i)*.27);
      const px=x+u*width*.44,py=y+sin(u*7+i)*9-i*4;
      const size=2.8+seed(i)*4,flap=sin(t*8+i*4)*size;
      c.globalAlpha=.78*sin(PI*u);c.fillStyle='#251e1a';
      c.beginPath();c.moveTo(px-size,py-flap);
      c.quadraticCurveTo(px-2,py-3,px,py);
      c.quadraticCurveTo(px+2,py-3,px+size,py-flap);
      c.quadraticCurveTo(px+3,py-1,px,py+1.6);
      c.quadraticCurveTo(px-2,py-1,px-size,py-flap);c.fill();
    }
  }
  function ripple(x:number,y:number,r:number,a:number){
    c.globalAlpha=a;c.strokeStyle='#ffe7ac';c.lineWidth=.85;
    c.beginPath();c.ellipse(x,y,r,r*.185,0,.1,PI*1.87);c.stroke();
  }
  function rain(strength:number){
    for(let j=0;j<310;j++){
      const depth=.3+seed(j)*.85;
      const y=frac(seed(j+2)+t*depth*1.08)*550-30;
      const x=frac(seed(j+8)-y*.00078)*530-15;
      stroke(x,y,-6*depth,15*depth,depth,'#d5e2eb',.34*strength*depth);
    }
  }
  if(id==='storm'){
    // The storm subsides as the fourth subtitle arrives.
    const strength=Math.min(1,Math.max(0,(.74-progress)*6));
    c.fillStyle='#071b36';c.globalAlpha=.22*strength;c.fillRect(0,0,500,500);
    rain(strength);
    for(let side=0;side<2;side++){
      const x=side?441:48,y=side?404:478;
      const phase=t*.63+side*.51;
      for(let j=0;j<135;j++){
        const u=frac(phase+seed(j)*.29);
        const dx=(seed(j+60)-.5)*140;
        const dy=(22+seed(j+23)*(side?70:40))*4*u*(1-u);
        const px=x+dx*u+32*sin(j),py=y+u*54-dy*strength;
        stroke(px,py,dx*.012,(2*u-1)*2,seed(j)*1.15+.3,'#f0f8ff',strength*(1-u)*.61);
      }
    }
    // Broken glints travel along the painted wave instead of tracing a line.
    for(let j=0;j<400;j++){
      const u=frac(t*.43+seed(j)),x=seed(j+6)*510-24*u;
      const y=476-69*Math.exp(-(((x-458)/106)**2))+seed(j+5)*43+6*sin(x*.05+t*3)-u*17;
      stroke(x,y,seed(j+31)*5+1,-seed(j+2)*2,.4+seed(j), '#e2eeee',sin(PI*u)*(.05+.37*strength));
    }
    glow(135,65,280,'#ffda86',.45*(1-strength));
  }else if(id==='jordan'){
    for(let j=0;j<36;j++){
      const u=frac(t*1.38+seed(j)),x=273-19*u+(seed(j+3)-.5)*(4+18*u);
      stroke(x,94+62*u*u,-.65,1+u*4,1.3,'#fff8db',.75*(1-u*.5));
    }
    for(let j=0;j<7;j++){
      const u=frac(t*.49+j*.147);ripple(130+seed(j)*240,452+seed(j+9)*50,u*78,(1-u)*.87);
    }
    glow(240,28,130,'#fff7cd',.45+.19*sin(t*1.5));
  }else if(id==='invitation'||id==='peter'){
    if(id==='invitation'){
      flock(9,140,6,.065);
      for(let j=0;j<90;j++){
        const y=222+seed(j)*91,x=seed(j+13)*198;
        stroke(x+5*sin(t*1.7+j),y,4+sin(t+j)*3,0,1,'#ffe8b7',.45*(.5+.5*sin(t*2+j)));
      }
    }
    glow(id==='peter'?365:118,id==='peter'?383:86,88,'#ffd279',.27+.15*sin(t*1.7));
  }else if(id==='nativity'){
    const pulse=.6+.26*sin(t*2);
    glow(211,45,68,'#ffdf93',pulse);
    for(let i=0;i<8;i++){
      const angle=i*PI/4, r=(i%2?14:38)*pulse;
      stroke(211,45,r*cos(angle),r*sin(angle),1.2,'#fff3c4',pulse);
    }
    glow(262,309,148,'#ffbc57',.19+.06*sin(t*5)+.03*sin(t*11));
  }else if(id==='cross'){
    rain(.31);
    glow(345,247,204,'#ed8246',.18+.12*sin(t*.48));
  }else if(id==='easter'){
    glow(245,109,195,'#ffd880',.22+progress*.42);flock(31,59,5,.057);
  }else if(id==='supper'){
    glow(240,310,175,'#ffb753',.18+.06*sin(t*6)+.025*cos(t*15));
    glow(69,173,117,'#ffe09d',.22+.09*sin(t*.74));
  }
  if(id==='easter'||id==='therese'||id==='invitation'||id==='francis'){
    const rose=id==='therese'||id==='easter';
    for(let j=0;j<15;j++){
      const u=frac(seed(j)+t*(.058+.044*seed(j+15)));
      const x=(j%2?width*.8:0)+seed(j+8)*width*.22+28*sin(u*9+j);
      c.save();c.translate(x,u*550-25);c.rotate(sin(u*12+j)*1.6+j);
      c.scale(.45+seed(j),cos(u*14+j)*.85);
      c.globalAlpha=.86*sin(PI*u);
      c.fillStyle=rose?(j%2?'#c54041':'#f0afa1'):(j%2?'#a78538':'#797338');
      c.beginPath();c.moveTo(-8,0);c.bezierCurveTo(-3,-6,6,-7,8,0);
      c.quadraticCurveTo(5,7,-8,0);c.fill();
      stroke(-6,0,11,-1,.7,'#ffe3ae',.48*sin(PI*u));c.restore();
    }
  }
  if(['francis','teresa','martin','monica','peter','therese'].includes(id)){
    // Catch light on the gold leaf at the margins, away from the faces.
    const sweep=frac(t*.084);
    c.globalCompositeOperation='screen';
    for(let j=0;j<350;j++){
      const x=seed(j)*500,y=seed(j+104)*500;
      if(x>109&&x<388&&y<380)continue;
      const luster=Math.max(0,1-Math.abs(x+y*.32-sweep*880+110)/55);
      if(luster)glow(x,y,4+seed(j)*7,'#ffdd81',luster*.86);
    }
    c.globalCompositeOperation='source-over';
  }
  if(id!=='storm'&&id!=='cross'){
    for(let j=0;j<56;j++){
      const u=frac(seed(j)+t*(.023+.028*seed(j+4)));
      const x=seed(j+45)*width+17*sin(j+u*6),y=500-u*500;
      const r=.6+seed(j+6)*1.6;
      glow(x,y,r*2.4,'#ffe3a1',sin(u*PI)*(.46+.3*cos(t+j)));
    }
  }
  c.globalAlpha=1;
}

export function LivingArt({id,time,duration,playing}:{id:string;time:number;duration:number;playing:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  const clock=useRef({time,at:0});
  useEffect(()=>{clock.current={time,at:performance.now()}},[time,id]);
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas?.getContext('2d');
    if(!canvas||!ctx)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,last=-100;
    function draw(now:number){
      if(!ctx||reduced.matches)return;
      const t=clock.current.time+(playing?Math.max(0,now-clock.current.at)/1000:0);
      if(now-last>=30){paint(ctx,id,t,t/duration);last=now}
      if(playing)frame=requestAnimationFrame(draw);
    }
    function refresh(){cancelAnimationFrame(frame);last=-100;draw(performance.now())}
    refresh();reduced.addEventListener('change',refresh);
    return ()=>{cancelAnimationFrame(frame);reduced.removeEventListener('change',refresh)};
  },[id,duration,playing,playing?0:time]);
  return <canvas aria-hidden="true" ref={ref} width={id==='invitation'?1500:1000} height="1000"/>;
}
