import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url))),out=resolve(root,'checks/pa3/vinh/index-pa02-contract');
const require=createRequire(import.meta.url);
const {chromium}=require('C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
let browser,base,mockBase;const children=[],requests=[],results=[],errors=[];
async function start(args,env,regex,onLine){
 const child=spawn(process.execPath,args,{cwd:root,env:{...process.env,...env},windowsHide:true});children.push(child);
 await new Promise((ok,no)=>{let text='';const timer=setTimeout(()=>no(Error(text)),15000);const receive=data=>{text+=data;onLine?.(data.toString());if(regex.test(text)){clearTimeout(timer);ok();}};child.stdout.on('data',receive);child.stderr.on('data',receive);child.on('error',no);child.on('exit',code=>{clearTimeout(timer);if(!regex.test(text))no(Error('exit'+code+text));});});
}
const wait=ms=>new Promise(done=>setTimeout(done,ms));
async function shot(page,name){await page.screenshot({path:resolve(out,name+'.png'),fullPage:false});}
async function measure(page){return page.evaluate(()=>({width:innerWidth,height:innerHeight,scrollY,documentHeight:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth,active:{tag:document.activeElement.tagName,id:document.activeElement.id,text:document.activeElement.textContent?.slice(0,100),outline:getComputedStyle(document.activeElement).outline},headings:[...document.querySelectorAll('h1,h2')].map(x=>({tag:x.tagName,text:x.textContent.trim(),top:x.getBoundingClientRect().top+scrollY})),videos:[...document.querySelectorAll('video')].map(x=>({width:x.videoWidth,height:x.videoHeight,duration:Number.isFinite(x.duration)?x.duration:null,paused:x.paused,readyState:x.readyState,poster:x.poster})),unloaded:[...document.images].filter(x=>x.getBoundingClientRect().height&&(!x.complete||!x.naturalWidth)).map(x=>x.getAttribute('src'))}));}
async function region(page,selector,name){const target=page.locator(selector).first();if(!await target.count())return;await target.scrollIntoViewIfNeeded();await page.evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-24),await target.elementHandle());await wait(80);await shot(page,name);}
try{
 await mkdir(out,{recursive:true});
 await start(['mock/server.mjs'],{PORT:'0',MOCK_MODE:'normal'},/GradStudio mock listening/,text=>{const port=text.match(/PORT=(\d+)/);if(port)mockBase='http://127.0.0.1:'+port[1];if(/^[A-Z]+ \//.test(text))requests.push(text.trim());});
 await start(['checks/pa3/vinh/p08-preview.mjs'],{P08_MOCK_BASE:mockBase},/P08 preview listening/,text=>{const port=text.match(/PORT=(\d+)/);if(port)base='http://127.0.0.1:'+port[1];});
 browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 for(const width of [360,768,1280]){
  const ctx=await browser.newContext({viewport:{width,height:850},locale:'vi-VN',reducedMotion:'no-preference'});
  const pa02=await ctx.newPage(),pa03=await ctx.newPage();
  for(const page of [pa02,pa03]){page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',route=>{const protocol=new URL(route.request().url()).protocol;if(protocol==='file:'||['localhost','127.0.0.1'].includes(new URL(route.request().url()).hostname))return route.continue();return route.abort();});}
  await pa02.goto(pathToFileURL(resolve(root,'index.html')).href);await pa02.evaluate(()=>document.fonts.ready);await wait(350);
  // No mouse/keyboard/focus operation before initial hero screenshots.
  await pa03.goto(base+'/');await pa03.evaluate(()=>document.fonts.ready);await wait(500);
  await shot(pa02,`pa02-${width}-initial`);await shot(pa03,`pa03-${width}-initial`);
  const record={width,pa02:await measure(pa02),pa03:await measure(pa03),observations:[]};
  await region(pa02,'#packages',`pa02-${width}-offers`);await region(pa03,'#services',`pa03-${width}-offers`);
  await region(pa02,'#gallery',`pa02-${width}-shelf`);await region(pa03,'#sample-photos',`pa03-${width}-photos`);
  await pa02.emulateMedia({reducedMotion:'reduce'});
  const covers=pa02.locator('[data-services-gallery-cover]');await covers.first().click();await wait(850);
  await region(pa02,'[data-services-gallery-theme]:not([hidden])',`pa02-${width}-book-1`);
  const open=pa02.locator('[data-services-gallery-theme]:not([hidden])');
  for(const n of [2,3]){await open.locator('[data-services-gallery-next]').click();await wait(600);await region(pa02,'[data-services-gallery-theme]:not([hidden])',`pa02-${width}-book-${n}`);}
  record.observations.push({kind:'PA02 reference page count',status:await open.locator('[data-services-gallery-status]').innerText()});
  await open.locator('[data-services-gallery-previous]').click();await wait(600);await open.locator('[data-services-gallery-photo]:visible').first().click();await pa02.locator('dialog[open]').waitFor();await shot(pa02,`pa02-${width}-dialog`);await pa02.keyboard.press('Escape');
  record.observations.push({kind:'PA02 dialog Escape returned focus',active:await pa02.evaluate(()=>document.activeElement.getAttribute('data-services-gallery-photo'))});
  await region(pa02,'#chat',`pa02-${width}-chat`);await region(pa03,'#consultation',`pa03-${width}-consultation`);
  await pa02.locator('[data-services-flip]').click();await pa02.locator('[data-services-back]').waitFor();await shot(pa02,`pa02-${width}-note`);await pa02.keyboard.press('Escape');
  await pa02.locator('[data-services-pick]').nth(1).click();record.observations.push({kind:'PA02 paired slideshow',selected:await pa02.locator('[data-services-pick][aria-pressed=true]').getAttribute('aria-label')});
  const structure=await pa02.evaluate(()=>({
   slides:[...document.querySelectorAll('[data-services-slide]')].map(x=>({...x.dataset,photo:x.querySelector('img').getAttribute('src'),companion:[...document.querySelectorAll('[data-services-companion]')][[...document.querySelectorAll('[data-services-slide]')].indexOf(x)].querySelector('img').getAttribute('src')})),
   albums:[...document.querySelectorAll('[data-services-gallery-theme]')].map(x=>({id:x.id,theme:x.dataset.servicesGalleryTheme,title:x.querySelector('h3')?.textContent,spreads:[...x.querySelectorAll('[data-services-gallery-spread]')].map((s,i)=>({index:i,pages:[...s.children].filter(p=>p.classList.contains('services-gallery-page')).map(p=>({className:p.className,text:p.innerText,photos:[...p.querySelectorAll('img')].map(im=>({src:im.getAttribute('src'),alt:im.alt,width:im.naturalWidth,height:im.naturalHeight,caption:im.closest('figure')?.querySelector('figcaption')?.textContent}))}))}))}))
  }));
  if(width===1280)await writeFile(resolve(out,'pa02-structure.json'),JSON.stringify(structure,null,2)+'\n');
  await pa03.goto(base+'/#sample-photos');await wait(500);record.hashOnOpen=await measure(pa03);
  await pa03.goto(base+'/');await wait(350);await pa03.reload();await wait(350);record.pa03AfterF5=await measure(pa03);
  results.push(record);await ctx.close();console.log('AUDITED',width);
 }
}catch(error){console.error(error.stack);process.exitCode=1;}
finally{await browser?.close();for(const child of children.reverse()){if(child.exitCode===null&&child.signalCode===null){const ended=once(child,'exit');child.kill();await ended;}}await writeFile(resolve(out,'baseline-browser.json'),JSON.stringify({recordedAtUtc:new Date().toISOString(),sourceHEAD:'2fdd9f63d97dffef3c7d9d1b58b08afbc2d1a993',scope:'BEFORE implementation, visual audit only; no parity claim; no G6 integration',results,errors,requests},null,2)+'\n');}
