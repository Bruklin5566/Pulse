'use strict';
const origin=location.hostname==='localhost'||location.hostname==='127.0.0.1'?'https://mypulsemusic.pages.dev':'';
const cache=new Map();
async function catalog(type,q){
 const path=origin+'/api/'+type+'?lang='+(en?'en':'ru')+'&q='+encodeURIComponent(q.slice(0,160));
 const hit=cache.get(path);if(hit?.expires>Date.now())return hit.rows;
 const r=await fetch(path,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('catalog unavailable');
 const rows=await r.json();if(!Array.isArray(rows))throw Error();
 if(cache.size>=80)cache.delete(cache.keys().next().value);
 cache.set(path,{expires:Date.now()+120000,rows});return rows
}
const query=$('query');let suggestions=0,debounce;
function dismiss(){clearTimeout(debounce);suggestions++;$('suggest').hidden=true}
query.oninput=()=>{
 dismiss();const ticket=suggestions,q=query.value.trim();
 if(q.length<2||q.includes('://'))return;
 debounce=setTimeout(async()=>{
 let names=tracks.filter(t=>t.title.toLowerCase().includes(q.toLowerCase())).map(t=>t.title);
 try{names.push(...await catalog('suggest',q))}catch{}
 if(ticket!==suggestions||document.activeElement!==query)return;
 const box=$('suggest');box.replaceChildren();
 for(let name of [...new Set(names)].slice(0,7))btn(box,name,()=>{query.value=name;find()});
 box.hidden=!box.children.length
 },320)
};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))dismiss()});
query.onkeydown=e=>{if(e.key==='Escape')dismiss();if(e.key==='ArrowDown'&&!$('suggest').hidden){e.preventDefault();$('suggest').firstChild?.focus()}};
$('suggest').onkeydown=e=>{if(e.key==='ArrowUp')(e.target.previousSibling||query).focus();if(e.key==='ArrowDown')e.target.nextSibling?.focus();if(e.key==='Escape'){dismiss();query.focus()}};
$('paste').onclick=async()=>{try{query.value=await navigator.clipboard.readText();find()}catch{query.focus();notice(T('Вставьте ссылку вручную','Paste a link manually'))}};
$('search').onsubmit=e=>{e.preventDefault();find()};
const ytLink=q=>{
 let u;try{u=new URL(/^https?:/i.test(q)?q:'https://'+q)}catch{return null}
 if(!/^(?:(?:www|m|music)\.)?(?:youtube\.com|youtu\.be)$/.test(u.hostname))return null;
 let id=u.hostname.endsWith('youtu.be')?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1],list=u.searchParams.get('list');
 return {id:/^[\w-]{11}$/.test(id)?id:null,list:list&&/^[\w-]{5,110}$/.test(list)?list:null}
};
async function find(){
 dismiss();const ticket=++searchToken,q=query.value.trim();
 if(!q)return page('home');
 const link=ytLink(q);
 if(link&&!link.id&&!link.list)return notice(T('Проверьте ссылку YouTube','Check the YouTube link'));
 if(link?.id&&!link.list){let t=videoRow({id:link.id,title:link.id});launch([t],t,false);page('home');return}
 if(q.includes('://')&&!link)return notice(T('Нужна ссылка YouTube','YouTube link required'));
 searchRows=link?[]:tracks.filter(t=>(t.title+' '+t.artist).toLowerCase().includes(q.toLowerCase()));
 searchNote=T('Ищу на YouTube…','Searching YouTube…');page('search');
 let found=[],failed=false;
 try{found=await catalog(link?'list':'search',link?.list||q)}catch{failed=true}
 if(ticket!==searchToken||tab!=='search'||q!==query.value.trim())return;
 searchRows.push(...found.map(videoRow).filter(Boolean));
 if(link&&!found.length){
  let t=videoRow({id:link.id||'___________',list:link.list,title:'YouTube · '+link.list});
  t={...t,id:'list:'+link.list,list:link.list,title:'YouTube · '+link.list,art:'logo.png'};db.set(t.id,t);
  searchRows=[t];searchNote=T('Джем или закрытый список откроется в плеере YouTube, если доступен.','Open this mix in the YouTube player if available.')
 }else searchNote=failed?T('YouTube сейчас недоступен. Попробуйте позже.','YouTube is unavailable. Please retry.'):searchRows.length?'':T('Ничего не найдено','No matches');
 render()
}
let yt=null,ytGeneration=0,apiReady=null,mini=false,logged=false;
function positionYT(){
 if(!cur?.yt)return;
 $('ytBox').classList.toggle('small',tab!=='home'||mini);
 $('movie').classList.toggle('on',!mini&&tab==='home'&&!$('ytBox').hidden)
}
function stopYT(){
 ytGeneration++;yt?.destroy?.();yt=null;logged=false;$('ytBox').hidden=true;$('ytStatus').replaceChildren();
 let host=document.createElement('div');host.id='yt';$('ytBox').replaceChildren(host,$('ytStatus'),$('ytControls'));
 $('movie').classList.remove('on')
}
function embedAPI(){
 if(window.YT?.Player)return Promise.resolve();
 if(!apiReady)apiReady=new Promise((resolve,reject)=>{
  const s=document.createElement('script'),timeout=setTimeout(reject,12000);
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve()};
  s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{clearTimeout(timeout);reject()};document.head.append(s)
 }).catch(e=>{apiReady=null;throw e});
 return apiReady
}
function ytError(t){
 const p=$('ytStatus');p.replaceChildren();msg(p,T('Встраивание недоступно или нужна проверка YouTube.','Embedding unavailable or YouTube requires verification.'));
 let link=document.createElement('a');link.href='https://www.youtube.com/'+(t.list?'playlist?list='+t.list:'watch?v='+t.yt);link.textContent=T('Открыть YouTube','Open YouTube');link.target='_blank';link.rel='noopener noreferrer';p.append(link);
 btn(p,T('Повторить','Retry'),()=>load(t));btn(p,T('Следующая','Next'),()=>step(1));setPlaying(false)
}
async function openYT(t){
 const ticket=++ytGeneration;mini=false;$('ytBox').hidden=false;positionYT();$('ytStatus').textContent=T('Подключение…','Connecting…');
 try{
 await embedAPI();if(ticket!==ytGeneration)return;
 let vars={origin:location.origin,playsinline:1,controls:1,rel:0};if(t.list){vars.listType='playlist';vars.list=t.list}
 yt=new YT.Player('yt',{host:'https://www.youtube-nocookie.com',videoId:t.yt==='___________'?undefined:t.yt,playerVars:vars,events:{
 onReady:e=>{if(ticket!==ytGeneration)return;$('ytStatus').textContent='';e.target.setVolume(Math.round(a.volume*100));e.target.playVideo()},
 onStateChange:ev=>{
  if(ticket!==ytGeneration)return;
  setPlaying(ev.data===1);
  if(ev.data===1){
   const v=ev.target.getVideoData();if(v?.title){t.title=v.title;t.artist=v.author||t.artist;showInfo()}
   if(!logged){logged=true;record()}
  }
  if(ev.data===0){if(t.list&&!untilEnd&&!repeat&&ev.target.getPlaylistIndex()<(ev.target.getPlaylist()||[]).length-1)return;ended()}
 },
 onError:()=>{if(ticket===ytGeneration)ytError(t)}
 }})
 }catch{if(ticket===ytGeneration)ytError(t)}
}
setInterval(()=>{if(cur?.yt&&yt?.getCurrentTime)progress(yt.getCurrentTime(),yt.getDuration()||cur.duration)},500);
$('movie').onclick=()=>{
 if(!cur)return;
 if(cur.yt){if($('ytBox').hidden)openYT(cur);else{mini=false;positionYT()}}
 else{query.focus();notice(T('Найдите видео или вставьте ссылку YouTube','Search or paste a YouTube link'))}
};
btn($('ytControls'),T('Развернуть','Expand'),()=>{mini=false;page('home')},false,'disc');
btn($('ytControls'),T('Закрыть','Close'),()=>{stopYT();setPlaying(false)},false,'close');
function minimize(){if(cur?.yt){mini=true;positionYT()}}

const holiday=/нов(?:ый|ым|ого|ому)\s+год|новогод|рождеств|снегуроч|дед мороз|ёлочк|елочк|бубенц|три белых коня|пять минут|звенит январская|christmas|xmas|new year|jingle|let it snow|santa claus|winter wonderland|feliz navidad|silent night|auld lang syne/i;
const excluded=/trailer|karaoke|podcast|#shorts|review|болливуд|shah rukh|bollywood|full audio song|мультфильм|караоке|подкаст|разбор|сборник|урок|интервью|обзор|новости/i;
const ruMood=['популярные песни','бодрые хиты','спокойные песни','музыка для фокуса','песни про любовь','популярные хиты топ чарт','новогодние песни новый год'];
const intlMood=['popular songs','upbeat dance hits','chill acoustic songs','focus instrumental','romantic love songs','trending music charts','Christmas hits'];
let genreMap={};
let ncsMode=false,streamGenres=new Set(read('streamGenres',[]));
const stations=fetch('stations.json').then(r=>r.json()).catch(()=>({}));
async function chooseNCS(){
 const names=Object.keys(await stations),p=panel('NCS · '+T('Жанры','Genres')),group=document.createElement('div');
 p.append(group);
 let options=new Set(streamGenres);
 names.forEach((name,i)=>{
  const b=btn(group,en?['Pop','House','Phonk','Trap','Dubstep','Drum & Bass','Future Bass','Future House','Melodic dubstep','Hardstyle','Indie dance','Glitch hop','Chill','Ambient','Dance rock'][i]:name,()=>{
   if(options.has(name))options.delete(name);else options.add(name);b.classList.toggle('on',options.has(name))
  },options.has(name))
 });
 btn(p,T('Все жанры','All genres'),()=>{options.clear();group.querySelectorAll('button').forEach(b=>b.classList.remove('on'))});
 btn(p,T('Применить','Apply'),()=>{streamGenres=options;save('streamGenres',[...options]);$('panel').close();tune()})
}
function credits(){
 const p=panel('NoCopyrightSounds');
 msg(p,T('Перед стримом проверьте условия NCS и скопируйте указание авторства из описания каждого видео.','Before streaming, check the NCS policy and copy the credits from each video description.'));
 function link(url,name){const l=document.createElement('a');l.href=url;l.target='_blank';l.rel='noopener noreferrer';l.textContent=name;p.append(l)}
 link('https://ncs.io/usage-policy',T('Условия NCS','NCS usage policy'));
 stationRows.filter(t=>t.yt).forEach(t=>link('https://www.youtube.com/watch?v='+t.yt,t.title))
}
async function ncsTracks(turn){
 const all=await stations,keys=Object.keys(all).filter(k=>!streamGenres.size||streamGenres.has(k));
 const lists=await Promise.all(keys.slice(0,Math.min(keys.length,3)).map(async(_,i)=>{
  const key=keys[(turn+i)%keys.length];
  try{return (await catalog('list',all[key])).filter(v=>v.channel==='UC_aEa8K-EOJ3D6gOs7HcyNg'&&v.duration>=60&&v.duration<=540&&/NCS\s*[-–—:]?\s*(Copyright Free|Release)/i.test(v.title)).map(videoRow)}catch{return []}
 }));
 const results=new Set();
 for(let j=0;j<100;j++)for(let rows of lists)if(rows[j])results.add(rows[j]);
 return [...results].slice(0,40)
}
fetch('genres.json').then(r=>r.json()).then(d=>genreMap=d).catch(()=>{});
function properGenre(t,index){
 const spec=genreMap[genreRU[index]];if(!spec)return false;
 const s=(t.artist+' '+t.title).toLowerCase().replace(/[^\p{L}\d]+/gu,' ');
 return spec.names.some(n=>(' '+s+' ').includes(' '+n+' '))||new RegExp('(?:^| )(?:'+spec.pattern+')(?: |$)','i').test(s)
}
async function stationFetch(config,turn){
 const {mood:i,language:lang,genres:gs}=config;
 if(i===7)return ncsMode?ncsTracks(turn):tracks.filter(t=>!t.file);
 const jobs=[],seed=resolveIds(historyIds).find(t=>t.yt&&t.artist!=='YouTube');
 for(let region of lang?[lang]:['ru','foreign']){
  let ru=region==='ru',keys=gs.length?[gs[turn%gs.length]]:[null];
  if(gs.length>1)keys.push(gs[(turn+1)%gs.length]);
  for(let key of keys){
   const g=key===null?'':(ru?genreRU:genreEN)[key];
   let term=(ru?ruMood:intlMood)[i];
   if(i===0&&seed&&/[а-яё]/i.test(seed.artist)===ru)term=seed.artist;
   if(i===6&&turn%2)term=ru?'новогодние хиты песни рождество':'christmas classics new year songs';
   let suffix=ru?['русские официальный клип','русские песни аудио','русские хиты'][turn%3]:['official music video','official audio','lyrics'][turn%3];
   const q=i===6&&ru?[g,['новый год песня новогодняя official video','Новый год официальное аудио новогодняя песня topic','новый год песня официальный клип новый год поп'][turn%3]].join(' ').trim():[g,term,suffix].join(' ').trim();
   jobs.push(catalog('search',q).then(rows=>rows.filter(t=>{
    if(t.duration<60||t.duration>600||excluded.test(t.title))return false;
    if((lang||i===6)&&/[а-яё]/i.test(t.title+' '+t.artist)!==ru)return false;
    if(i===6&&!holiday.test(t.title))return false;
    return !gs.length||gs.some(genre=>properGenre(t,genre))
   })).catch(()=>[]))
  }
 }
 const lists=await Promise.all(jobs),all=new Map();
 const songs=new Set();
 for(let j=0;j<48;j++)for(let list of lists){
  let v=list[j];if(!v)continue;
  const title=v.title.toLowerCase().replace(/\([^()]*\)|\[[^\]]*\]/g,'').trim();
  if(title.includes(' - ')&&songs.has(title))continue;
  songs.add(title);all.set(v.id,videoRow(v))
 }
 return [...all.values()].slice(0,32)
}
async function tune(){
 const stamp=++stationToken;
 stationRows=[];stationNote=T('Подбираю музыку…','Finding music…');render();
 const list=await stationFetch({mood,language,genres:[...genres]},round);
 if(stamp!==stationToken||tab!=='radio')return;
 stationRows=list;stationNote=mood===7&&!ncsMode?T('Pulse Originals · 16 инструментальных треков','Pulse Originals · 16 instrumental tracks'):list.length?'':T('Нет подходящих песен. Попробуйте другой жанр или обновите подборку.','No matches. Try another genre or refresh.');
 render()
}
let filling=false,refillAfter=0;
setInterval(async()=>{
 if(!radio||!isPlaying()||filling||!runningConfig||runningConfig.mood===7||queue.indexOf(cur)<queue.length-4||Date.now()<refillAfter)return;
 const cfg=runningConfig;filling=true;
 try{
  let rows=await stationFetch(cfg,++round);
  if(!radio||cfg!==runningConfig)return;
  queue.push(...rows.filter(t=>!queue.includes(t)));if(queue.indexOf(cur)>90)queue.splice(0,60);
  storeLibrary();render()
 }finally{filling=false;refillAfter=Date.now()+16000}
},3000);



