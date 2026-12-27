const disc=$('disc'),hero=$('hero'),bg=$('sea').getContext('2d'),ring=$('ring').getContext('2d');
let w,h,size,scale,dx=0,dy=0,vx=0,vy=0,tx=0,ty=0,drag=null,pressure=1,old=0,waves=[];
function resize(){
 if(hero.hidden)return;
 w=hero.clientWidth;h=hero.clientHeight;scale=Math.min(2,devicePixelRatio);
 size=Math.min(w*.95,h*.69,650);
 disc.style.width=disc.style.height=size+'px';
 for(let [c,x,y] of [[bg,w,h],[ring,size,size]]){c.canvas.width=x*scale;c.canvas.height=y*scale;c.setTransform(scale,0,0,scale,0,0)}
}
new ResizeObserver(resize).observe(hero);
function wave(){waves.push([dx+w/2,dy+h*.46,performance.now()]);if(waves.length>7)waves.shift()}
disc.onpointerdown=e=>{drag=[e.clientX-dx,e.clientY-dy];disc.setPointerCapture(e.pointerId);wave()};
disc.onpointermove=e=>{if(!drag)return;let maxX=w/2-size*.36,maxY=h*.32-size*.31;
 tx=Math.max(-maxX,Math.min(maxX,e.clientX-drag[0]));ty=Math.max(-maxY,Math.min(maxY,e.clientY-drag[1]));
 if(performance.now()-(waves.at(-1)?.[2]||0)>160)wave()};
disc.onlostpointercapture=()=>{drag=null;tx=ty=0;wave()};
function view(n){mode=n;$('art').style.opacity=mode?0:1;$('eq').classList.toggle('on',!!mode);$('cover').classList.toggle('on',!mode)}
$('cover').onclick=()=>view(0);$('eq').onclick=()=>view(mode===1?2:1);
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
 bg.lineTo(x,y+dy*.35)}bg.stroke()}
 for(let j=0;j<66;j++){let x=(.5+.5*sin(j*671))*w,y=(j*337+t*.016*(.25+(j%6)/6))%h;bg.fillStyle=j%3?'#ff7188':'#fff';bg.globalAlpha=.32+.26*sin(j+k*2);bg.beginPath();bg.arc(x,y,.5+j%4*.33,0,2*pi);bg.fill()}
 waves=waves.filter(([x,y,b])=>t-b<1350);for(let [x,y,b] of waves){let f=(t-b)/1350;
 bg.globalAlpha=(1-f)*.75;bg.lineWidth=2;bg.beginPath();bg.arc(x,y,size*.28+f*w*.52,0,2*pi);bg.stroke()}
 bg.globalAlpha=1;ring.clearRect(0,0,size,size);let c=size/2;
 let glow=ring.createLinearGradient(0,0,size,size);glow.addColorStop(0,'#ff1548');glow.addColorStop(.45,'#ff8438');glow.addColorStop(.68,'#ff174f');glow.addColorStop(1,'#ff30c9');
 ring.strokeStyle=glow;ring.lineCap='round';ring.lineWidth=size/153;
 for(let i=0;i<156;i++){
 let o=2*pi*i/156,d=size*.356,L=size*(.009+.018*(1+sin(o*7+k)*cos(o*4-k))+.069*amp(2+Math.floor(Math.abs(78-i)*1.5)));
 ring.beginPath();ring.moveTo(c+d*cos(o),c+d*sin(o));ring.lineTo(c+(d+L)*cos(o),c+(d+L)*sin(o));ring.stroke()}
 if(mode){
 for(let j=-24;j<=24;j++){let x=c+j*size*.011,y=size*(.015+.065*(.5+.5*cos(j*.43+k))+.135*amp(2+Math.abs(j)*4))*(1-Math.abs(j)/34);
 ring.beginPath();ring.moveTo(x,c-y);ring.lineTo(x,c+y);if(mode===2){ring.moveTo(x,c-y-10);ring.lineTo(x,c-y-9)}ring.stroke()}}
 document.querySelector('.brand img').style.transform='scale('+(1+bass*.08)+')'
}
fetch('tracks.json').then(r=>r.json()).then(list=>{
 tracks=list.map((t,n)=>({...t,n,art:artwork(n),url:'audio/'+t.id.slice(6)+'.opus'}));queue=[...tracks];load(queue[0],false);resize();requestAnimationFrame(frame)
}).catch(()=>notice('Не удалось открыть медиатеку. Обновите страницу.'));

