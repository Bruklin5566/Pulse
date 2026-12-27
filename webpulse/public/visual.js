for(let i=0;i<17;i++){let f=document.createElement('i');f.textContent=i%3?'·':'❄';f.style.cssText='left:'+((i*31)%97)+'%;font-size:'+(9+i%6)+'px;animation-duration:'+(5+i%4)+'s;animation-delay:-'+i*.79+'s';$('frost').append(f)}
const disc=$('disc'),hero=$('hero'),bg=$('sea').getContext('2d'),ring=$('ring').getContext('2d');
let w,h,size,scale,dx=0,dy=0,vx=0,vy=0,tx=0,ty=0,drag=null,pressure=1,old=0,waves=[];
function resize(){
 if(!hero.clientWidth||!hero.clientHeight||getComputedStyle(disc).display==='none'){w=0;return}
 w=hero.clientWidth;h=hero.clientHeight;scale=Math.min(2,devicePixelRatio);
 size=tab==='home'?Math.min(w*.95,h*.72,650):Math.min(h*.98,w*.32,290);
 disc.style.width=disc.style.height=size+'px';
 for(let [c,x,y] of [[bg,w,h],[ring,size,size]]){c.canvas.width=x*scale;c.canvas.height=y*scale;c.setTransform(scale,0,0,scale,0,0)}
}
new ResizeObserver(resize).observe(hero);
new MutationObserver(resize).observe($('ytBox'),{attributes:true,attributeFilter:['hidden','class']});
function wave(){waves.push([dx+w/2,dy+h*.46,performance.now()]);if(waves.length>7)waves.shift()}
disc.onpointerdown=e=>{if(tab!=='home')return;drag=[e.clientX-dx,e.clientY-dy];disc.setPointerCapture(e.pointerId);wave()};
disc.onpointermove=e=>{if(!drag)return;let maxX=w/2-size*.36,maxY=h*.32-size*.31;
 tx=Math.max(-maxX,Math.min(maxX,e.clientX-drag[0]));ty=Math.max(-maxY,Math.min(maxY,e.clientY-drag[1]));
 if(performance.now()-(waves.at(-1)?.[2]||0)>160)wave()};
disc.onlostpointercapture=()=>{drag=null;tx=ty=0;wave()};
function view(n){mode=n;$('art').style.opacity=mode?0:1;$('eq').classList.toggle('on',!!mode);$('cover').classList.toggle('on',!mode)}
$('cover').onclick=()=>{minimize();view(0)};$('eq').onclick=()=>{minimize();view(mode%4+1);notice((en?['Spectrum','Neon','Waves','Orbit']:['Спектр','Неон','Волны','Орбита'])[mode-1])};
const sin=Math.sin,cos=Math.cos,pi=Math.PI;
function frame(t){
 requestAnimationFrame(frame);if(hero.hidden||!w||t-old<(drag||Math.abs(dx)+Math.abs(dy)>1?14:30))return;
 old=t;const k=t/1300;vx=(vx+(tx-dx)*.14)*.69;vy=(vy+(ty-dy)*.14)*.69;dx+=vx;dy+=vy;
 pressure+=((drag ? .87:1)-pressure)*.27;
 disc.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale('+pressure+')';
 if(analyser)analyser.getByteFrequencyData(data);
 const amp=i=>!data||a.paused?0:data[i]/255,bass=amp(3);
 bg.clearRect(0,0,w,h);
 let grd=bg.createLinearGradient(0,0,w,0);grd.addColorStop(0,'#fa153f');grd.addColorStop(.28,'#ff544e');grd.addColorStop(.67,'#ff0750');grd.addColorStop(1,'#ff447b');
 bg.strokeStyle=grd;
 for(let i=0;i<42;i++){
 bg.beginPath();bg.globalAlpha=.12+.2*(i/42);bg.lineWidth=.8;
 for(let x=0;x<=w+6;x+=6){let u=x/w;
 let y=h*(.54+.13*sin(u*5.8+k*.4+i*.056)+.065*cos(u*11-k*.64+i*.045)+.035*sin(17*u+k+i*.07))+(i-20)*1.9;
 y+=dy*.35;
 for(const [cx,cy,b] of waves){
  const f=(t-b)/1350,d=Math.hypot(x-cx,y-cy)-size*.28-f*w*.52;
  if(Math.abs(d)<85)y+=13*(1-f)*Math.sin(d*.12)*Math.exp(-d*d/2400)
 }
 bg.lineTo(x,y)}bg.stroke()}
 for(let j=0;j<66;j++){let x=(.5+.5*sin(j*671))*w,y=(j*337+t*.016*(.25+(j%6)/6))%h;bg.fillStyle=j%3?'#ff7188':'#fff';bg.globalAlpha=.32+.26*sin(j+k*2);bg.beginPath();bg.arc(x,y,.5+j%4*.33,0,2*pi);bg.fill()}
 waves=waves.filter(([x,y,b])=>t-b<1350);for(let [x,y,b] of waves){let f=(t-b)/1350;
 bg.globalAlpha=(1-f)*.75;bg.lineWidth=2;bg.beginPath();bg.arc(x,y,size*.28+f*w*.52,0,2*pi);bg.stroke()}
 bg.globalAlpha=1;ring.clearRect(0,0,size,size);let c=size/2;
 let glow=ring.createLinearGradient(0,0,size,size);glow.addColorStop(0,'#ff1548');glow.addColorStop(.45,'#ff8438');glow.addColorStop(.68,'#ff174f');glow.addColorStop(1,'#ff30c9');
 ring.strokeStyle=glow;ring.lineCap='round';ring.lineWidth=size/153;
 for(let i=0;i<156;i++){
 let o=2*pi*i/156,d=size*.356,L=size*(.009+.018*(1+sin(o*7+k)*cos(o*4-k))+.069*amp(2+Math.floor(Math.abs(78-i)*1.5)));
 ring.beginPath();ring.moveTo(c+d*cos(o),c+d*sin(o));ring.lineTo(c+(d+L)*cos(o),c+(d+L)*sin(o));ring.stroke()}
 if(mode===1){
 for(let j=-24;j<=24;j++){let x=c+j*size*.011,y=size*(.015+.065*(.5+.5*cos(j*.43+k))+.135*amp(2+Math.abs(j)*4))*(1-Math.abs(j)/34);
 ring.beginPath();ring.moveTo(x,c-y);ring.lineTo(x,c+y);ring.stroke()}}
 if(mode>1){
  const palette=ring.createLinearGradient(0,0,size,0);['#ff3548','#ff097e','#b838ff','#00fff2','#ef5462'].forEach((col,i)=>palette.addColorStop(i/4,col));ring.strokeStyle=palette;
  const inside=size*.3;ring.save();ring.beginPath();ring.arc(c,c,inside,0,2*pi);ring.clip();
  if(mode===2){
   for(let i=-28;i<=28;i++){let z=Math.abs(i),x=c+i*size*.011,L=size*(.035+.055*(1+cos(i*.28+k))+.15*amp(z*3));for(let y=c+inside;y>c+inside-L*2.1;y-=size*.018){ring.beginPath();ring.moveTo(x,y);ring.lineTo(x,y-size*.009);ring.stroke()}}
  }else if(mode===3){
   for(let j=0;j<7;j++){ring.beginPath();for(let i=0;i<160;i++){let z=i/160,x=c-inside+z*inside*2,y=c+sin(z*13+k*3+j*.45)*size*(.045+amp(i)*.12)+cos(z*5+j)*size*.035;ring.lineTo(x,y)}ring.globalAlpha=1-j*.105;ring.stroke()}
  }else{
   for(let j=0;j<5;j++){ring.beginPath();for(let i=0;i<=100;i++){let o=i*pi/50,L=size*(.09+j*.033+.02*sin(k*2+j+o*6)+amp(Math.abs(i-50))*.055);ring.lineTo(c+L*cos(o),c+L*sin(o))}ring.stroke()}
  }
  ring.restore()
 }
 document.querySelector('.brand img').style.transform='scale('+(1+bass*.08)+')'
}
fetch('tracks.json',{signal:AbortSignal.timeout(12000)}).then(r=>r.json()).then(list=>{if(!Array.isArray(list)||!list.length)throw Error();return init(list)}).catch(e=>{document.body.inert=false;document.querySelector('#panel .heading button').hidden=true;$('panel').oncancel=ev=>ev.preventDefault();const b=panel(T('Не удалось открыть медиатеку','Library unavailable'));btn(b,T('Повторить','Retry'),()=>location.reload())});








