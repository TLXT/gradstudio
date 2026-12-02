import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {using,wait} from '../index-pa02-frontend/browser-utils.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url))),out=fileURLToPath(new URL('./',import.meta.url));
const users=JSON.parse(await readFile(resolve(root,'mock/data/users.json'),'utf8'));
const fixture=JSON.parse(await readFile(resolve(root,'checks/pa3/vinh/p08-ui-fixtures.json'),'utf8'));
const opening=JSON.parse(await readFile(resolve(root,'checks/pa3/vinh/p07-ui-fixtures.json'),'utf8')).createdText;
const cases=[],fixtures=[],observations=[];
const clone=x=>JSON.parse(JSON.stringify(x));
const ready=page=>page.locator('#hero-title em').waitFor();
const save=async(page,name)=>writeFile(resolve(out,name+'.rendered.html'),await page.content());
async function check(name,action){try{await action();cases.push({name,result:'PASS'});console.log('PASS',name);}catch(error){cases.push({name,result:'FAIL',error:error.stack});throw error;}}
await using(async({base,context,logs,external,pageErrors})=>{
 let token;
 async function customer(){const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/sign-in');await page.getByLabel('Email',{exact:true}).fill(users[0].email);await page.getByLabel('Mật khẩu',{exact:true}).fill(users[0].password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL(base+'/customer');token=await page.evaluate(()=>localStorage.getItem('gradstudio.pa3.token'));await ctx.close();}
 async function signedContext(){const ctx=await context();await ctx.addInitScript(value=>{if(location.protocol==='http:'||location.protocol==='https:')localStorage.setItem('gradstudio.pa3.token',value);},token);return ctx;}
 try{
  await customer();
  await check('LIVE auth restoration and delayed real catalogue do not steal focus/scroll/draft',async()=>{
   const ctx=await signedContext(),page=await ctx.newPage();await page.route('**/api/auth/me',async route=>{await wait(900);await route.continue();});await page.goto(base+'/');await ready(page);const focus=page.locator('.services-hero .services-text-link');await focus.focus();await page.evaluate(()=>scrollTo(0,200));await page.getByLabel('Tin nhắn mở đầu',{exact:true}).waitFor();assert.equal(await focus.evaluate(x=>x===document.activeElement),true);assert.ok(Math.abs(await page.evaluate(()=>scrollY)-200)<3);observations.push({test:'auth-restore',active:await page.evaluate(()=>document.activeElement.textContent),scrollY:await page.evaluate(()=>scrollY)});await ctx.close();
   const second=await signedContext(),p=await second.newPage();await p.route('**/api/catalogue',async route=>{await wait(1300);await route.continue();});await p.goto(base+'/');const input=p.getByLabel('Tin nhắn mở đầu',{exact:true});await input.fill('Draft trong khi catalogue đang tải.');const before=await input.evaluate(x=>({scrollY,top:x.getBoundingClientRect().top}));await ready(p);assert.equal(await input.evaluate(x=>x===document.activeElement),true);assert.equal(await input.inputValue(),'Draft trong khi catalogue đang tải.');const after=await input.evaluate(x=>({scrollY,top:x.getBoundingClientRect().top}));observations.push({test:'catalogue-load-with-focused-draft',before,after});assert.ok(after.scrollY>0&&after.top>=0&&after.top<850,JSON.stringify({before,after}));await second.close();
  });
  await check('UI_FIXTURE nested lists/single slide/missing photo references keep empty states, not fallback albums',async()=>{
   for(const kind of ['single-slide','no-spreads','no-pages','no-photos']){
    const ctx=await context(),page=await ctx.newPage();await page.route('**/api/catalogue',async route=>{const response=await route.fetch(),data=await response.json();fixtures.push({scope:'UI_FIXTURE catalogue nested transform',kind});if(kind==='single-slide')data.presentation.slides=data.presentation.slides.slice(0,1);if(kind==='no-spreads')data.presentation.albums[0].spreads=[];if(kind==='no-pages')data.presentation.albums[0].spreads[0].pages=[];if(kind==='no-photos')data.photos=[];await route.fulfill({response,json:data});});
    await page.goto(base+'/');await ready(page);
    if(kind==='single-slide'){assert.equal(await page.getByRole('button',{name:'Ảnh trước',exact:true}).isDisabled(),true);assert.equal(await page.getByRole('button',{name:'Ảnh tiếp theo',exact:true}).isDisabled(),true);}
    else{await page.locator('.services-gallery-cover').first().click();if(kind==='no-spreads')await page.getByText('Chưa có trang trong album này.',{exact:true}).waitFor();if(kind==='no-pages')await page.getByText('Chưa có nội dung lượt trang.',{exact:true}).waitFor();if(kind==='no-photos'){assert.equal(await page.locator('.services-album img').count(),0);await page.getByText('Chưa có thông tin ảnh.',{exact:true}).first().waitFor();}}
    await save(page,'nested-'+kind);await ctx.close();
   }
  });
  await check('BROWSER_MEDIA_FAULT image failure has Retry; no duplicate catalogue request',async()=>{
   const ctx=await context(),page=await ctx.newPage();let blocked=true;const doc=await readFile(resolve(root,'docs/api/02-catalogue.md'),'utf8'),data=JSON.parse(doc.match(/HTTP\/1\.1 200 OK\r?\nContent-Type: application\/json; charset=utf-8\r?\n\r?\n([\s\S]*?)\r?\n```/)[1]),photo=data.photos.find(x=>x.id===data.presentation.slides[0].mainPhotoId);
   await page.route('**'+photo.src,route=>blocked?route.abort():route.continue());const before=logs.length;await page.goto(base+'/');await ready(page);const button=page.getByRole('button',{name:'Thử lại ảnh: '+photo.caption,exact:true}).first();await button.waitFor();blocked=false;await button.click();await page.waitForFunction(()=>{const img=document.querySelector('.services-polaroid-main img');return img.complete&&img.naturalWidth>0;});assert.equal(logs.slice(before).filter(x=>x.line==='GET /api/catalogue 200').length,1);fixtures.push({scope:'BROWSER_MEDIA_FAULT',kind:'image abort/retry',photoId:photo.id});await ctx.close();
  });
  await check('BROWSER_PLAY_REJECTION_FIXTURE keeps poster and manual play recovers; real video after release',async()=>{
   const ctx=await context({reducedMotion:'no-preference'}),page=await ctx.newPage();await ctx.addInitScript(()=>{const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){return window.__allowPlay?play.call(this):Promise.reject(new DOMException('Fixture autoplay blocked','NotAllowedError'));};});await page.goto(base+'/');await ready(page);await page.getByText('Video chưa tự phát. Bạn có thể chọn Phát video nền.',{exact:true}).waitFor();assert.ok(await page.locator('video').getAttribute('poster'));await page.evaluate(()=>{window.__allowPlay=true;});await page.getByRole('button',{name:'Phát video nền',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('video').paused);fixtures.push({scope:'BROWSER_PLAY_REJECTION_FIXTURE',result:'manual real play succeeds after releasing rejection'});await ctx.close();
  });
  await check('UI_FIXTURE inline create/message/proposal reuse direct-route content; no second catalogue load/store',async()=>{
   const ctx=await signedContext(),page=await ctx.newPage();let current=clone(fixture.pending),posts=0;
   await page.route('**/api/conversations**',async route=>{
    const req=route.request(),path=new URL(req.url()).pathname,method=req.method();fixtures.push({scope:'UI_FIXTURE CHAT ONLY; M02 absent',method,path,body:req.postDataJSON()});
    if(method==='GET')return route.fulfill({status:200,json:path==='/api/conversations'?[current]:current});
    posts++;await wait(150);
    if(path.endsWith('/decision')){current=clone(fixture.accepted);return route.fulfill({status:200,json:current.activeProposal});}
    if(path.endsWith('/messages')){const message={id:'fixture-followup-f3',type:'text',sender:{id:users[0].id,name:users[0].name,role:'customer'},text:req.postDataJSON().text,createdAt:'2026-10-23T15:04:00+07:00'};current.messages.push(message);return route.fulfill({status:201,json:message});}
    current=clone(opening);return route.fulfill({status:201,json:current});
   });
   const before=logs.length;await page.goto(base+'/?packageId=graduation-premium#chat');await ready(page);await page.getByRole('button',{name:'Mở hội thoại conv-linh-01',exact:true}).click();await page.getByRole('heading',{name:'Hội thoại với studio',exact:true}).waitFor();assert.equal(new URL(page.url()).searchParams.get('conversationId'),'conv-linh-01');assert.equal(await page.locator('h1').count(),1);
   const input=page.getByLabel('Nội dung tin nhắn',{exact:true});await input.fill('Tin nhắn fixture F3.');await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click();await page.locator('.customer-chat-messages').getByText('Tin nhắn fixture F3.',{exact:true}).waitFor();
   await page.getByRole('button',{name:'Đồng ý',exact:true}).click();await page.locator('.customer-chat-proposal').getByText('Đã đồng ý',{exact:true}).waitFor();assert.equal(posts,2);assert.equal(logs.slice(before).filter(x=>x.line==='GET /api/catalogue 200').length,1);await save(page,'inline-proposal-fixture');
   await page.goto(base+'/customer/chat/conv-linh-01');await page.getByRole('heading',{level:1,name:'Hội thoại với studio',exact:true}).waitFor();await page.locator('.customer-chat-proposal').getByText('Đã đồng ý',{exact:true}).waitFor();await save(page,'direct-proposal-fixture');
   await page.goto(base+'/?packageId=graduation-premium#chat');await ready(page);const form=page.locator('section[aria-labelledby="opening-text-title"]');await form.getByLabel('Tin nhắn mở đầu',{exact:true}).fill('Xin tư vấn UI fixture.');await form.getByRole('button',{name:'Mở cuộc trò chuyện',exact:true}).click();await page.waitForURL(/conversationId=fixture-conv-text/);await page.getByText('Xin tư vấn UI fixture.',{exact:true}).waitFor();await save(page,'inline-created-fixture');await ctx.close();
  });
  await check('LIVE saved open-book/dialog/note DOM and Back/hash; keyboard form errors still focus labelled field',async()=>{
   const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/#gallery-graduation');await ready(page);await page.locator('#gallery-graduation').waitFor();await save(page,'book-open');await page.locator('#gallery-graduation .services-gallery-spread:not([hidden]) a').first().click();await page.locator('dialog[open]').waitFor();await save(page,'dialog-open');await page.keyboard.press('Escape');
   await page.getByRole('button',{name:'Lật ảnh để xem ghi chú phong cách',exact:true}).click();await page.getByRole('button',{name:'Về mặt ảnh',exact:true}).waitFor();await save(page,'note-open');await page.keyboard.press('Escape');
   await page.locator('.services-gallery-cover[href="#gallery-class"]').click();await page.locator('#gallery-class').waitFor();await page.goBack();await page.locator('#gallery-graduation').waitFor();
   await page.getByRole('link',{name:'Đăng nhập',exact:true}).click();await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForFunction(()=>document.activeElement.id==='login-email');await ctx.close();
  });
  assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);
 }catch(error){console.error(error.stack);process.exitCode=1;}
 finally{await writeFile(resolve(out,'extended-results.json'),JSON.stringify({recordedAtUtc:new Date().toISOString(),cases,fixtures,observations,logs,pageErrors,external,scope:'Real API auth/catalogue + explicitly labelled nested/chat/browser-fault fixtures; no real M02 integration'},null,2)+'\n');}
});
