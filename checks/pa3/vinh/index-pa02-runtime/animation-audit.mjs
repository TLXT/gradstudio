import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {using} from '../index-pa02-frontend/browser-utils.mjs';
const samples=[],out=new URL('./',import.meta.url);
await using(async({base,context,pageErrors})=>{
 for(const width of [360,1280]){
  const ctx=await context({viewport:{width,height:850},reducedMotion:'no-preference'}),p=await ctx.newPage();await p.goto(base+'/');await p.locator('#hero-title em').waitFor();await p.locator('.services-gallery-cover').first().click();const book=p.locator('.services-gallery-collection');
  for(const kind of ['cover','next','previous']){
   if(kind!=='cover')await book.getByRole('button',{name:kind==='next'?'Trang sau →':'← Trang trước',exact:true}).click();
   const leaf=book.locator('.services-gallery-turn-leaf');await leaf.waitFor({state:'attached'});
   await leaf.evaluate(x=>{x.getAnimations()[0].pause();});
   for(const time of [160,360]){
    await leaf.evaluate((x,t)=>{x.getAnimations()[0].currentTime=t;},time);
    const frame=await leaf.evaluate(x=>({axis:x.dataset.axis,angle:x.dataset.angle,transform:getComputedStyle(x).transform,front:getComputedStyle(x.firstElementChild).backfaceVisibility,back:getComputedStyle(x.lastElementChild).backfaceVisibility,coverBackground:x.querySelector('.services-gallery-opening-cover')&&getComputedStyle(x.querySelector('.services-gallery-opening-cover')).backgroundColor}));
    if(kind==='cover')assert.notEqual(frame.coverBackground,'rgba(0, 0, 0, 0)');assert.equal(frame.front,'hidden');assert.equal(frame.back,'hidden');samples.push({width,kind,time,...frame});
    await writeFile(new URL(`leaf-${width}-${kind}-${time}.png`,out),await book.locator('.services-gallery-book').screenshot());
   }
   await leaf.evaluate(x=>x.getAnimations()[0].play());await leaf.waitFor({state:'detached'});
  }
  await ctx.close();
 }
 assert.deepEqual(pageErrors,[]);await writeFile(new URL('animation-audit.json',out),JSON.stringify({scope:'Real API/real WAAPI; timeline paused at160ms/360ms solely for full-book screenshot, continuous live playback separately tested in browser.mjs',samples,pageErrors},null,2));console.log('PASS12 sampled real leaf frames with nontransparent cover and two backface-hidden faces');
});
