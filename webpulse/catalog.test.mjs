import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseResults,api} from './api.mjs';
import fs from 'node:fs';
test('Metadata, playlist entries, duplicates, invalid video ID',()=>{
 const row={videoId:'abcdefghijk',title:{runs:[{text:'A'}]},lengthText:{simpleText:'1:02:30'}};
 const data={contents:[{videoRenderer:row},{videoRenderer:row},{videoRenderer:{...row,videoId:'bad'}},{playlistVideoRenderer:{...row,videoId:'01234567890'}}]};
 const results=parseResults('<script>var ytInitialData = '+JSON.stringify(data)+';</script>');
 assert.equal(results.length,2);assert.equal(results[0].duration,3750);assert.equal(results[1].title,'A');
 assert.deepEqual(parseResults('No results'),[])
});
test('Only fixed metadata routes and valid parameters',async()=>{
 for(const [path,status] of [['search?q=',400],['list?q=https://example.org',404],['video?q=123',404],['suggest?q='+'b'.repeat(161),400]]){
  assert.equal((await api(new Request('https://example.org/api/'+path))).status,status)
 }
});
test('Check all bundled tracks and network dimensions',()=>{
 const list=JSON.parse(fs.readFileSync('public/tracks.json'));
 assert.equal(list.length,16);
 for(const t of list){assert.match(t.id,/^local:air\d\d$/);assert.ok(fs.statSync('public/audio/'+t.id.slice(6)+'.opus').size>1024)}
 const [w,b,v]=JSON.parse(fs.readFileSync('public/model.json'));assert.equal(w.length,6);assert.equal(b.length,v.length);assert.equal(w[0].length,b.length)
});


import {range,size} from './windows.mjs';
test('Full installer, resume, suffix and invalid ranges',()=>{
 assert.deepEqual(range(null),[0,size-1]);
 assert.deepEqual(range('bytes=8388590-8388620'),[8388590,8388620]);
 assert.deepEqual(range('bytes=1-'),[1,size-1]);
 assert.deepEqual(range('bytes=-30'),[size-30,size-1]);
 for(const bad of ['bytes=4-3','bytes=999999999-','bytes=-0','bytes=-','bytes=foo'])assert.equal(range(bad),null)
});

