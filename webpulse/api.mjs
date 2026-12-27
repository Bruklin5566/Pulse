// Only public catalog information. Never proxy audio, video or arbitrary URLs.
const textOf=v=>v?.simpleText||v?.runs?.map(r=>r.text).join('')||'';
export function parseResults(html){
 const marker=html.match(/(?:var ytInitialData|window\["ytInitialData"\])\s*=\s*/);
 if(!marker)return [];
 const raw=html.slice(marker.index+marker[0].length).split(';</script>')[0];
 const data=JSON.parse(raw),out=new Map();
 function walk(obj){
  if(!obj||typeof obj!=='object'||out.size>=100)return;
  const card=obj.lockupViewModel;
  if(card?.contentType==='LOCKUP_CONTENT_TYPE_VIDEO'){
   const id=card.contentId,meta=card.metadata?.lockupMetadataViewModel;
   const title=meta?.title?.content;
   const line=meta?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0]?.text;
   const avatar=meta?.image?.decoratedAvatarViewModel;
   const channel=avatar?.rendererContext?.commandContext?.onTap?.innertubeCommand?.browseEndpoint?.browseId;
   const artist=line?.content||avatar?.a11yLabel?.split('"')[1]||'YouTube';
   const badges=card.contentImage?.thumbnailViewModel?.overlays?.flatMap(o=>o.thumbnailBottomOverlayViewModel?.badges||[])||[];
   const clock=badges.map(b=>b.thumbnailBadgeViewModel?.text).find(s=>/^\d+(?::\d+){1,2}$/.test(s))||'';
   const duration=clock.split(':').reduce((n,s)=>n*60+Number(s),0);
   if(/^[\w-]{11}$/.test(id)&&title&&!out.has(id))out.set(id,{id,title,artist,duration,channel});
   return
  }
  let v=obj.videoRenderer||obj.playlistVideoRenderer;
  if(v){
   let id=v.videoId,title=textOf(v.title),artist=textOf(v.ownerText)||textOf(v.shortBylineText)||'YouTube';
   let duration=textOf(v.lengthText).split(':').reduce((n,s)=>n*60+Number(s),0);
   const channel=(v.ownerText||v.shortBylineText)?.runs?.[0]?.navigationEndpoint?.browseEndpoint?.browseId;
   if(/^[\w-]{11}$/.test(id)&&title&&v.isPlayable!==false)out.set(id,{id,title,artist,duration:duration||0,channel});
   return
  }
  for(const child of Object.values(obj))walk(child)
 }
 walk(data.contents);return [...out.values()]
}
const allow={'Access-Control-Allow-Origin':'*','Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=180'};
export async function api(request){
 const {pathname,searchParams:p}=new URL(request.url);
 if(request.method!=='GET')return new Response(null,{status:405});
 const q=(p.get('q')||'').trim();
 if(!q||q.length>160)return new Response('[]',{headers:allow,status:400});
 const lang=p.get('lang')==='en'?'en':'ru';
 try{
  let url;
  if(pathname==='/api/suggest')url='https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl='+lang+'&q='+encodeURIComponent(q);
  else if(pathname==='/api/list'&&/^[\w-]{5,110}$/.test(q))url='https://www.youtube.com/playlist?list='+encodeURIComponent(q)+'&hl='+lang;
  else if(pathname==='/api/search')url='https://www.youtube.com/results?search_query='+encodeURIComponent(q)+'&hl='+lang;
  else return new Response(null,{status:404});
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),7000);
  let r;
  try{r=await fetch(url,{headers:{'Accept-Language':lang},signal:controller.signal,redirect:'manual',cf:{cacheTtl:180,cacheEverything:true}})}
  finally{clearTimeout(timeout)}
  if(!r.ok)throw Error('status '+r.status);
  const rows=pathname==='/api/suggest'?(await r.json())[1].filter(v=>typeof v==='string').slice(0,7):parseResults(await r.text());
  return Response.json(rows,{headers:allow})
 }catch{return Response.json([],{status:503,headers:{...allow,'Cache-Control':'no-store'}})}
}



