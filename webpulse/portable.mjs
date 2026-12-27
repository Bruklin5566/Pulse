// Generate a standalone local player exclusively from bundled public assets.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('./public/',import.meta.url));
const file=name=>fs.readFileSync(path.join(dir,name));
const text=name=>file(name).toString('utf8');
const data=(name,type)=>'data:'+type+';base64,'+file(name).toString('base64');
const images=Object.fromEntries(['logo.png','pool.png','word.png','favicon.ico'].map(name=>[name,data(name,name.endsWith('.ico')?'image/x-icon':'image/png')]));
const songs=Object.fromEntries(JSON.parse(text('tracks.json')).map(track=>{
 const name='audio/'+track.id.slice(6)+'.opus';
 return [name,data(name,'audio/ogg')]
}));
let html=text('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+text('style.css')+'</style>');
html=html.replace(/<script src="player.js">[\s\S]+$/,'');
for(const [key,val] of Object.entries(images))html=html.replaceAll('"'+key+'"','"'+val+'"');
let code=['player.js','audio.js','video.js','visual.js'].map(text).join('\n;\n');
code=code.replace("location.hostname==='bruklin5566.github.io'",'true')
 .replaceAll("'logo.png'","embeddedImages['logo.png']").replace("'pool.png'","embeddedImages['pool.png']")
 .replace('if(t.file)return Promise.resolve(t.url);','if(t.file)return Promise.resolve(t.url);if(embeddedSongs[t.url])return Promise.resolve(embeddedSongs[t.url]);')
 .replace(/fetch\('(model|genres|tracks)\.json'[^)]*(?:\)\})?\)\.then\(r=>r\.json\(\)\)/g,(_,name)=>'Promise.resolve('+text(name+'.json')+')');
if(/fetch\('(model|genres|tracks)\.json/.test(code))throw Error('Missing embedded metadata');
html+='<script>const embeddedImages='+JSON.stringify(images)+',embeddedSongs='+JSON.stringify(songs)+';</script><script>'+code+'</script></body></html>';
fs.writeFileSync(process.argv[2]||'Pulse.html',html);

