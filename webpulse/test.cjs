const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:8799/';
(async()=>{
 const browser=await chromium.launch({channel:process.env.PULSE_BROWSER||'msedge',args:['--mute-audio']});
 try{
 const p=await browser.newPage({serviceWorkers:'block'}),errors=[];
 p.setDefaultTimeout(45000);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,100))});
 p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url().slice(0,120))});
 const click=key=>p.click(key),tab=k=>click('[data-tab="'+k+'"]');
 await p.goto(url,{timeout:60000,waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.body.inert&&!!cur,null,{timeout:30000});
 for(const [width,height] of [[1366,768],[390,844],[320,640]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(350);
  if(process.env.PULSE_QA)await p.screenshot({path:process.env.PULSE_QA+'/'+width+'.jpg',quality:82});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await click('#download');assert.equal(await p.getAttribute('#body a','href'),url.includes('github.io')?'https://mypulsemusic.pages.dev/download':'/download');await p.keyboard.press('Escape');
 await p.setViewportSize({width:1366,height:768});await p.waitForTimeout(300);
 assert.equal(await p.innerText('#download'),'Скачать для ПК');
 assert(await p.isVisible('#side'));assert.equal(await p.locator('#queue .row').count(),16);
 const rect=await p.locator('#disc').boundingBox();
 const origin=await p.evaluate(()=>$('water').toDataURL());
 await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await p.mouse.down();await p.waitForTimeout(200);
 await p.mouse.move(rect.x+rect.width/2+120,rect.y+rect.height/2+40,{steps:8});await p.waitForTimeout(140);
 assert(await p.evaluate(()=>pressure<.9&&dx>95&&dy>28));
 assert.notEqual(await p.evaluate(()=>$('water').toDataURL()),origin);
 if(process.env.PULSE_QA)await p.screenshot({path:process.env.PULSE_QA+'/drag.jpg',quality:88});
 await p.mouse.up();await p.waitForFunction(()=>!spring&&dx===0&&pressure===1);
 await tab('radio');await p.waitForTimeout(180);assert(await p.evaluate(()=>progressHome>0&&progressHome<1));
 await tab('home');await p.waitForFunction(()=>!flight&&progressHome===1);
 await tab('radio');await p.waitForSelector('#hero.compact');await p.waitForTimeout(600);
 if(process.env.PULSE_QA)await p.screenshot({path:process.env.PULSE_QA+'/radio.jpg',quality:84});
 await tab('home');await p.waitForFunction(()=>!flight);await click('#download');await p.waitForSelector('#body .soon');
 if(process.env.PULSE_QA)await p.screenshot({path:process.env.PULSE_QA+'/win.jpg',quality:84});
 await p.keyboard.press('Escape');
 await p.setViewportSize({width:390,height:844});
 await click('#play');await p.waitForFunction(()=>a.currentTime>.4);
 await click('#eq');await p.waitForSelector('#spectrum');
 for(let i=1;i<=4;i++){await click('#styles button:nth-child('+i+')');await p.waitForTimeout(100);assert(await p.evaluate(n=>mode===n&&levels.some(v=>v>.1),i))}
 await click('#cover');await click('#next');await p.waitForFunction(()=>a.currentTime>.25&&cur.n===1);
 await click('#sound');await click('#body input[type=checkbox]');await click('#panel .heading button');
 await p.waitForFunction(()=>Number.isFinite(a.duration),null,{timeout:25000});await p.evaluate(()=>sourceURL(upcoming(1)));await p.evaluate(()=>{a.currentTime=a.duration-5});await p.waitForFunction(()=>!!fade);await p.waitForFunction(()=>cur.n===2&&!a.paused,null,{timeout:16000});
 await click('#play');console.log('Audio, automatic crossfade, AI sound OK');
 await click('#like');await tab('likes');assert.equal(await p.locator('#results .row').count(),1);
 await click('#results .row button:last-child');await click('#body button:nth-child(2)');await p.fill('#body input','Favorites 1');await click('#body button');
 await tab('sets');await click('#results button');assert.equal(await p.locator('#results .row').count(),1);
 await click('#results .row button:last-child');assert.equal(await p.locator('#results .row').count(),0);
 await tab('radio');await click('#filters button:nth-child(7)');await p.waitForSelector('#results .row',{timeout:23000});
 console.log('New Year',await p.locator('#results .row').count());assert(await p.evaluate(()=>stationRows.every(t=>holiday.test(t.title))));
 assert(await p.evaluate(()=>stationRows.some(t=>/[а-яё]/i.test(t.title))&&stationRows.some(t=>!/[а-яё]/i.test(t.title))));
 assert.equal(await p.locator('#filters button').count(),7);assert(!/стример|streamer/i.test(await p.innerText('body')));
 await tab('mine');await click('#actions button:nth-child(2)');assert.equal(await p.locator('#results .row').count(),16);
 await p.fill('#query','https://www.youtube.com/playlist?list=PLRBp0Fe2GpgmsW46rJyudVFlY6IYjFBIK');await p.press('#query','Enter');
 await p.waitForFunction(()=>searchRows.length>1);console.log('Playlist metadata',await p.locator('#results .row').count());
 await p.fill('#query','python programming');await p.waitForSelector('#suggest button');await p.press('#query','Enter');await p.waitForSelector('#results .row');
 console.log('YT metadata',await p.locator('#results .row').count());
 await p.fill('#query','skyline');await p.press('#query','Enter');assert(await p.locator('#results .row').count()>=1);
 await tab('home');await click('#eq');assert(await p.isVisible('#styles'));assert.equal(await p.locator('#sleep,#mobileSleep,#timer').count(),0);
 await click('#play');await p.waitForFunction(()=>isPlaying());await click('#lang');await p.waitForFunction(()=>document.documentElement.lang==='en');assert(await p.evaluate(()=>isPlaying()));await click('#play');await tab('likes');await p.waitForSelector('#results .row');
 await p.setViewportSize({width:1366,height:768});
 await click('#eq');await p.waitForTimeout(400);assert(await p.isVisible('#spectrum'));
 if(process.env.PULSE_QA)await p.screenshot({path:process.env.PULSE_QA+'/neon.jpg',quality:88});await click('#cover');
 await p.setInputFiles('#files',{name:'QA.opus',mimeType:'audio/ogg',buffer:require('node:fs').readFileSync(require('node:path').join(__dirname,'public/audio/air00.opus'))});
 await p.waitForFunction(()=>tab==='mine'&&group().length===1);
 await p.reload();await p.waitForFunction(()=>typeof cur!=='undefined'&&!!cur);await tab('mine');assert.equal(await p.locator('#results .row').count(),1);
 await p.route('https://i.ytimg.com/vi/abcdefghijk/*',route=>route.fulfill({path:require('node:path').join(__dirname,'public/logo.png'),contentType:'image/png'}));
 await p.evaluate(()=>{window.YT={Player:class{
  constructor(id,opts){this.opts=opts;this.state=2;setTimeout(()=>opts.events.onReady({target:this}),10)}
  playVideo(){this.state=1;this.opts.events.onStateChange({data:1,target:this})}
  pauseVideo(){this.state=2;this.opts.events.onStateChange({data:2,target:this})}
  getVideoData(){return {title:'Example',author:'Example artist'}}
  getPlayerState(){return this.state}setVolume(){}destroy(){}
 }}});
 await p.fill('#query','https://youtu.be/abcdefghijk');await p.press('#query','Enter');
 await p.waitForFunction(()=>cur.yt==='abcdefghijk'&&isPlaying());
 assert(await p.isHidden('#ytBox'));await tab('queue');await p.waitForFunction(()=>!flight);
 assert(await p.isHidden('#ytBox'));await tab('home');await p.waitForFunction(()=>!flight);
 await click('#movie');assert(await p.isVisible('#ytBox'));await click('#cover');
 assert(await p.isHidden('#ytBox'));assert(await p.evaluate(()=>isPlaying()));
 await click('#movie');await click('#play');
 assert.equal(await p.evaluate(()=>isPlaying()),false);
 await click('#ytControls button:last-child');
 assert.equal(await p.locator('#ytBox').isHidden(),true);
 console.log('File persistence, simulated YouTube controls OK');
 await tab('radio');await p.evaluate(()=>{stationToken++;stationBatch=async()=>tracks.slice(0,4);stationRows=tracks.slice(0,4);stationNote='';render()});
 await click('#start');await p.waitForSelector('#start.on');await click('#start');assert(await p.evaluate(()=>a.paused));
 await p.evaluate(async()=>{refillAfter=0;await refill()});assert.equal(await p.locator('#queue .row').count(),4);
 await tab('queue');await click('#results .row:first-child button:last-child');assert.equal(await p.locator('#results .row').count(),3);
 await click('#queue .row:last-child .removeQueue');assert.equal(await p.locator('#results .row').count(),2);
 await click('#play');await p.waitForFunction(()=>isPlaying());await click('#queue .active .removeQueue');await p.waitForFunction(()=>isPlaying()&&queue.length===1);
 await click('#queue .removeQueue');assert(await p.evaluate(()=>queue.length===0&&!cur&&a.paused));
 await p.reload();await p.waitForFunction(()=>!document.body.inert);assert(await p.evaluate(()=>!queue.length&&!cur));
 await p.evaluate(async()=>{
  const original=stationBatch;
  try{
   stationBatch=async(c,t,i)=>i===0?tracks.slice(0,1):tracks.slice(0,16);
   page('radio');await tune()
  }finally{stationBatch=original}
 });
 assert.equal(await p.locator('#results .row').count(),16);
 await click('#start');await p.waitForFunction(()=>!!cur&&queue.length===16);await click('#play');
 await p.route('**/tracks.json',route=>route.fulfill({status:503,body:'offline'}));
 await p.reload();await p.waitForSelector('#panel[open] #body button');await p.unroute('**/tracks.json');await Promise.all([p.waitForEvent('load'),click('#body button')]);await p.waitForFunction(()=>typeof cur!=='undefined'&&!!cur);
 console.log('Radio toggle, queue removal and offline recovery OK');
 const offline=await browser.newPage();
 offline.on('pageerror',e=>errors.push(e.message));
 await offline.goto(url,{timeout:60000});
 await offline.waitForFunction(()=>!!navigator.serviceWorker.controller&&!document.body.inert,null,{timeout:45000});
 await offline.reload();await offline.waitForFunction(()=>!document.body.inert&&!!cur);
 await offline.evaluate(async()=>{await sourceURL(cur);if(!await caches.match(cur.url)){const res=await fetch(cur.url);await res.blob()}if(!await caches.match(cur.url))throw Error('Original missing from cache')});
 await offline.context().setOffline(true);
 await offline.reload({waitUntil:'domcontentloaded'});
 await offline.waitForFunction(()=>!document.body.inert&&!!cur);
 await offline.click('#play');await offline.waitForFunction(()=>a.currentTime>.2,null,{timeout:10000});
 await offline.close();console.log('Offline startup and cached original OK');
 assert.deepEqual(errors,[]);console.log('Lists, radio, search, live language switch, EN, persistence OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
