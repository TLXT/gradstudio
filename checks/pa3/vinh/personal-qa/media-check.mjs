import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {using,wait} from './browser-utils.mjs';
const results=[];
await using(async({base,context,logs,pageErrors,external})=>{
 try{
  const ctx=await context({reducedMotion:'no-preference'}),p=await ctx.newPage();await p.goto(base+'/');await p.locator('#hero-title em').waitFor();const video=p.locator('video');await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2&&!document.querySelector('video').paused);
  let t=await video.evaluate(x=>x.currentTime);await wait(400);assert.ok(await video.evaluate(x=>x.currentTime)>t);results.push({name:'LIVE media currentTime advances with visible viewport',result:'PASS'});
  await p.getByRole('button',{name:'Tạm dừng video nền',exact:true}).click();await p.locator('#gallery').scrollIntoViewIfNeeded();await p.evaluate(()=>scrollTo(0,0));await wait(250);assert.equal(await video.evaluate(x=>x.paused),true);t=await video.evaluate(x=>x.currentTime);await wait(300);assert.ok(Math.abs(await video.evaluate(x=>x.currentTime)-t)<.05);results.push({name:'LIVE userpause survives out/in; media time stops',result:'PASS'});
  await p.getByRole('button',{name:'Phát video nền',exact:true}).click();await p.waitForFunction(()=>!document.querySelector('video').paused);
  // Activate the existing image link without scrolling first, isolating dialog pause from intersection pause.
  await p.locator('.services-polaroid-main a').evaluate(x=>x.click());await p.locator('dialog[open]').waitFor();assert.equal(await video.evaluate(x=>x.paused),true);await p.keyboard.press('Escape');await p.evaluate(()=>scrollTo(0,0));await p.waitForFunction(()=>!document.querySelector('video').paused);results.push({name:'LIVE existing image-link activation without scroll: dialog pauses video, close resumes',result:'PASS'});
  await p.locator('#gallery').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.querySelector('video').paused);await p.evaluate(()=>scrollTo(0,0));await p.waitForFunction(()=>!document.querySelector('video').paused);results.push({name:'LIVE viewport out pauses; viewport in resumes when user did not pause',result:'PASS'});
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>document.querySelector('video').paused&&!document.querySelector('video').hasAttribute('src'));results.push({name:'BROWSER_EMULATED_MEDIA reduced motion uses poster, no video src',result:'PASS'});await ctx.close();
  const broken=await context({reducedMotion:'no-preference'}),b=await broken.newPage();let block=true;await b.route('**/*.mp4',r=>block?r.abort():r.continue());await b.goto(base+'/');await b.getByText('Chưa phát được video nền. Đang dùng ảnh tĩnh.',{exact:true}).waitFor();await b.screenshot({path:new URL('video-error-retry.png',import.meta.url).pathname.replace(/^\//,'')});block=false;await b.getByRole('button',{name:'Thử lại video',exact:true}).click();await b.waitForFunction(()=>document.querySelector('video')?.readyState>=2&&!document.querySelector('video').paused);results.push({name:'BROWSER_MEDIA_FAULT mp4 aborted then Retry releases fault and real playback recovers',result:'PASS'});await broken.close();
  assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);
 }catch(error){results.push({name:'media suite',result:'FAIL',error:error.stack});console.error(error.stack);process.exitCode=1;}
 finally{await writeFile(new URL('media-results.json',import.meta.url),JSON.stringify({recordedAtUtc:new Date().toISOString(),results,logs,pageErrors,external,nativeHiddenTab:'NOT RUN; separate native-browser-probe measured no visibility transition'},null,2)+'\n');for(const r of results)console.log(r.result,r.name);}
});
