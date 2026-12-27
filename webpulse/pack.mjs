import {version,size,chunk,part,sha} from './windows.mjs';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const exe=readFileSync(process.argv[2]||'../Setup/v'+version+'/Pulse-Setup.exe');
if(exe.length!==size||createHash('sha256').update(exe).digest('hex')!==sha)throw Error('Full installer mismatch');
mkdirSync('public/win/'+version,{recursive:true});
for(let i=0;i*chunk<size;i++)writeFileSync('public/'+part(i),exe.subarray(i*chunk,(i+1)*chunk));
console.log('Full Windows installer verified',version,size)
