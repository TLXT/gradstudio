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
  if(screenshot)await page.screenshot({path:resolve(out,`p05-${label}-${width}.png`),fullPage:true});
  return details;
}
const matrix=[];
try {
  for(const port of [3001,4173,5173])await portFree(port);
  await mkdir(out,{recursive:true});await restart('normal');
  await start(['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],resolve(root,'client'),{},/Local:/);
  await start(['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5173','--strictPort'],resolve(root,'client'),{},/Local:/);
  browser=await chromium.launch({executablePath,headless:true});
  await check('Dev và preview đều proxy /api thật; public catalogue không cần login',async()=>{
    for(const origin of [base,'http://127.0.0.1:5173']){
      const ctx=await context(),page=await ctx.newPage();await page.goto(origin+'/');await page.getByRole('heading',{name:'Danh mục dịch vụ',exact:true}).waitFor();
      assert.equal(await page.getByRole('heading',{name:'Tốt nghiệp Premium',exact:true}).count(),1);assert.equal(await page.locator('img').first().getAttribute('src'),'/shared/catalogue/pexels-12794087.webp');
      await ctx.close();
    }
  });
  await check('5 accounts / 4 roles: login UI, direct route, F5, logout và Back',async()=>{
    for(const user of users){
      const ctx=await context(),page=await ctx.newPage();await login(page,user);
      assert.equal(await page.evaluate(key=>localStorage.getItem(key),tokenKey),'token-'+user.id);
      await page.reload();await page.getByRole('heading',{level:1}).filter({hasText:'Trang'}).waitFor();
      assert.ok((await page.locator('main').innerText()).includes(user.email));
      for(const width of [360,768,1280]){await page.setViewportSize({width,height:850});matrix.push({account:user.id,path:'/'+user.role,...await semantics(page,user.role,width,user.id!=='staff-tuan')});}
      await writeFile(resolve(out,`p05-${user.role}.rendered.html`),await page.content());
      await page.getByRole('link',{name:'Dịch vụ',exact:true}).click();await page.getByRole('heading',{name:'Danh mục dịch vụ',exact:true}).waitFor();
      await page.getByRole('link',{name:'Trang của tôi',exact:true}).click();await page.waitForURL(base+'/'+user.role);
      await page.getByRole('button',{name:'Đăng xuất',exact:true}).click();await page.waitForURL(base+'/sign-in');
      assert.equal(await page.evaluate(key=>localStorage.getItem(key),tokenKey),null);
      await page.goBack();await page.goto(base+'/'+user.role);await page.waitForURL(base+'/sign-in');assert.equal(await page.getByText(user.email,{exact:true}).count(),0);
      await ctx.close();
    }
  });
  await check('Signed-out protected returnTo, query/hash, wrong role Forbidden; unknown route',async()=>{
    const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/staff?view=mine#top');await page.waitForURL(base+'/sign-in');
    const mai=users.find(user=>user.id==='staff-mai');await page.getByLabel('Email',{exact:true}).fill(mai.email);await page.getByLabel('Mật khẩu',{exact:true}).fill(mai.password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
    await page.waitForURL(base+'/staff?view=mine#top');await page.goto(base+'/admin');await page.getByRole('heading',{name:'Không đủ quyền',exact:true}).waitFor();assert.equal(new URL(page.url()).pathname,'/forbidden');
    await page.goto(base+'/not-a-route');await page.getByRole('heading',{name:'Không tìm thấy trang',exact:true}).waitFor();
    await ctx.close();
    const other=await context(),p=await other.newPage();await p.goto(base+'/admin');await p.waitForURL(base+'/sign-in');
    const linh=users[0];await p.getByLabel('Email',{exact:true}).fill(linh.email);await p.getByLabel('Mật khẩu',{exact:true}).fill(linh.password);await p.getByRole('button',{name:'Đăng nhập',exact:true}).click();await p.waitForURL(base+'/forbidden');await other.close();
  });
  await check('Login validation, wrong credentials giữ draft; keyboard/labels/focus và 3 widths',async()=>{
    const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/sign-in');
    await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.getByText('Vui lòng nhập email.',{exact:true}).waitFor();
    assert.equal(await page.locator(':focus').getAttribute('id'),'login-email');
    await page.getByLabel('Email',{exact:true}).fill(users[0].email);await page.getByLabel('Mật khẩu',{exact:true}).fill('wrong-demo');await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
    await page.getByText('Email hoặc mật khẩu không đúng.',{exact:true}).waitFor();assert.equal(await page.getByLabel('Mật khẩu',{exact:true}).inputValue(),'wrong-demo');
    for(const width of [360,768,1280]){await page.setViewportSize({width,height:850});matrix.push({path:'/sign-in',...await semantics(page,'login',width,true)});}
    await page.getByLabel('Email',{exact:true}).focus();await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('id'),'login-password');
    await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('type'),'submit');
    await writeFile(resolve(out,'p05-sign-in.rendered.html'),await page.content());await ctx.close();
  });
  await check('400 field errors thật từ API client tới field (browser fault fixture, không sửa mock)',async()=>{
    const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/sign-in');
    await page.route('**/api/auth/login',route=>route.fulfill({status:400,contentType:'application/json',body:JSON.stringify({error:{code:'VALIDATION_ERROR',message:'Dữ liệu không hợp lệ.',fieldErrors:{email:'Email fixture chưa hợp lệ.'}}})}));
    await page.getByLabel('Email',{exact:true}).fill(users[0].email);await page.getByLabel('Mật khẩu',{exact:true}).fill(users[0].password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
    await page.getByText('Email fixture chưa hợp lệ.',{exact:true}).waitFor();assert.equal(await page.getByLabel('Email',{exact:true}).getAttribute('aria-describedby'),'login-email-error');assert.equal(await page.getByLabel('Mật khẩu',{exact:true}).inputValue(),users[0].password);await ctx.close();
  });
  await check('Catalogue, Forbidden, NotFound semantic/rendered HTML và 360/768/1280',async()=>{
    const ctx=await context(),page=await ctx.newPage();
    for(const [path,label,heading] of [['/','catalogue','Danh mục dịch vụ'],['/forbidden','forbidden','Không đủ quyền'],['/missing','not-found','Không tìm thấy trang']]){
      await page.goto(base+path);await page.getByRole('heading',{name:heading,exact:true}).waitFor();
      for(const width of [360,768,1280]){await page.setViewportSize({width,height:850});matrix.push({path,...await semantics(page,label,width,true)});}
      await writeFile(resolve(out,`p05-${label}.rendered.html`),await page.content());
    }
    await ctx.close();
  });
  await check('Slow 2s: loading hiện, không request spam và không submit đôi',async()=>{
    await restart('slow');const ctx=await context(),page=await ctx.newPage();const before=requests.length;
    await page.goto(base+'/');await page.getByText('Đang mở danh mục dịch vụ…',{exact:true}).waitFor();await page.getByRole('heading',{name:'Danh mục dịch vụ',exact:true}).waitFor();
    assert.equal(requests.slice(before).filter(x=>x.line==='GET /api/catalogue 200').length,1);
    await page.goto(base+'/sign-in');await page.getByLabel('Email',{exact:true}).fill(users[0].email);await page.getByLabel('Mật khẩu',{exact:true}).fill(users[0].password);
    const start=requests.length;await page.locator('form').evaluate(form=>{form.requestSubmit();form.requestSubmit();});
    await page.getByRole('button',{name:'Đang đăng nhập…',exact:true}).waitFor();assert.equal(await page.locator('button[type=submit]').isDisabled(),true);await page.waitForURL(base+'/customer');
    assert.equal(requests.slice(start).filter(x=>x.line==='POST /api/auth/login 200').length,1);
    await page.reload();await page.getByText('Đang kiểm tra phiên đăng nhập…',{exact:true}).waitFor();await page.getByRole('heading',{name:'Trang khách hàng',exact:true}).waitFor();
    await writeFile(resolve(out,'p05-customer.rendered.html'),await page.content());await ctx.close();
  });
  await check('Error: /me 500 giữ token, Retry sau restart normal không reload',async()=>{
    await restart('normal');const ctx=await context(),page=await ctx.newPage();await login(page,users[0]);const token=await page.evaluate(key=>localStorage.getItem(key),tokenKey);
    await restart('error');await page.reload();await page.getByRole('heading',{name:'Chưa thể kiểm tra phiên',exact:true}).waitFor();assert.equal(new URL(page.url()).pathname,'/customer');assert.equal(await page.evaluate(key=>localStorage.getItem(key),tokenKey),token);
    await restart('normal');await page.getByRole('button',{name:'Thử lại',exact:true}).click();await page.getByRole('heading',{name:'Trang khách hàng',exact:true}).waitFor();
    await page.goto(base+'/');await page.getByRole('heading',{name:'Danh mục dịch vụ',exact:true}).waitFor();await restart('error');await page.reload();await page.getByText('Server giả đang ở chế độ lỗi.',{exact:true}).waitFor();
    await restart('normal');await page.getByRole('button',{name:'Thử lại',exact:true}).click();await page.getByRole('heading',{name:'Danh mục dịch vụ',exact:true}).waitFor();await ctx.close();
  });
  await check('Network restore giữ phiên; token sai 401 xóa phiên và yêu cầu login',async()=>{
    const ctx=await context(),page=await ctx.newPage();await login(page,users[0]);const token=await page.evaluate(key=>localStorage.getItem(key),tokenKey);
    await page.route('**/api/auth/me',route=>route.abort('failed'));await page.reload();await page.getByRole('heading',{name:'Chưa thể kiểm tra phiên',exact:true}).waitFor();assert.equal(await page.evaluate(key=>localStorage.getItem(key),tokenKey),token);
    await page.unroute('**/api/auth/me');await page.getByRole('button',{name:'Thử lại',exact:true}).click();await page.getByRole('heading',{name:'Trang khách hàng',exact:true}).waitFor();
    await page.evaluate(key=>localStorage.setItem(key,'not-valid'),tokenKey);await page.reload();await page.waitForURL(base+'/sign-in');assert.equal(await page.evaluate(key=>localStorage.getItem(key),tokenKey),null);await ctx.close();
  });
  await check('Empty: service list rỗng, object/auth vẫn hoạt động, không fallback business data',async()=>{
    await restart('empty');const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await page.getByText('Chưa có dịch vụ. Vui lòng quay lại sau.',{exact:true}).waitFor();assert.equal(await page.locator('article').count(),0);assert.equal(await page.locator('img').count(),0);
    await login(page,users[0]);await page.reload();await page.getByRole('heading',{name:'Trang khách hàng',exact:true}).waitFor();await ctx.close();
  });
  assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);
} catch(error) { console.error(error.stack);process.exitCode=1; }
finally {
  await browser?.close();for(const child of servers.reverse())await stop(child);
  await writeFile(resolve(out,'p05-browser-results.json'),JSON.stringify({recordedAtUtc:new Date().toISOString(),baseCommit:'4f35d1eea1c21f5c4f076b72c895dca4e4175df7',node:process.version,executablePath,cases,matrix,pageErrors,external,requests,notRun:['M02/M03 integration','Full G1 extras/photos/reviews','G3-G11']},null,2)+'\n');
  await writeFile(resolve(out,'p05-http.log'),requests.map(x=>x.line).join('\n')+'\n');
}
