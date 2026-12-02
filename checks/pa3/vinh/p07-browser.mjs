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
  if(screenshot)await page.screenshot({path:resolve(out,`p07-${label}-${width}.png`),fullPage:true});
  return details;
}


const fixture=JSON.parse(await readFile(resolve(out,'p07-ui-fixtures.json'),'utf8'));
const fixtureRequests=[],matrix=[];
const openingText=page=>page.locator('section[aria-labelledby="opening-text-title"]');
const openingRequest=page=>page.locator('section[aria-labelledby="opening-booking_request-title"]');
const clone=x=>JSON.parse(JSON.stringify(x));
function modeEmpty(x){if(Array.isArray(x))return [];if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,modeEmpty(v)]));return x;}
async function uiFixtures(page,options={}){
  let sent=false;
  await page.route('**/api/conversations**',async route=>{
    const req=route.request(),path=new URL(req.url()).pathname,method=req.method();
    fixtureRequests.push({path,method,body:req.postDataJSON(),hasBearer:!!req.headers().authorization,scope:'UI_FIXTURE'});
    if(options.mode==='slow')await sleep(2000);if(method==='POST'&&options.delayPost)await sleep(options.delayPost);
    if(options.mode==='error'||(method==='POST'&&options.postStatus))return route.fulfill({status:options.postStatus||500,contentType:'application/json',json:{error:{code:'FIXTURE_ERROR',message:'Lỗi API fixture.',fieldErrors:options.fields||{}}}});
    let body;
    if(method==='GET'&&path==='/api/conversations')body=options.mode==='empty'?[]:[fixture.conversation];
    else if(method==='GET')body=path.endsWith('fixture-conv-text')?fixture.createdText:path.endsWith('fixture-conv-request')?fixture.createdRequest:sent?fixture.afterReply:fixture.conversation;
    else if(path.endsWith('/messages')){sent=true;body=fixture.reply;}
    else body=req.postDataJSON().message.type==='booking_request'?fixture.createdRequest:fixture.createdText;
    body=clone(body);if(options.mode==='empty'&&!Array.isArray(body))body.messages=[];
    return route.fulfill({status:method==='POST'?201:200,json:body});
  });
  if(options.mode&&options.mode!=='normal')await page.route('**/api/catalogue',async route=>{
    const response=await route.fetch();if(options.mode==='slow')await sleep(2000);
    if(options.mode==='error')return route.fulfill({status:500,json:{error:{code:'FIXTURE_ERROR',message:'Lỗi danh mục fixture.',fieldErrors:{}}}});
    return route.fulfill({response,json:options.mode==='empty'?modeEmpty(await response.json()):await response.json()});
  });
}
async function openChat(page){await page.getByRole('link',{name:'Chat và yêu cầu đặt chụp',exact:true}).click();await page.getByRole('heading',{name:'Chat và yêu cầu đặt chụp',exact:true}).waitFor();}
async function catalogueReady(page){await openingText(page).getByLabel('Gói chụp (không bắt buộc)',{exact:true}).locator('option[value="graduation-premium"]').waitFor({state:'attached'});}
try{
  await restart('normal');
  await start(['checks/pa3/vinh/p07-preview.mjs'],root,{P07_MOCK_BASE:mockBase},/P07 preview listening/,text=>{const port=text.match(/PORT=(\d+)/);if(port)base='http://127.0.0.1:'+port[1];});
  browser=await chromium.launch({executablePath,headless:true});
  await check('Regression: package intent cannot submit text before catalogue resolves (UI fixture)',async()=>{
    const ctx=await context(),page=await ctx.newPage();await uiFixtures(page);await login(page,users[0]);
    await page.route('**/api/catalogue',async route=>{await sleep(1600);await route.continue();});
    await page.goto(base+'/customer/chat?packageId=graduation-premium');await page.getByRole('heading',{name:'Chat và yêu cầu đặt chụp',exact:true}).waitFor();
    await openingText(page).getByLabel('Tin nhắn mở đầu',{exact:true}).fill('Xin tư vấn UI fixture.');
    assert.equal(await openingText(page).getByRole('button',{name:'Mở cuộc trò chuyện',exact:true}).isDisabled(),true,'Không được gửi mất packageId trong lúc danh mục đang tải.');
    await catalogueReady(page);await page.waitForFunction(()=>document.getElementById('opening-text-packageId')?.value==='graduation-premium');await ctx.close();
  });
  await check('Live checkout: chat404, drafts preserved/no optimistic message/no automatic POST retry',async()=>{
    const ctx=await context(),page=await ctx.newPage();await login(page,users[0]);await openChat(page);await catalogueReady(page);await page.getByText('Không tìm thấy dữ liệu.',{exact:true}).waitFor();
    const form=openingText(page);await form.getByLabel('Tin nhắn mở đầu',{exact:true}).fill('Draft live chưa gửi được.');const before=requests.length;
    await form.getByRole('button',{name:'Mở cuộc trò chuyện',exact:true}).click();await form.getByRole('alert').waitFor();
    assert.equal(await form.getByLabel('Tin nhắn mở đầu',{exact:true}).inputValue(),'Draft live chưa gửi được.');await sleep(400);
    assert.equal(requests.slice(before).filter(x=>x.line==='POST /api/conversations 404').length,1);assert.equal(new URL(page.url()).pathname,'/customer/chat');
    await writeFile(resolve(out,'p07-live-missing-handler.rendered.html'),await page.content());await ctx.close();
  });
  await check('Package CTA through sign-in; unknown package query never prefills (UI fixtures)',async()=>{
    const ctx=await context(),page=await ctx.newPage();await uiFixtures(page);await page.goto(base+'/');await page.getByRole('heading',{name:'Tốt nghiệp Premium',exact:true}).waitFor();
    await page.getByRole('link',{name:/^Tư vấn gói này\s*:\s*Tốt nghiệp Premium$/}).click();await page.waitForURL(base+'/sign-in');
    await page.getByLabel('Email',{exact:true}).fill(users[0].email);await page.getByLabel('Mật khẩu',{exact:true}).fill(users[0].password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL(base+'/customer/chat?packageId=graduation-premium');await catalogueReady(page);
    await page.waitForFunction(()=>document.getElementById('opening-text-packageId').value==='graduation-premium'&&document.getElementById('opening-booking_request-packageId').value==='graduation-premium');
    await page.goto(base+'/customer/chat?packageId=not-in-catalogue');await catalogueReady(page);assert.equal(await openingText(page).getByLabel('Gói chụp (không bắt buộc)',{exact:true}).inputValue(),'');await ctx.close();
  });
  await check('Both forms create only after201; double submit one POST, response/refetch displayed (UI fixtures)',async()=>{
    const ctx=await context(),page=await ctx.newPage();await uiFixtures(page,{delayPost:350});await login(page,users[0]);await openChat(page);await catalogueReady(page);
    const form=openingText(page);await form.getByLabel('Tin nhắn mở đầu',{exact:true}).fill('Xin tư vấn UI fixture.');const before=fixtureRequests.length;
    await form.locator('form').evaluate(form=>{form.requestSubmit();form.requestSubmit();});await page.waitForURL(base+'/customer/chat/fixture-conv-text');await page.getByText('Xin tư vấn UI fixture.',{exact:true}).waitFor();
    assert.equal(fixtureRequests.slice(before).filter(x=>x.method==='POST').length,1);assert.deepEqual(fixtureRequests.slice(before).find(x=>x.method==='POST').body,{packageId:null,message:{type:'text',text:'Xin tư vấn UI fixture.'}});
    await page.getByRole('link',{name:'Mở yêu cầu đặt chụp mới',exact:true}).click();await catalogueReady(page);const booking=openingRequest(page);
    await booking.getByLabel('Gói chụp (không bắt buộc)',{exact:true}).selectOption('graduation-premium');await booking.getByLabel('Loại chụp',{exact:true}).selectOption('graduation-individual');await booking.getByLabel('Ngày mong muốn',{exact:true}).fill('2026-10-24');await booking.getByLabel('Giờ mong muốn (giờ Việt Nam)',{exact:true}).fill('09:00');await booking.getByLabel('Makeup',{exact:true}).check();
    await booking.getByRole('button',{name:'Gửi yêu cầu đặt chụp',exact:true}).click();await page.waitForURL(base+'/customer/chat/fixture-conv-request');await page.getByText('Yêu cầu đặt chụp',{exact:true}).waitFor();
    await writeFile(resolve(out,'p07-request.rendered.html'),await page.content());await ctx.close();
  });
  await check('400/500 preserve opening drafts and field error association (UI fixtures)',async()=>{
    for(const status of [400,500]){
      const ctx=await context(),page=await ctx.newPage();await uiFixtures(page,{postStatus:status,fields:status===400?{'message.text':'Lỗi ô tin nhắn fixture.'}:{}});await login(page,users[0]);await openChat(page);await catalogueReady(page);
      const form=openingText(page);await form.getByLabel('Tin nhắn mở đầu',{exact:true}).fill('Draft giữ nguyên.');await form.getByRole('button',{name:'Mở cuộc trò chuyện',exact:true}).click();await form.getByRole('alert').waitFor();
      assert.equal(await form.getByLabel('Tin nhắn mở đầu',{exact:true}).inputValue(),'Draft giữ nguyên.');if(status===400)assert.equal(await form.getByLabel('Tin nhắn mở đầu',{exact:true}).getAttribute('aria-describedby'),'opening-text-message.text-error');await ctx.close();
    }
  });
  await check('Booking and reply400/500 field errors preserve drafts (UI fixtures)',async()=>{
    for(const status of [400,500]){
      const ctx=await context(),page=await ctx.newPage();await uiFixtures(page,{postStatus:status,fields:status===400?{text:'Lỗi text fixture.','message.request.preferredTime':'Lỗi giờ fixture.'}:{}});await login(page,users[0]);await openChat(page);await catalogueReady(page);
      const booking=openingRequest(page);await booking.getByLabel('Loại chụp',{exact:true}).selectOption('graduation-individual');await booking.getByLabel('Ngày mong muốn',{exact:true}).fill('2026-10-24');await booking.getByLabel('Giờ mong muốn (giờ Việt Nam)',{exact:true}).fill('09:00');await booking.getByRole('button',{name:'Gửi yêu cầu đặt chụp',exact:true}).click();await booking.getByRole('alert').waitFor();assert.equal(await booking.getByLabel('Giờ mong muốn (giờ Việt Nam)',{exact:true}).inputValue(),'09:00');if(status===400)assert.equal(await booking.getByLabel('Giờ mong muốn (giờ Việt Nam)',{exact:true}).getAttribute('aria-describedby'),'opening-booking_request-message.request.preferredTime-error');
      await page.goto(base+'/customer/chat/conv-linh-01');await page.getByLabel('Nội dung tin nhắn',{exact:true}).fill('Draft trả lời giữ nguyên.');await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click();await page.locator('.customer-chat-composer [role=alert]').waitFor();assert.equal(await page.getByLabel('Nội dung tin nhắn',{exact:true}).inputValue(),'Draft trả lời giữ nguyên.');if(status===400)assert.equal(await page.getByLabel('Nội dung tin nhắn',{exact:true}).getAttribute('aria-describedby'),'reply-error');await ctx.close();
    }
  });
  await check('Reply fields/draft/response refetch and no polling (UI fixtures)',async()=>{
    const ctx=await context(),page=await ctx.newPage();await uiFixtures(page,{delayPost:300});await login(page,users[0]);await page.goto(base+'/customer/chat/conv-linh-01');await page.getByLabel('Nội dung tin nhắn',{exact:true}).waitFor();
    await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click();await page.getByText('Nhập nội dung từ 1 đến 3.000 ký tự.',{exact:true}).waitFor();
    await page.getByLabel('Nội dung tin nhắn',{exact:true}).fill('Tin nhắn API fixture.');const before=fixtureRequests.length;await page.locator('.customer-chat-composer form').evaluate(form=>{form.requestSubmit();form.requestSubmit();});await page.locator('.customer-chat-messages').getByText('Tin nhắn API fixture.',{exact:true}).waitFor();
    assert.equal(await page.getByLabel('Nội dung tin nhắn',{exact:true}).inputValue(),'');assert.equal(fixtureRequests.slice(before).filter(x=>x.method==='POST').length,1);
    const after=fixtureRequests.length;await sleep(500);assert.equal(fixtureRequests.length,after);await page.getByRole('button',{name:'Làm mới hội thoại',exact:true}).click();await page.locator('.customer-chat-messages').getByText('Tin nhắn API fixture.',{exact:true}).waitFor();
    assert.equal(fixtureRequests.length,after+1);await ctx.close();
  });
  await check('UI fixture normal/slow/error/empty × both routes ×360/768/1280, direct/F5 and keyboard',async()=>{
    for(const mode of ['normal','slow','error','empty']){
      const ctx=await context(),page=await ctx.newPage();await uiFixtures(page,{mode});await login(page,users[0]);
      for(const [path,label] of [['/customer/chat','list'],['/customer/chat/conv-linh-01','detail']]){
        await page.goto(base+path);await page.getByRole('heading',{name:path.endsWith('conv-linh-01')?'Hội thoại với studio':'Chat và yêu cầu đặt chụp',exact:true}).waitFor();
        if(mode==='slow'){assert.ok(await page.getByRole('status').count()>0);assert.equal(await page.getByText('Chưa có dịch vụ thêm để chọn.',{exact:true}).count(),0);}
        if(mode==='error')await page.getByText('Lỗi API fixture.',{exact:true}).first().waitFor();
        else if(path.endsWith('conv-linh-01'))await page.getByLabel('Nội dung tin nhắn',{exact:true}).waitFor();
        else if(mode==='empty')await page.getByText('Chưa có hội thoại. Bạn có thể mở cuộc trò chuyện hoặc gửi yêu cầu mới.',{exact:true}).waitFor();
        else await catalogueReady(page);
        if(mode==='slow')await sleep(2200);
        await page.waitForFunction(()=>!document.querySelector('.customer-chat [role="status"]'));
        for(const width of [360,768,1280]){await page.setViewportSize({width,height:850});matrix.push({scope:'UI_FIXTURE',mode,path,...await semantics(page,`${mode}-${label}`,width,true)});}
        await writeFile(resolve(out,`p07-${mode}-${label}.rendered.html`),await page.content());
      }
      await ctx.close();
    }
  });
  await check('Auth direct routes and wrong role guard remains real M01',async()=>{
    const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/customer/chat/conv-linh-01');await page.waitForURL(base+'/sign-in');await page.getByLabel('Email',{exact:true}).fill(users[1].email);await page.getByLabel('Mật khẩu',{exact:true}).fill(users[1].password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL(base+'/forbidden');await ctx.close();
    const customer=await context(),p=await customer.newPage();await login(p,users[0]);await openChat(p);await p.getByText('Không tìm thấy dữ liệu.',{exact:true}).waitFor();
    await p.getByRole('link',{name:'← Về trang khách hàng',exact:true}).click();await p.waitForURL(base+'/customer');await p.goBack();await p.getByRole('heading',{name:'Chat và yêu cầu đặt chụp',exact:true}).waitFor();
    await p.goto(base+'/customer/chat/conv-linh-01');await p.getByRole('heading',{name:'Hội thoại với studio',exact:true}).waitFor();await p.getByRole('link',{name:'← Danh sách và yêu cầu mới',exact:true}).click();await p.waitForURL(base+'/customer/chat');await p.goBack();await p.getByRole('heading',{name:'Hội thoại với studio',exact:true}).waitFor();await p.reload();await p.getByRole('heading',{name:'Hội thoại với studio',exact:true}).waitFor();await customer.close();
  });
  assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);assert.ok(fixtureRequests.every(x=>x.hasBearer));
}catch(error){console.error(error.stack);process.exitCode=1;}
finally{
  await browser?.close();for(const child of servers.reverse())await stop(child);
  await writeFile(resolve(out,'p07-browser-results.json'),JSON.stringify({recordedAtUtc:new Date().toISOString(),baseCommit:'f884221677093c8ac28cdb1e60185ef680956a91',scope:'LIVE M01 auth/catalogue + observed missing chat handler; functional chat results are UI_FIXTURE ONLY',cases,matrix,pageErrors,external,requests,fixtureRequests,notRun:['Real HTTP chat create/list/detail/send','Admin reads shared conversation','Shared M02 state/handler integration','Full G3 end-to-end','Native browser zoom200/AT/otherbrowsers']},null,2)+'\n');await writeFile(resolve(out,'p07-http-live.log'),requests.map(x=>x.line).join('\n')+'\n');
}
