import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { validateCatalogue, formatPrice, photosForService, includedExtras, localPhotoPath } from '../../../client/src/features/catalogue/model.js';

async function catalogue() {
  const source=await readFile(new URL('../../../docs/api/02-catalogue.md',import.meta.url),'utf8');
  const response=[...source.matchAll(/```http\r?\n([\s\S]*?)\r?\n```/g)].map(x=>x[1]).find(x=>x.startsWith('HTTP/1.1 200'));
  return JSON.parse(response.split(/\r?\n\r?\n/).slice(1).join('\n\n'));
}
test('accept committed catalogue, empty top/nested lists and nullable package fields',async()=>{
  const data=await catalogue();assert.equal(validateCatalogue(data),data);
  const empty=structuredClone(data);for(const key of ['services','extras','photos','reviews','shootTypes'])empty[key]=[];empty.studio.processSteps=[];
  assert.equal(validateCatalogue(empty),empty);
  data.services[0].packages=[];assert.equal(validateCatalogue(data),data);
});
test('reject malformed required lists, unsafe photo URL and invalid review rating',async()=>{
  for(const mutate of [d=>{d.extras=null;},d=>{d.services[0].packages=null;},d=>{d.services[0].packages[0].features=null;},d=>{d.photos[0].src='https://evil.test/photo.jpg';},d=>{d.reviews[0].rating=6;}]){
    const data=await catalogue();mutate(data);assert.throws(()=>validateCatalogue(data),e=>e.code==='INVALID_RESPONSE');
  }
});
test('price keeps null distinct from zero, starting prices and per-person units',()=>{
  assert.equal(formatPrice({priceVnd:null,priceUnit:'booking',isStartingPrice:false}),'Liên hệ báo giá');
  assert.match(formatPrice({priceVnd:0,priceUnit:'booking',isStartingPrice:false}),/^0/);
  assert.match(formatPrice({priceVnd:350000,priceUnit:'person',isStartingPrice:true}),/^Từ .*\/người$/);
});
test('photo and included-extra references use API IDs only; missing reference has no fallback',async()=>{
  const data=await catalogue();const service=data.services[0];
  assert.deepEqual(photosForService(data.photos,service.id),data.photos.filter(x=>x.serviceId===service.id));
  assert.deepEqual(photosForService(data.photos,'no-match'),[]);
  assert.deepEqual(includedExtras(service.packages[0],data.extras).map(x=>x.id),['makeup']);
  assert.deepEqual(includedExtras({...service.packages[0],includedExtraIds:['missing']},data.extras),[]);
});
test('image paths accept only local shared paths, reject traversal/encoded separators/protocol',()=>{
  assert.equal(localPhotoPath('/shared/catalogue/a.webp'),true);
  for(const value of ['https://evil.test/a','//evil.test/a','/assets/a','/shared/../a','/shared/%2e%2e/a','/shared/%2F%2Fevil/a','/shared/\\evil','/shared/a?url=x'])assert.equal(localPhotoPath(value),false,value);
});
