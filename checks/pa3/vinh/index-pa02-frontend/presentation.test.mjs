import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import {validateCatalogue} from '../../../../client/src/features/catalogue/model.js';
const doc=await readFile(new URL('../../../../docs/api/02-catalogue.md',import.meta.url),'utf8');
const data=JSON.parse(doc.match(/HTTP\/1\.1 200 OK\r?\nContent-Type: application\/json; charset=utf-8\r?\n\r?\n([\s\S]*?)\r?\n```/)[1]);
const empty=x=>Array.isArray(x)?[]:x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,empty(v)])):x;
test('presentation accepts committed catalogue and recursive empty, null video and nested empty pages',()=>{
 assert.equal(validateCatalogue(data),data);const blank=empty(data);assert.equal(validateCatalogue(blank),blank);
 const copy=structuredClone(data);copy.presentation.heroVideo=null;copy.presentation.albums[0].spreads[0].pages=[];validateCatalogue(copy);
});
test('malformed presentation media URLs/arrays/page layout/IDs fail before render',()=>{
 for(const change of [x=>x.presentation.heroVideo.src='https://example.com/video.mp4',x=>x.presentation.heroVideo.posterSrc='/shared/../wrong.jpg',x=>x.presentation.slides=null,x=>x.presentation.albums[0].spreads[0].pages[0].layout='unknown',x=>x.presentation.albums[0].spreads[0].pages[0].photoIds='bad',x=>x.services[0].packages[0].coverPhotoId=4]){
  const copy=structuredClone(data);change(copy);assert.throws(()=>validateCatalogue(copy),e=>e.code==='INVALID_RESPONSE');
 }
});
