'use strict';
const $=id=>document.getElementById(id), a=$('audio'), paths={
home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',radio:'M12 12h.01M8 8Q4 12 8 16M16 8Q20 12 16 16M5 5Q-2 12 5 19M19 5Q26 12 19 19M12 10a2 2 0 1 0 .01 0',
heart:'M12 21C-9 8 7-2 12 7 17-2 33 8 12 21Z',clock:'M12 2a10 10 0 1 0 .01 0M12 6V12L16 14',list:'M8 6H21M8 12H21M8 18H21M3 6H4M3 12H4M3 18H4',note:'M9 18V5L21 3V16M9 18a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 16a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
plus:'M5 12H19M12 5V19',moon:'M21 14A9 9 0 0 1 10 3 9.5 9.5 0 1 0 21 14Z',search:'M10 3a7 7 0 1 0 .01 0M15 15 21 21',
disc:'M12 2a10 10 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0',wave:'M3 9V15M7.5 5V19M12 2V22M16.5 6V18M21 9V15',
play:'M6 3 21 12 6 21Z',pause:'M6 4H9V20H6ZM15 4H18V20H15Z',prev:'M5 4V20M19 5 8 12 19 19Z',next:'M19 4V20M5 5 16 12 5 19Z',
repeat:'M3 11V9Q3 6 6 6H21L18 3M21 6 18 9M21 13V15Q21 18 18 18H3L6 21M3 18 6 15',
shuffle:'M3 6H6C12 6 12 18 18 18H21M18 15 21 18 18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3 21 6 18 9',
volume:'M3 9H7L13 4V20L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',close:'M6 6 18 18M18 6 6 18'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="'+(['play','pause','prev','next'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
const moods=['Все','Бодрое','Спокойное','Для фокуса','В дороге'];
const colors=[344,216,271,194,26,253,350,183,332,273,305,222,10,198,16,251];
function artwork(n){
 const c=document.createElement('canvas'),s=680;c.width=c.height=s;
 const g=c.getContext('2d'),h=colors[n%16],r=Math.sin;
 const grad=(a,b,x,y,...list)=>{let p=g.createLinearGradient(a,b,x,y);list.forEach((v,i)=>p.addColorStop(i/(list.length-1),v));return p};
 const col=(d,l)=>'hsl('+(h+d)+' 90% '+l+'%)';
 g.fillStyle=grad(0,0,0,490,col(-35,8),col(-19,34),col(6,61),col(33,72));g.fillRect(0,0,s,s);
 for(let i=1;i<120;i++){g.fillStyle='#fff8';g.fillRect((r(i*13)+1)*340,(r(i*71)+1)*160,i%3,i%3)}
 let x=340+r(n)*130,y=275+r(n*.8)*70;
 g.shadowBlur=75;g.shadowColor=col(17,68);g.fillStyle=grad(0,y-127,0,y+123,'#fff9cc',col(32,73),col(0,58));g.beginPath();g.arc(x,y,117+n%3*15,0,Math.PI*2);g.fill();g.shadowBlur=0;
 for(let j=0;j<4;j++){g.fillStyle=grad(0,255,0,470,col(-14,44-j*9),col(-24,27-j*7));g.beginPath();g.moveTo(0,490);
 for(let i=0;i<=s;i++){let z=i+j*678+n*153;g.lineTo(i,355+j*24-115*Math.pow(Math.abs(i-340)/340,1.4)+r(z/54)*26+r(z/24)*13+r(z/8)*4+r(z/2)*1.5)}g.lineTo(s,490);g.fill()}
 g.fillStyle=grad(0,442,0,670,col(-10,21),col(-28,5));g.fillRect(0,442,s,240);
 for(let i=0;i<2200;i++){let t=i/2200,u=442+t*238,v=340+r(i*183)*340;g.fillStyle=Math.abs(v-x)<(28+t*85)*(1+r(i*14))?col(18,70):col(-6,50);g.globalAlpha=(.65-t*.55)*(.6+.4*r(i*6));g.fillRect(v,u,4+t*45,1.4+t*2)}
 return c.toDataURL('image/jpeg',.88)
}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('pulse.'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('pulse.'+k,JSON.stringify(v))}catch{}};
let tracks=[],queue=[],cur,tab='home',mood=0,radio=false,shuffle=false,repeat=false,mode=0;
let likes=new Set(read('likes',[])),historyIds=read('history',[]),ctx,analyser,data,stopAt=0,noticeId;
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function notice(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(noticeId);noticeId=setTimeout(()=>$('toast').hidden=true,3500)}
function sound(){
 if(!ctx&&window.AudioContext){ctx=new AudioContext();analyser=ctx.createAnalyser();analyser.fftSize=512;data=new Uint8Array(256);ctx.createMediaElementSource(a).connect(analyser).connect(ctx.destination)}
 if(ctx?.state==='suspended')ctx.resume()
}
function showInfo(){
 for(const key of ['title','name'])$(key).textContent=cur.title;
 for(const key of ['artist','by'])$(key).textContent=cur.artist;
 for(const key of ['art','thumb'])$(key).src=cur.art;
 $('badge').textContent=radio?'Радио · '+moods[mood]:'Твой Pulse';
 $('like').classList.toggle('on',likes.has(cur.id));$('end').textContent=fmt(cur.duration||0);
}
function load(t,go=true){
 if(!t)return;cur=t;a.src=t.url;showInfo();render();progress();if(go)play()
}
function play(){
 if(!cur)return;
 try{sound()}catch{}
 a.play().catch(e=>{if(e.name!=='AbortError')notice('Не удалось запустить трек. Проверьте подключение или формат файла.')})
}
function toggle(){a.paused?play():a.pause()}
function step(d){
 let i=queue.indexOf(cur);
 if(shuffle&&d>0&&queue.length>1)i+=Math.floor(Math.random()*(queue.length-1));
 load(queue[(i+d+queue.length)%queue.length])
}
a.onplaying=()=>{historyIds=[cur.id,...historyIds.filter(v=>v!==cur.id)].slice(0,100);save('history',historyIds.filter(x=>x.startsWith('local:')));render()};
a.onplay=a.onpause=()=>{$('play').innerHTML=icon(a.paused?'play':'pause');$('play').title=a.paused?'Воспроизвести':'Пауза'};
a.onended=()=>repeat?play():step(1);
function progress(){let n=a.currentTime||0;$('now').textContent=fmt(n);$('pos').value=100*n/(a.duration||cur.duration||1);paintRange($('pos'))}
function paintRange(el){el.style.setProperty('--v',100*el.value/el.max+'%')}
a.ontimeupdate=progress;a.onloadedmetadata=()=>{if(isFinite(a.duration)){cur.duration=a.duration;$('end').textContent=fmt(a.duration)}};
$('pos').oninput=e=>{if(isFinite(a.duration))a.currentTime=a.duration*e.target.value/100;paintRange(e.target)};
$('volume').value=read('volume',.65);
function volume(){a.volume=Number($('volume').value);save('volume',a.volume);paintRange($('volume'));$('mute').classList.toggle('on',!a.volume)}
$('volume').oninput=volume;volume();
let last=.65;$('mute').onclick=()=>{if(a.volume)last=a.volume;$('volume').value=a.volume?0:last;volume()};
$('play').onclick=toggle;$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('repeat').onclick=()=>{$('repeat').classList.toggle('on',repeat=!repeat)};
$('shuffle').onclick=()=>{$('shuffle').classList.toggle('on',shuffle=!shuffle)};
function like(t){if(likes.has(t.id))likes.delete(t.id);else likes.add(t.id);save('likes',[...likes].filter(id=>id.startsWith('local:')));showInfo();render()}
$('like').onclick=()=>like(cur);
function group(){
 switch(tab){
 case 'likes':return tracks.filter(t=>likes.has(t.id));
 case 'recent':return historyIds.map(id=>tracks.find(t=>t.id===id)).filter(Boolean);
 case 'mine':return tracks.filter(t=>t.file);
 case 'radio':return tracks.filter(t=>!t.file&&(!mood||[4,3,1,2][t.n%4]===mood));
 case 'search':return tracks.filter(t=>(t.title+' '+t.artist).toLowerCase().includes($('query').value.trim().toLowerCase()));
 default:return queue;
 }}
function launch(list,t,station){if(!list.length)return;queue=[...list];radio=station;load(t)}
function rows(el,list,fixed){
 el.replaceChildren();
 for(const t of list){
 let row=document.createElement('div');row.className='row'+(t===cur?' active':'');
 row.innerHTML='<button class="track"><img alt=""><div><b></b><span></span></div><time></time></button><button title="В любимые">'+icon('heart')+'</button>';
 row.querySelector('img').src=t.art;row.querySelector('b').textContent=t.title;row.querySelector('span').textContent=t.artist;row.querySelector('time').textContent=t.duration?fmt(t.duration):'';
 row.firstChild.onclick=()=>{if(t===cur&&fixed)toggle();else launch(list,t,fixed?radio:tab==='radio')};
 row.lastChild.classList.toggle('on',likes.has(t.id));row.lastChild.onclick=()=>like(t);
 if(!fixed){let add=document.createElement('button');add.innerHTML=icon('plus');add.title='В очередь';add.onclick=()=>{if(queue.includes(t))return notice('Уже в очереди');queue.push(t);render();notice('Добавлено в очередь')};row.append(add)}
 el.append(row)
 }}
function render(){
 $('count').textContent=queue.length;rows($('queue'),queue,true);
 if(tab==='home')return;
 let list=group();$('start').hidden=!list.length;rows($('results'),list,tab==='queue');
 if(!list.length){
 const p=document.createElement('p');p.textContent=({likes:'Нажмите на сердечко рядом с песней.',recent:'Здесь появятся прослушанные песни.',mine:'Добавьте аудиофайлы с устройства. Они остаются в браузере до закрытия страницы.',search:'В медиатеке ничего не найдено. Попробуйте другое название или вставьте ссылку YouTube.'})[tab]||'Нет треков';
 $('results').append(p)}
 if(tab==='mine'){const b=document.createElement('button');b.textContent='Выбрать файлы';b.onclick=()=>$('files').click();$('results').append(b)}
}
function page(k){
 tab=k;$('hero').hidden=k!=='home';$('library').hidden=k==='home';
 $('heading').textContent=k==='search'?'Поиск':document.querySelector('[data-tab="'+k+'"]').textContent;
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===k));
 $('filters').replaceChildren();
 if(k==='radio')moods.forEach((v,i)=>{let b=document.createElement('button');b.textContent=v;b.classList.toggle('on',i===mood);b.onclick=()=>{mood=i;page(k)};$('filters').append(b)});
 $('library').scrollTop=0;render();resize()
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>page(b.dataset.tab));
$('start').onclick=()=>{let list=group();if(tab==='radio')list=list.map(t=>[Math.random(),t]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);launch(list,list[0],tab==='radio');page('home')};
$('add').onclick=()=>$('files').click();
$('files').onchange=e=>{for(const f of e.target.files){let n=tracks.length;tracks.push({id:'file'+n,n,title:f.name.replace(/\.[^.]+$/,''),artist:'Моя музыка',art:artwork(n),file:true,url:URL.createObjectURL(f)})}e.target.value='';page('mine')};
$('search').onsubmit=e=>{
 e.preventDefault();let q=$('query').value.trim();
 if(!q)return page('home');
 if(/^(https?:\/\/)?((www|m|music)\.)?(youtube\.com|youtu\.be)\//i.test(q)){
 const u=new URL(/^https?:/i.test(q)?q:'https://'+q),id=u.hostname.endsWith('youtu.be')?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})/)?.[1],list=u.searchParams.get('list');
 const ok=/^[\w-]{11}$/.test(id),hasList=/^[\w-]{5,120}$/.test(list);
 if(!ok&&!hasList)return notice('Проверьте ссылку на трек или плейлист');
 a.pause();let f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+(ok?id:'videoseries')+(hasList?'?list='+list:'');f.title='YouTube';f.allowFullscreen=true;$('embed').replaceChildren(f);$('video').showModal();return
 }
 page('search')
};
$('close').onclick=()=>$('video').close();$('video').onclose=()=>$('embed').replaceChildren();
$('cancel').onclick=()=>$('timer').close();$('sleep').onclick=$('mobileSleep').onclick=()=>$('timer').showModal();
for(let m of [15,30,45,60,0]){let b=document.createElement('button');b.textContent=m?m+' мин':'Выключить';b.onclick=()=>{stopAt=m?Date.now()+60000*m:0;$('timer').close();sleepTick();notice(m?'Таймер включён на '+m+' мин':'Таймер выключен')};$('minutes').append(b)}
function sleepTick(){if(stopAt&&stopAt<=Date.now()){a.pause();$('video').close();stopAt=0;notice('Таймер сна остановил музыку')}for(let id of ['mobileSleep','sleep'])$(id).classList.toggle('on',!!stopAt);$('sleep').innerHTML=icon('moon')+(stopAt?fmt((stopAt-Date.now())/1000):'Таймер сна')}
setInterval(sleepTick,1000);
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.closest('button,input,dialog')&&!document.querySelector('dialog[open]')){e.preventDefault();toggle()}});

