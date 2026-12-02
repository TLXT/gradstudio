import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const out = resolve(root, 'checks/pa3/vinh');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PA3_PLAYWRIGHT_MODULE || 'C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const executablePath = process.env.PA3_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const base = 'http://127.0.0.1:4173';
const users = JSON.parse(await readFile(resolve(root, 'mock/data/users.json'), 'utf8'));
const tokenKey = 'gradstudio.pa3.token';
const cases = [], requests = [], pageErrors = [], external = [], servers = [];
let mock, browser;
const sleep = ms => new Promise(done => setTimeout(done, ms));
async function check(name, action) {
  const start=Date.now();
  try { await action(); cases.push({name,result:'PASS',ms:Date.now()-start}); console.log('PASS',name); }
  catch(error) { cases.push({name,result:'FAIL',error:error.stack}); throw error; }
}
async function portFree(port) {
  const server=createServer();server.listen(port);await once(server,'listening');await new Promise(done=>server.close(done));
}
function start(args,cwd,env,ready,onLine) {
  const child=spawn(process.execPath,args,{cwd,env:{...process.env,...env},windowsHide:true});servers.push(child);
  const completed=new Promise((accept,reject)=>{
    let output='';let settled=false;
    const timer=setTimeout(()=>{if(!settled)reject(new Error('Startup timeout: '+output));},15000);
    const receive=data=>{const text=data.toString();output+=text;onLine?.(text);if(ready.test(output)&&!settled){settled=true;clearTimeout(timer);accept(child);}};
    child.stdout.on('data',receive);child.stderr.on('data',receive);
    child.once('error',reject);child.once('exit',code=>{clearTimeout(timer);if(!settled)reject(new Error('Startup exit '+code+': '+output));});
  });
  return completed;
}
async function stop(child) {
  if(!child || child.exitCode!==null || child.signalCode!==null)return;
  const ended=once(child,'exit');child.kill();await ended;
}
async function restart(mode) {
  await stop(mock);
  mock=await start(['mock/server.mjs'],root,{PORT:'3001',MOCK_MODE:mode},/GradStudio mock listening/,
    text=>{for(const line of text.split(/\r?\n/))if(/^[A-Z]+ \//.test(line))requests.push({mode,line});});
}
async function context() {
  const ctx=await browser.newContext({viewport:{width:1280,height:850},locale:'vi-VN',reducedMotion:'reduce'});
  await ctx.route('**/*',route=>{const url=new URL(route.request().url());if(['127.0.0.1','localhost'].includes(url.hostname))return route.continue();external.push(url.href);return route.abort();});
  ctx.on('page',page=>page.on('pageerror',error=>pageErrors.push(error.message)));
  return ctx;
}
async function login(page,user,target=base+'/sign-in') {
  await page.goto(target);await page.getByLabel('Email',{exact:true}).fill(user.email);await page.getByLabel('Mật khẩu',{exact:true}).fill(user.password);
  await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL(base+'/'+user.role);
  await page.getByRole('heading',{level:1}).filter({hasText: user.role==='customer'?'Trang khách hàng':user.role==='admin'?'Trang quản trị':user.role==='staff'?'Trang nhân viên':'Trang Superadmin'}).waitFor();
}
async function semantics(page,label,width,screenshot=false) {
  await page.evaluate(()=>document.fonts.ready);
  const details=await page.evaluate(()=>({
    width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,
    h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,nav:document.querySelectorAll('nav').length,
    lang:document.documentElement.lang,
    brandHeight:document.querySelector('.brand').getBoundingClientRect().height,
    badInputs:[...document.querySelectorAll('input:not([type=hidden])')].filter(input=>!input.labels?.length).map(input=>input.id),
    smallTargets:[...document.querySelectorAll('a,button,input')].filter(element=>{
      const r=element.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<43.5;
    }).map(element=>({tag:element.tagName,text:element.textContent,height:element.getBoundingClientRect().height})),
    brokenImages:[...document.images].filter(img=>!img.complete||!img.naturalWidth).map(img=>img.src),
    focus:document.activeElement?.tagName,
  }));
  assert.equal(details.overflow,false,JSON.stringify(details));assert.equal(details.h1,1);assert.equal(details.main,1);assert.equal(details.lang,'vi');
  assert.ok(details.brandHeight<=52,'Logo phải giữ trên một dòng, không bị ép vỡ chữ.');
  assert.deepEqual(details.badInputs,[]);assert.deepEqual(details.brokenImages,[]);if(width===360)assert.deepEqual(details.smallTargets,[]);
  if(screenshot)await page.screenshot({path:resolve(out,`p06-${label}-${width}.png`),fullPage:true});
  return details;
}

const matrix=[];
async function ready(page){await page.getByRole('heading',{name:'Tốt nghiệp Premium',exact:true}).waitFor();}
async function images(page){
  for(const image of await page.locator('img').all())await image.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>[...document.images].every(image=>image.complete));
  await page.evaluate(()=>scrollTo(0,0));
}
try {
  for(const port of [3001,4173,5173])await portFree(port);
  await restart('normal');
  await start(['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],resolve(root,'client'),{},/Local:/);
  await start(['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5173','--strictPort'],resolve(root,'client'),{},/Local:/);
  browser=await chromium.launch({executablePath,headless:true});
  await check('Public normal: đầy đủ G1 từ API, dev/preview, một GET catalogue khi không thao tác',async()=>{
    for(const origin of [base,'http://127.0.0.1:5173']){
      const ctx=await context(),page=await ctx.newPage();const before=requests.length;
      await page.goto(origin+'/');await ready(page);await images(page);
      assert.equal(await page.locator('#extras h3').count(),2);
      assert.equal(await page.locator('#sample-photos figure').count(),3);
      assert.equal(await page.getByText('Đánh giá minh họa',{exact:true}).count(),1);
      assert.equal(await page.locator('#process li').count(),3);
      assert.equal(await page.locator('#services article.catalogue-package').count(),3);
      assert.equal(await page.getByText('Chỉ giữ lịch sau khi cọc thành công và tài nguyên được kiểm tra lại.',{exact:true}).count(),1);
      await sleep(550);assert.equal(requests.slice(before).filter(x=>x.line==='GET /api/catalogue 200').length,1);
      await ctx.close();
    }
  });
  await check('Normal 360/768/1280: responsive/semantic/keyboard, assets local và ảnh đúng metadata',async()=>{
    const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await ready(page);await images(page);
    for(const width of [360,768,1280]){
      await page.setViewportSize({width,height:850});await images(page);matrix.push({mode:'normal',...await semantics(page,'catalogue',width,true)});
    }
    await page.getByRole('link',{name:'Gói chụp',exact:true}).focus();await page.keyboard.press('Enter');assert.equal(new URL(page.url()).hash,'#services');
    await page.getByRole('link',{name:/^Tư vấn gói này\s*:\s*Tốt nghiệp Premium$/}).focus();assert.equal(await page.locator(':focus').getAttribute('href'),'/customer');
    await writeFile(resolve(out,'p06-catalogue.rendered.html'),await page.content());
    // Actual computed foreground/background (all tested text is on opaque light surfaces).
    const colors=await page.evaluate(()=>['.catalogue-price','.catalogue-credit','.catalogue-service-type'].map(selector=>{
      const el=document.querySelector(selector);let node=el,bg;
      while(node){const c=getComputedStyle(node).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent'){bg=c;break;}node=node.parentElement;}
      return {selector,color:getComputedStyle(el).color,background:bg};
    }));
    const luminance=c=>{const channels=c.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;});return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];};
    for(const c of colors){const a=luminance(c.color),b=luminance(c.background);c.contrast=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);assert.ok(c.contrast>=4.5,JSON.stringify(c));}
    await writeFile(resolve(out,'p06-contrast.json'),JSON.stringify(colors,null,2)+'\n');
    await ctx.close();
  });
  await check('CTA consultation signed out → login → customer; wrong-role → Forbidden; G2 năm tài khoản',async()=>{
    const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await ready(page);
    await page.getByRole('link',{name:/^Tư vấn gói này\s*:\s*Tốt nghiệp Premium$/}).click();await page.waitForURL(base+'/sign-in');
    await page.getByLabel('Email',{exact:true}).fill(users[0].email);await page.getByLabel('Mật khẩu',{exact:true}).fill(users[0].password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL(base+'/customer');
    await page.reload();await page.getByRole('heading',{name:'Trang khách hàng',exact:true}).waitFor();await ctx.close();
    for(const user of users){const c=await context(),p=await c.newPage();await login(p,user);await p.goto(base+'/');await ready(p);await p.getByRole('link',{name:'Tư vấn với studio',exact:true}).click();await p.waitForURL(base+(user.role==='customer'?'/customer':'/forbidden'));await c.close();}
  });
  await check('Slow: loading từng section, không polling/spam GET',async()=>{
    await restart('slow');const ctx=await context(),page=await ctx.newPage();const before=requests.length;
    await page.goto(base+'/');await page.getByText('Đang mở danh mục dịch vụ…',{exact:true}).waitFor();
    for(const id of ['services','extras','sample-photos','reviews','process'])assert.equal(await page.locator('#'+id+' [role=status]').count(),1,id);
    await ready(page);await sleep(500);assert.equal(requests.slice(before).filter(x=>x.line==='GET /api/catalogue 200').length,1);
    for(const width of [360,768,1280]){await page.setViewportSize({width,height:850});await images(page);matrix.push({mode:'slow',...await semantics(page,'slow',width,true)});}
    await page.screenshot({path:resolve(out,'p06-slow-ready.png'),fullPage:true});await ctx.close();
  });
  await check('Error: tất cả sections có Retry; restart normal Retry không reload, double click coalesced',async()=>{
    await restart('error');const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await page.locator('#extras [role=alert]').waitFor();
    for(const id of ['services','extras','sample-photos','reviews','process'])assert.equal(await page.locator('#'+id).getByRole('button',{name:'Thử lại',exact:true}).count(),1,id);
    for(const width of [360,768,1280]){await page.setViewportSize({width,height:850});matrix.push({mode:'error',...await semantics(page,'error',width,true)});}
    await writeFile(resolve(out,'p06-error.rendered.html'),await page.content());
    await restart('normal');const before=requests.length;let navigations=0;page.on('framenavigated',()=>{navigations++;});
    await page.locator('#extras button').evaluate(button=>{button.click();button.click();});await ready(page);
    assert.equal(navigations,0);assert.equal(requests.slice(before).filter(x=>x.line==='GET /api/catalogue 200').length,1);await ctx.close();
  });
  await check('Empty mode: object studio còn, toàn bộ lists rỗng không fallback; mọi width',async()=>{
    await restart('empty');const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await page.getByText('Chưa có dịch vụ. Vui lòng quay lại sau.',{exact:true}).waitFor();
    for(const text of ['Chưa có dịch vụ thêm.','Chưa có ảnh mẫu.','Chưa có đánh giá.','Chưa có thông tin quy trình.','Chưa có ảnh giới thiệu studio.'])assert.equal(await page.getByText(text,{exact:true}).count(),1,text);
    assert.equal(await page.locator('img').count(),0);assert.equal(await page.getByText('Tốt nghiệp Premium',{exact:true}).count(),0);
    for(const width of [360,768,1280]){await page.setViewportSize({width,height:850});matrix.push({mode:'empty',...await semantics(page,'empty',width,true)});}
    await writeFile(resolve(out,'p06-empty.rendered.html'),await page.content());await ctx.close();
  });
  await check('Nested-empty response fixture: packages/features/included extras/photos và các top lists',async()=>{
    await restart('normal');const ctx=await context(),page=await ctx.newPage();
    await page.route('**/api/catalogue',async route=>{const response=await route.fetch();const data=await response.json();data.services[0].packages=[];data.photos=[];data.extras=[];data.reviews=[];data.studio.processSteps=[];for(const service of data.services)for(const p of service.packages){p.features=[];p.includedExtraIds=[];}await route.fulfill({response,json:data});});
    await page.goto(base+'/');await page.getByText('Chưa có gói chụp cho dịch vụ này.',{exact:true}).waitFor();
    assert.equal(await page.getByText('Chưa có chi tiết quyền lợi gói.',{exact:true}).count(),2);
    assert.equal(await page.getByText('Chưa có dịch vụ đi kèm được cung cấp.',{exact:true}).count(),2);
    assert.equal(await page.getByText('Chưa có ảnh tham khảo cho gói này.',{exact:true}).count(),2);
    await writeFile(resolve(out,'p06-nested-empty.rendered.html'),await page.content());await ctx.close();
  });
  await check('Image error + Retry fixture và malformed API fixture không crash/hotlink',async()=>{
    const ctx=await context(),page=await ctx.newPage();let fail=true;
    await page.route('**/shared/catalogue/pexels-12794087.webp',route=>fail?route.abort('failed'):route.continue());
    await page.goto(base+'/');await ready(page);await page.locator('.catalogue-opening-photo [role=alert]').waitFor();
    fail=false;await page.locator('.catalogue-opening-photo').getByRole('button').click();await page.waitForFunction(()=>document.querySelector('.catalogue-opening-photo img')?.naturalWidth>0);
    await page.unroute('**/shared/catalogue/pexels-12794087.webp');
    await page.route('**/api/catalogue',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({studio:{},services:null})}));
    await page.reload();await page.locator('#extras [role=alert]').waitFor();assert.equal(await page.getByRole('heading',{level:1}).count(),1);await ctx.close();
  });
  assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);
}catch(error){console.error(error.stack);process.exitCode=1;}
finally{
  await browser?.close();for(const child of servers.reverse())await stop(child);
  await writeFile(resolve(out,'p06-browser-results.json'),JSON.stringify({recordedAtUtc:new Date().toISOString(),baseCommit:'590a36dda159b1d044461b479c3dafdae84c6f8e',node:process.version,executablePath,cases,matrix,pageErrors,external,requests,fixtures:['nested arrays emptied via route.fulfill','image network abort + retry','malformed response via route.fulfill'],notRun:['G3 Customer chat/request','M02/M03 integration','Native browser zoom200/screenreader/otherbrowsers']},null,2)+'\n');
  await writeFile(resolve(out,'p06-http.log'),requests.map(x=>x.line).join('\n')+'\n');
}
