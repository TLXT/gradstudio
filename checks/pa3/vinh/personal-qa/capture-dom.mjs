import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {using,wait} from './browser-utils.mjs';
const out=new URL('./',import.meta.url),users=JSON.parse(await readFile(new URL('../../../../mock/data/users.json',import.meta.url),'utf8'));
const fixtures=JSON.parse(await readFile(new URL('../p08-ui-fixtures.json',import.meta.url),'utf8'));
const docs=[],observations=[];
const hash=raw=>createHash('sha256').update(raw).digest('hex');
await using(async({base,context,restart,logs,pageErrors,external})=>{
 async function save(page,name,role='public',scope='LIVE_M01',mode='normal',prior){
  await page.evaluate(()=>document.fonts.ready);await wait(80);
  const raw=await page.content(),file=name+'.rendered.html';await writeFile(new URL(file,out),raw);await page.screenshot({path:new URL(name+'.png',out).pathname.replace(/^\//,'')});
  const metrics=await page.evaluate(()=>({width:innerWidth,h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,lang:document.documentElement.lang,overflow:document.documentElement.scrollWidth>innerWidth,duplicateIds:[...document.querySelectorAll('[id]')].map(x=>x.id).filter((id,i,list)=>list.indexOf(id)!==i)}));
  assert.equal(metrics.h1,1);assert.equal(metrics.main,1);assert.equal(metrics.lang,'vi');assert.equal(metrics.overflow,false);assert.deepEqual(metrics.duplicateIds,[]);
  let comparison=null;if(prior){try{const old=await readFile(new URL('../index-pa02-frontend/'+prior+'.rendered.html',out));comparison={file:'../index-pa02-frontend/'+prior+'.rendered.html',sha256:hash(old),sameBytes:hash(old)===hash(raw)};}catch{comparison={file:prior,result:'old DOM absent'};}}
  docs.push({file,route:page.url().replace(base,''),role,scope,mode,sha256:hash(raw),metrics,comparison});console.log('CAPTURE',file,scope);
 }
 async function signIn(page,user){await page.goto(base+'/sign-in');await page.getByLabel('Email',{exact:true}).fill(user.email);await page.getByLabel('Mật khẩu',{exact:true}).fill(user.password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL(base+'/'+user.role);}
 try{
  const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await page.locator('#hero-title em').waitFor();await save(page,'services','public','LIVE_M01','normal','home-1280');
  await page.goto(base+'/#gallery-graduation');await page.locator('#gallery-graduation').waitFor();await save(page,'album-open','public','LIVE_M01','normal','book-open');
  await page.locator('#gallery-graduation .services-gallery-spread:not([hidden]) a').first().click();await page.locator('dialog[open]').waitFor();await save(page,'dialog-open','public','LIVE_M01','normal','dialog-open');await page.keyboard.press('Escape');
  await page.goto(base+'/sign-in');await page.getByLabel('Email',{exact:true}).waitFor();await save(page,'sign-in','public','LIVE_M01','normal','sign-in');
  await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForFunction(()=>document.activeElement.id==='login-email');await save(page,'sign-in-validation');
  await page.goto(base+'/forbidden');await page.locator('h1').waitFor();await save(page,'forbidden');await page.goto(base+'/missing');await page.locator('h1').waitFor();await save(page,'not-found');await ctx.close();
  for(const user of users){const ctx=await context(),p=await ctx.newPage();await signIn(p,user);await p.locator('h1').waitFor();await save(p,'home-'+user.id,user.role);if(user.role==='customer'){
   await p.goto(base+'/customer/chat');await p.getByText('Không tìm thấy dữ liệu.',{exact:true}).first().waitFor();await save(p,'customer-chat-unavailable',user.role,'LIVE_M01_MISSING_M02');
   await p.goto(base+'/customer/chat/conv-linh-01');await p.getByText('Không tìm thấy dữ liệu.',{exact:true}).first().waitFor();await save(p,'customer-conversation-unavailable',user.role,'LIVE_M01_MISSING_M02','normal','direct-chat-live-404');
  }await ctx.close();}
  for(const mode of ['error','empty']){await restart(mode);const ctx=await context(),p=await ctx.newPage();await p.goto(base+'/');if(mode==='empty')await p.locator('#hero-title em').waitFor();else await p.getByText('Server giả đang ở chế độ lỗi.',{exact:true}).first().waitFor();await save(p,'services-'+mode,'public','LIVE_M01',mode,mode);await ctx.close();}await restart('normal');
  for(const variant of ['pending','accepted','declined']){
   const ctx=await context(),p=await ctx.newPage();await signIn(p,users[0]);let value=structuredClone(fixtures[variant]);
   await p.route('**/api/conversations/**',r=>r.fulfill({status:200,json:value}));await p.goto(base+'/customer/chat/conv-linh-01');await p.locator('.customer-chat-proposal article').waitFor();await save(p,'customer-proposal-'+variant,users[0].role,'UI_FIXTURE_M02_ABSENT');observations.push({scope:'UI_FIXTURE',fixture:'checks/pa3/vinh/p08-ui-fixtures.json',variant,readContract:'03-chat.md@ad1405a4a3bd8a994aa6198415a6468e9e88a2da'});await ctx.close();
  }
  assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);
 }catch(error){console.error(error.stack);process.exitCode=1;}
 finally{await writeFile(new URL('dom-index.json',out),JSON.stringify({recordedAtUtc:new Date().toISOString(),HEAD:'9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19',docs,observations,pageErrors,external,logs},null,2)+'\n');await writeFile(new URL('http-capture.log',out),logs.map(x=>x.line).join('\n')+'\n');}
});
