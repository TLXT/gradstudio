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
let base = 'http://127.0.0.1:4173';
let mockBase;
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
  mock=await start(['mock/server.mjs'],root,{PORT:'0',MOCK_MODE:mode},/GradStudio mock listening/,
    text=>{const port=text.match(/PORT=(\d+)/);if(port)mockBase='http://127.0.0.1:'+port[1];for(const line of text.split(/\r?\n/))if(/^[A-Z]+ \//.test(line))requests.push({mode,line});});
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
    badInputs:[...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(input=>!input.labels?.length).map(input=>input.id),
    smallTargets:[...document.querySelectorAll('a,button,input,select,textarea')].filter(element=>{
      const target=element.type==='checkbox'&&element.labels?.length?element.labels[0]:element;const r=target.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<43.5;
    }).map(element=>({tag:element.tagName,text:element.textContent,height:element.getBoundingClientRect().height})),
    brokenImages:[...document.images].filter(img=>!img.complete||!img.naturalWidth).map(img=>img.src),
    focus:document.activeElement?.tagName,
  }));
  assert.equal(details.overflow,false,JSON.stringify(details));assert.equal(details.h1,1);assert.equal(details.main,1);assert.equal(details.lang,'vi');
  assert.ok(details.brandHeight<=52,'Logo phải giữ trên một dòng, không bị ép vỡ chữ.');
  assert.deepEqual(details.badInputs,[]);assert.deepEqual(details.brokenImages,[]);if(width===360)assert.deepEqual(details.smallTargets,[]);
  if(screenshot)await page.screenshot({path:resolve(out,`p08-${label}-${width}.png`),fullPage:true});
  return details;
}


// Prefix utilities are copied unchanged from P07 by the P08 preparation step.
// This runner supplies browser response fixtures; it does not implement an M02 server.
const oldFixture=JSON.parse(await readFile(resolve(out,'p07-ui-fixtures.json'),'utf8'));
const clone=x=>JSON.parse(JSON.stringify(x));
const schedule={makeup:{staffId:'staff-mai',startsAt:'2026-10-24T13:00:00+07:00',endsAt:'2026-10-24T14:00:00+07:00'},shoot:{staffId:'staff-tuan',roomId:'room-b',startsAt:'2026-10-24T14:00:00+07:00',endsAt:'2026-10-24T16:00:00+07:00'}};
const pending=clone(oldFixture.conversation);
pending.status='advising';pending.activeProposal={id:'fixture-proposal-02',status:'pending',schedule,createdAt:'2026-10-23T15:00:00+07:00',decidedAt:null};
for(const id of ['fixture-proposal-01','fixture-proposal-02'])pending.messages.push({id:'fixture-msg-'+id,type:'proposal',sender:{id:'admin-thao',role:'admin',name:'Thảo'},proposalId:id,schedule,createdAt:'2026-10-23T15:00:00+07:00'});
const accepted=clone(pending),declined=clone(pending),replacement=clone(pending);
accepted.status='confirmed';accepted.activeProposal.status='accepted';accepted.activeProposal.decidedAt='2026-10-23T15:02:00+07:00';
declined.status='advising';declined.activeProposal.status='declined';declined.activeProposal.decidedAt='2026-10-23T15:02:00+07:00';
replacement.activeProposal.id='fixture-proposal-03';
const fixtureRequests=[],matrix=[],observed=[];
const panel=page=>page.locator('section[aria-labelledby="proposal-section-title"]');
const detailPath='/customer/chat/conv-linh-01';
function modeEmpty(x){if(Array.isArray(x))return [];if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,modeEmpty(v)]));return x;}
async function uiFixtures(page,options={}){
  let posted=false;
  await page.route('**/api/conversations**',async route=>{
    const req=route.request(),path=new URL(req.url()).pathname,method=req.method();
    fixtureRequests.push({path,method,body:req.postDataJSON(),hasBearer:!!req.headers().authorization,scope:'UI_FIXTURE'});
    if(options.mode==='slow')await sleep(2000);
    if(method==='POST'){
      posted=true;if(options.delayPost)await sleep(options.delayPost);
      if(options.network)return route.abort('failed');
      if(options.postStatus)return route.fulfill({status:options.postStatus,json:{error:{code:'FIXTURE_ERROR',message:'Lỗi quyết định fixture '+options.postStatus,fieldErrors:options.postStatus===400?{decision:'Lỗi lựa chọn fixture.'}:{}}}});
      const body=clone((req.postDataJSON().decision==='accept'?accepted:declined).activeProposal);
      if(options.badResponse)body.id='wrong-proposal-id';
      return route.fulfill({status:200,json:body});
    }
    if(options.mode==='error'||(posted&&options.refetchError))return route.fulfill({status:500,json:{error:{code:'FIXTURE_ERROR',message:'Lỗi đọc hội thoại fixture.',fieldErrors:{}}}});
    if(posted&&options.delayGet)await sleep(options.delayGet);
    let value=clone(options.snapshot||pending);
    if(posted){
      if(options.postStatus===409)value=clone(replacement);
      else if(options.postStatus===404)value.activeProposal=null;
      else value=clone(options.decision==='decline'?declined:accepted);
    }
    if(options.mode==='empty')value=modeEmpty(value);
    return route.fulfill({status:200,json:path==='/api/conversations'?[value]:value});
  });
  if(options.mode&&options.mode!=='normal')await page.route('**/api/catalogue',async route=>{
    if(options.mode==='slow')await sleep(2000);
    if(options.mode==='error')return route.fulfill({status:500,json:{error:{code:'FIXTURE_ERROR',message:'Lỗi danh mục fixture.',fieldErrors:{}}}});
    const response=await route.fetch();return route.fulfill({response,json:options.mode==='empty'?modeEmpty(await response.json()):await response.json()});
  });
}
async function openFixture(options={}){
  const ctx=await context(),page=await ctx.newPage();
  page.on('request',req=>{const path=new URL(req.url()).pathname;if(path.startsWith('/api/'))observed.push({method:req.method(),path});});
  await uiFixtures(page,options);await login(page,users[0]);await page.goto(base+detailPath);return {ctx,page};
}
async function ready(page){await panel(page).getByRole('button',{name:'Đồng ý',exact:true}).waitFor();await page.waitForFunction(()=>!document.querySelector('.customer-chat .state--loading'));}
async function save(page,name){await writeFile(resolve(out,`p08-${name}.rendered.html`),await page.content());}
try{
  await writeFile(resolve(out,'p08-ui-fixtures.json'),JSON.stringify({scope:'UI_FIXTURE ONLY, not seed/shared state/Admin integration',contract:'03-chat.md @ ad1405a4a3bd8a994aa6198415a6468e9e88a2da',pending,accepted,declined,replacement},null,2)+'\n');
  await restart('normal');
  await start(['checks/pa3/vinh/p08-preview.mjs'],root,{P08_MOCK_BASE:mockBase},/P08 preview listening/,text=>{const port=text.match(/PORT=(\d+)/);if(port)base='http://127.0.0.1:'+port[1];});
  browser=await chromium.launch({executablePath,headless:true});
  await check('LIVE checkout: direct detail and decision both404; M02 is missing, not full G6',async()=>{
    const ctx=await context(),page=await ctx.newPage();await login(page,users[0]);await page.goto(base+detailPath);
    await page.getByText('Không tìm thấy dữ liệu.',{exact:true}).first().waitFor();
    const status=await page.evaluate(async()=>{const res=await fetch('/api/conversations/conv-linh-01/proposals/proposal-linh-02/decision',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+localStorage.getItem('gradstudio.pa3.token')},body:JSON.stringify({decision:'accept'})});return res.status;});
    assert.equal(status,404);await save(page,'live-missing-handler');await ctx.close();
  });
  for(const decision of ['accept','decline'])await check(`UI_FIXTURE fresh ${decision}: exact POST, double-click lock through refetch, API statuses only`,async()=>{
    const {ctx,page}=await openFixture({decision,delayPost:350,delayGet:600});await ready(page);
    const p=panel(page);assert.match(await p.innerText(),/24\/10\/2026/);assert.match(await p.innerText(),/13:00–14:00/);assert.match(await p.innerText(),/14:00–16:00/);assert.match(await p.innerText(),/staff-mai/);assert.match(await p.innerText(),/staff-tuan/);assert.match(await p.innerText(),/room-b/);assert.match(await p.innerText(),/Tốt nghiệp Premium/);assert.match(await p.innerText(),/1\.800\.000/);
    assert.equal(await page.locator('.customer-chat-messages button').count(),0);
    const before=fixtureRequests.length,name=decision==='accept'?'Đồng ý':'Từ chối';
    await p.getByRole('button',{name,exact:true}).evaluate(button=>{button.click();button.click();button.parentElement.querySelectorAll('button').forEach(x=>x.click());});
    assert.equal(await p.getByRole('button',{name:'Đồng ý',exact:true}).isDisabled(),true);
    await sleep(200);assert.equal(await p.getByText(decision==='accept'?'Đã đồng ý':'Đã từ chối',{exact:true}).count(),0);
    await p.getByText(decision==='accept'?'Đã đồng ý':'Đã từ chối',{exact:true}).waitFor();
    const posts=fixtureRequests.slice(before).filter(x=>x.method==='POST');assert.equal(posts.length,1);assert.equal(posts[0].path,'/api/conversations/conv-linh-01/proposals/fixture-proposal-02/decision');assert.deepEqual(posts[0].body,{decision});
    assert.equal(await p.getByRole('button',{name:'Đồng ý',exact:true}).count(),0);assert.match(await p.innerText(),/chưa giữ lịch/);
    assert.match(await page.locator('section[aria-labelledby="conversation-title"]').innerText(),decision==='accept'?/Đã chốt lịch/:/Đang tư vấn/);
    const after=fixtureRequests.length;await sleep(500);assert.equal(fixtureRequests.length,after,'No polling or automatic POST retry');
    await page.waitForFunction(()=>document.activeElement?.getAttribute('tabindex')==='-1'&&document.activeElement.closest('.customer-chat-proposal'));
    await save(page,decision);await ctx.close();
  });
  await check('UI_FIXTURE no active proposal / answered / messages=[]: only valid current proposal actionable',async()=>{
    for(const type of ['none','accepted','declined','empty-messages']){
      const snapshot=clone(type==='accepted'?accepted:type==='declined'?declined:pending);if(type==='none')snapshot.activeProposal=null;if(type==='empty-messages')snapshot.messages=[];
      const {ctx,page}=await openFixture({snapshot});await page.getByLabel('Nội dung tin nhắn',{exact:true}).waitFor();
      if(type==='empty-messages')await ready(page);else assert.equal(await panel(page).getByRole('button',{name:'Đồng ý',exact:true}).count(),0);
      if(type==='none')await panel(page).getByText('Studio chưa gửi đề xuất lịch.',{exact:true}).waitFor();await ctx.close();
    }
  });
  await check('UI_FIXTURE 400/403/500/network/malformed: errors visible, no optimistic confirmation/no automatic retry',async()=>{
    for(const kind of [400,403,500,'network','malformed']){
      const {ctx,page}=await openFixture({postStatus:typeof kind==='number'?kind:undefined,network:kind==='network',badResponse:kind==='malformed'});await ready(page);const before=fixtureRequests.length;
      await panel(page).getByRole('button',{name:'Đồng ý',exact:true}).click();await panel(page).getByRole('alert').waitFor();
      await page.waitForFunction(()=>!document.querySelector('.customer-chat-proposal fieldset')?.disabled);
      assert.equal(await panel(page).getByText('Đang chờ phản hồi',{exact:true}).count(),1);assert.equal(await panel(page).getByText(/đã được ghi nhận/).count(),0);
      if(kind===400){assert.equal(await panel(page).locator('fieldset').getAttribute('aria-describedby'),'proposal-decision-error');await panel(page).getByText('Lỗi lựa chọn fixture.',{exact:true}).waitFor();await save(page,'400');}
      assert.ok(await page.evaluate(key=>localStorage.getItem(key),tokenKey));await sleep(150);assert.equal(fixtureRequests.slice(before).filter(x=>x.method==='POST').length,1);await ctx.close();
    }
  });
  await check('UI_FIXTURE 409/404 refresh API state; never pretend conflicting decision succeeded',async()=>{
    for(const status of [409,404]){
      const {ctx,page}=await openFixture({postStatus:status});await ready(page);await panel(page).getByRole('button',{name:'Đồng ý',exact:true}).click();
      if(status===409)await panel(page).getByRole('heading',{name:'Đề xuất fixture-proposal-03',exact:true}).waitFor();else await panel(page).getByText('Studio chưa gửi đề xuất lịch.',{exact:true}).waitFor();
      await panel(page).getByRole('alert').waitFor();assert.equal(await panel(page).getByText(/đã được ghi nhận/).count(),0);await save(page,String(status));await ctx.close();
    }
  });
  await check('UI_FIXTURE 401 clears session; route/logout during pending abort safely',async()=>{
    const one=await openFixture({postStatus:401});await ready(one.page);await panel(one.page).getByRole('button',{name:'Đồng ý',exact:true}).click();await one.page.waitForURL(base+'/sign-in');assert.equal(await one.page.evaluate(key=>localStorage.getItem(key),tokenKey),null);await one.ctx.close();
    for(const action of ['navigate','logout']){
      const {ctx,page}=await openFixture({delayPost:650});await ready(page);await panel(page).getByRole('button',{name:'Đồng ý',exact:true}).click();
      if(action==='navigate')await page.getByRole('link',{name:'← Danh sách và yêu cầu mới',exact:true}).click();else await page.getByRole('button',{name:'Đăng xuất',exact:true}).click();
      await sleep(800);assert.equal(await page.locator('#proposal-section-title').count(),0);await ctx.close();
    }
  });
  await check('UI_FIXTURE refetch500 after successful POST hides stale actions, Retry reads API status',async()=>{
    const options={refetchError:true};const {ctx,page}=await openFixture(options);await ready(page);await panel(page).getByRole('button',{name:'Đồng ý',exact:true}).click();await panel(page).getByText('Lỗi đọc hội thoại fixture.',{exact:true}).waitFor();assert.equal(await panel(page).getByRole('button',{name:'Đồng ý',exact:true}).count(),0);
    options.refetchError=false;await panel(page).getByRole('button',{name:'Thử lại',exact:true}).click();await panel(page).getByText('Đã đồng ý',{exact:true}).waitFor();await ctx.close();
  });
  await check('UI_FIXTURE normal/slow/error/empty at360/768/1280, nested metadata, keyboard/direct/F5/Back',async()=>{
    for(const mode of ['normal','slow','error','empty']){
      const options={mode};const {ctx,page}=await openFixture(options);
      if(mode==='slow')await panel(page).locator('.state--loading').waitFor();
      if(mode==='error')await panel(page).getByText('Lỗi đọc hội thoại fixture.',{exact:true}).waitFor();else await ready(page);
      await page.waitForFunction(()=>!document.querySelector('.customer-chat .state--loading'));
      if(mode==='empty'){await panel(page).getByText('Chưa có thông tin gói và giá.',{exact:true}).waitFor();assert.match(await panel(page).innerText(),/fixture-proposal-02/);}
      for(const width of [360,768,1280]){await page.setViewportSize({width,height:850});matrix.push({scope:'UI_FIXTURE',mode,...await semantics(page,mode,width,true)});}
      await save(page,mode);
      if(mode==='normal'){
        await panel(page).getByRole('button',{name:'Đồng ý',exact:true}).focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Từ chối');
        await page.reload();await ready(page);await page.getByRole('link',{name:'← Danh sách và yêu cầu mới',exact:true}).click();await page.waitForURL(base+'/customer/chat');await page.goBack();await ready(page);
      }
      if(mode==='error'){options.mode='normal';await panel(page).getByRole('button',{name:'Thử lại',exact:true}).click();await panel(page).getByRole('button',{name:'Đồng ý',exact:true}).waitFor();}
      await ctx.close();
    }
  });
  assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);assert.ok(fixtureRequests.every(x=>x.hasBearer));assert.ok(!observed.some(x=>/^\/api\/(schedule|bookings|payments)/.test(x.path)));
}catch(error){console.error(error.stack);process.exitCode=1;}
finally{
  await browser?.close();for(const child of servers.reverse())await stop(child);
  await writeFile(resolve(out,'p08-browser-results.json'),JSON.stringify({recordedAtUtc:new Date().toISOString(),scope:'UI_FIXTURE ONLY for proposal functionality; real M01 login/catalogue, missing M02404 observed',cases,matrix,pageErrors,external,requests,fixtureRequests,observed,notRun:['Real HTTP accept/decline and ownership','Admin reads shared customer decision','Deposit/resource/booking integration','Customer resource names not supplied by contract','Native zoom200/screen reader/other browsers']},null,2)+'\n');
  await writeFile(resolve(out,'p08-http-live.log'),requests.map(x=>x.line).join('\n')+'\n');
}
