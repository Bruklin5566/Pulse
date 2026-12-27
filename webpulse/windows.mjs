export const version='2.7.10',size=166908987,chunk=8*1024*1024;
export const sha='df3167cbdc334e616bb756dc5492536ddd4c7e4717652eae2bc418f602c49ade';
export const part=n=>'win/'+version+'/'+n+'.bin';
export function range(header){
 if(!header)return [0,size-1];
 const m=/^bytes=(\d*)-(\d*)$/.exec(header);
 if(!m||(!m[1]&&!m[2]))return null;
 const first=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
 const last=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
 return first<=last?[first,last]:null;
}
export async function download({request,env,waitUntil}){
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
 const spec=request.headers.get('range'),bounds=range(spec);
 if(!bounds)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const [first,last]=bounds,len=last-first+1;
 const headers={'Content-Disposition':'attachment; filename="Pulse-Setup-'+version+'.exe"','Content-Type':'application/octet-stream','Accept-Ranges':'bytes','Content-Length':String(len),'Cache-Control':'no-transform, no-store','X-Content-Type-Options':'nosniff','ETag':'"'+sha+'"'};
 if(spec)headers['Content-Range']='bytes '+first+'-'+last+'/'+size;
 const options={status:spec?206:200,headers};
 if(request.method==='HEAD')return new Response(null,options);
 const pipe=new FixedLengthStream(len);
 const writer=pipe.writable.getWriter();
 async function pump(){
  try{
   for(let i=Math.floor(first/chunk);i<=Math.floor(last/chunk);i++){
    const url=new URL('/'+part(i),request.url);
    const r=await env.ASSETS.fetch(new Request(url));
    if(!r.ok)throw Error('Missing part');
    const data=new Uint8Array(await r.arrayBuffer());
    if(data.length!==Math.min(chunk,size-i*chunk))throw Error('Incomplete part');
    await writer.write(data.subarray(Math.max(0,first-i*chunk),last-i*chunk+1))
   }
   await writer.close()
  }catch(e){await writer.abort(e)}
 }
 waitUntil(pump());
 return new Response(pipe.readable,options)
}
