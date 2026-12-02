import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {using,wait} from '../index-pa02-frontend/browser-utils.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url))),out=fileURLToPath(new URL('./',import.meta.url));
const users=JSON.parse(await readFile(resolve(root,'mock/data/users.json'),'utf8'));
const doc=await readFile(resolve(root,'docs/api/02-catalogue.md'),'utf8');
const data=JSON.parse(doc.match(/HTTP\/1\.1 200 OK\r?\nContent-Type: application\/json; charset=utf-8\r?\n\r?\n([\s\S]*?)\r?\n```/)[1]);
const p07=JSON.parse(await readFile(resolve(root,'checks/pa3/vinh/p07-ui-fixtures.json'),'utf8'));
const p08=JSON.parse(await readFile(resolve(root,'checks/pa3/vinh/p08-ui-fixtures.json'),'utf8'));
const cases=[],matrix=[],motionFrames=[],fixtureRequests=[],capabilities=[];
async function check(name,run){if(process.env.F3_GROUP&&!name.includes(process.env.F3_GROUP))return;try{await run();cases.push({name,result:'PASS'});console.log('PASS',name);}catch(e){cases.push({name,result:'FAIL',error:e.stack});throw e;}}
async function shot(page,name){const bytes=await page.screenshot({fullPage:false});for(let attempt=0;attempt<3;attempt++){try{await writeFile(resolve(out,name+'.png'),bytes);return;}catch(error){if(attempt===2)throw error;await wait(150);}}}
async function region(page,selector,name){const node=page.locator(selector).first();await node.scrollIntoViewIfNeeded();await node.evaluate(x=>scrollTo(0,x.getBoundingClientRect().top+scrollY-24));await wait(100);await shot(page,name);}
async function dom(page,name){await writeFile(resolve(out,name+'.rendered.html'),await page.content());}
async function ready(page){await page.locator('#hero-title em').waitFor();await page.waitForFunction(()=>document.fonts.status==='loaded');}
async function login(page,base,user,target){await page.goto(target||base+'/sign-in');await page.getByLabel('Email',{exact:true}).fill(user.email);await page.getByLabel('Mật khẩu',{exact:true}).fill(user.password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();}
async function measure(page,width,label){
 await page.evaluate(()=>document.fonts.ready);
 const result=await page.evaluate(()=>({width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,lang:document.documentElement.lang,active:{tag:document.activeElement.tagName,id:document.activeElement.id},badInputs:[...document.querySelectorAll('input,textarea,select')].filter(x=>x.type!=='hidden'&&!x.labels?.length).map(x=>x.id),tiny:[...document.querySelectorAll('a,button,input,select,textarea')].filter(x=>{if(x.closest('[hidden],[inert]'))return false;const target=x.type==='checkbox'&&x.labels?.length?x.labels[0]:x;const r=target.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(x).visibility!=='hidden'&&r.height<43.5;}).map(x=>({tag:x.tagName,text:x.textContent.slice(0,80),height:x.getBoundingClientRect().height})),brokenVisible:[...document.images].filter(x=>{const r=x.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0&&r.width>0&&!x.complete;}).map(x=>x.src)}));
 assert.equal(result.overflow,false,JSON.stringify(result));assert.equal(result.h1,1);assert.equal(result.main,1);assert.equal(result.lang,'vi');assert.deepEqual(result.badInputs,[]);if(width===360)assert.deepEqual(result.tiny,[],JSON.stringify(result.tiny));matrix.push({label,...result});return result;
}
await using(async({base,context,restart,logs,external,pageErrors})=>{
 try{
  await check('LIVE initial/F5 no hero focus; skip link/hash/keyboard route focus',async()=>{
   const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await ready(page);await shot(page,'initial-1280-before-input');assert.equal(await page.evaluate(()=>document.activeElement.tagName),'BODY');assert.equal(await page.locator('#hero-title').getAttribute('tabindex'),null);
   await page.reload();await ready(page);assert.equal(await page.evaluate(()=>document.activeElement.tagName),'BODY');await page.keyboard.press('Tab');assert.match(await page.locator(':focus').innerText(),/Bỏ qua/);await page.keyboard.press('Enter');await page.waitForFunction(()=>document.activeElement.id==='main');
   await page.goto(base+'/#gallery');await ready(page);await page.waitForFunction(()=>document.activeElement.id==='gallery');assert.ok(await page.evaluate(()=>scrollY>300));
   await page.getByRole('link',{name:'Đăng nhập',exact:true}).click();await page.waitForURL(base+'/sign-in');await page.waitForFunction(()=>document.activeElement.tagName==='H1');await dom(page,'sign-in');await ctx.close();
  });
  await check('LIVE PA02/PA03 comparisons360/768/1024/1280, header hero slideshow cards shelf footer chat',async()=>{
   for(const width of [360,768,1024,1280]){
    const ctx=await context({viewport:{width,height:850}}),page=await ctx.newPage(),reference=await ctx.newPage();await page.goto(base+'/');await ready(page);await shot(page,`pa03-${width}-initial`);await measure(page,width,'normal-home');
    const opening=await page.evaluate(()=>document.querySelector('.services-header').getBoundingClientRect().height+document.querySelector('.services-hero').getBoundingClientRect().height);assert.ok(opening>=849);
    await reference.goto(pathToFileURL(resolve(root,'index.html')).href);await reference.evaluate(()=>document.fonts.ready);await shot(reference,`pa02-${width}-initial`);
    for(const [selector,label] of [['#packages','offers'],['#gallery','shelf'],['#consultation','consultation'],['.services-footer','footer'],['#chat','chat']]){await region(page,selector,`pa03-${width}-${label}`);await measure(page,width,label);await region(reference,selector==='#consultation'?'.services-consultation':selector,`pa02-${width}-${label}`);}
    const box=await page.locator('.services-offers').evaluate(x=>getComputedStyle(x).gridTemplateColumns);if(width>=1024)assert.equal(box.split(' ').length,2);else assert.equal(box.split(' ').length,1);
    await ctx.close();
   }
  });
  await check('LIVE slideshow pair/thumbnail/keyboard/note flip Escape and correct album link',async()=>{
   const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await ready(page);const slider=page.locator('.services-album');
   for(const [i,slide] of data.presentation.slides.entries()){
    await slider.getByRole('button',{name:`Ảnh ${i+1}: ${slide.title}`,exact:true}).click();assert.equal(await slider.getByRole('button',{name:`Ảnh ${i+1}: ${slide.title}`,exact:true}).getAttribute('aria-pressed'),'true');
    const main=data.photos.find(p=>p.id===slide.mainPhotoId),companion=data.photos.find(p=>p.id===slide.companionPhotoId);assert.equal(await slider.locator('.services-polaroid-main img').getAttribute('src'),main.src);assert.equal(await slider.locator('.services-polaroid-small img').getAttribute('src'),companion.src);
    await slider.getByRole('button',{name:'Lật ảnh để xem ghi chú phong cách',exact:true}).click();await slider.getByText(slide.note.body,{exact:true}).waitFor();await page.keyboard.press('Escape');await page.waitForFunction(()=>document.activeElement.getAttribute('aria-label')==='Lật ảnh để xem ghi chú phong cách');
   }
   await slider.getByRole('button',{name:'Ảnh trước',exact:true}).focus();await page.keyboard.press('ArrowRight');assert.equal(await slider.locator('[aria-pressed=true]').getAttribute('aria-label'),`Ảnh 1: ${data.presentation.slides[0].title}`);
   await slider.getByRole('link',{name:'Xem bộ ảnh',exact:true}).click();await page.locator('#'+data.presentation.slides[0].albumId).waitFor();assert.ok(new URL(page.url()).hash.endsWith(data.presentation.slides[0].albumId));await ctx.close();
  });
  await check('LIVE each album/spread at4widths stable dimensions, limits, dialog Escape and cover focus',async()=>{
   for(const width of [360,768,1024,1280]){
    const ctx=await context({viewport:{width,height:850}}),page=await ctx.newPage();await page.goto(base+'/');await ready(page);
    for(const [i,album] of data.presentation.albums.entries()){
     const cover=page.locator(`.services-gallery-cover[href="#${album.id}"]`);await cover.click();const book=page.locator('#'+album.id);await book.waitFor();const heights=[];
     for(let n=0;n<album.spreads.length;n++){
      await book.getByText(`Trang ${n*2+1}–${n*2+2} / ${album.spreads.length*2}`,{exact:true}).waitFor();heights.push(await book.locator('.services-gallery-book').evaluate(x=>x.getBoundingClientRect().height));await region(page,'#'+album.id,`book-${width}-${i+1}-${n+1}`);await measure(page,width,`album${i+1}-spread${n+1}`);
      if(n===0)assert.equal(await book.getByRole('button',{name:'← Trang trước',exact:true}).isDisabled(),true);
      if(n<album.spreads.length-1)await book.getByRole('button',{name:'Trang sau →',exact:true}).click();
     }
     assert.ok(Math.max(...heights)-Math.min(...heights)<2,JSON.stringify(heights));assert.equal(await book.getByRole('button',{name:'Trang sau →',exact:true}).isDisabled(),true);
     const link=book.locator('.services-gallery-spread:not([hidden]) a').first(),href=await link.getAttribute('href');await link.click();await page.locator('dialog[open]').waitFor();await page.keyboard.press('Escape');await page.waitForFunction(href=>document.activeElement.getAttribute('href')===href,href);
     await book.getByRole('button',{name:'Đóng album',exact:true}).click();await cover.waitFor();await page.waitForFunction(href=>document.activeElement.getAttribute('href')===href,'#'+album.id);
    }
    await dom(page,`home-${width}`);await ctx.close();
   }
  });
  await check('LIVE real WAAPI cover/leaf forward/back mobileX desktopY; rapid cover selection ends at last',async()=>{
   for(const width of [360,1280]){
    const ctx=await context({viewport:{width,height:850},reducedMotion:'no-preference'}),page=await ctx.newPage();await page.goto(base+'/');await ready(page);await page.locator('#gallery').scrollIntoViewIfNeeded();
    await page.locator('.services-gallery-cover').evaluateAll(nodes=>{nodes[0].click();nodes[1].click();nodes[2].click();});const book=page.locator('#'+data.presentation.albums[2].id);await book.waitFor();
    await book.locator('.services-gallery-turn-leaf').waitFor({state:'attached'});await wait(80);motionFrames.push({width,kind:'cover',...await book.locator('.services-gallery-turn-leaf').evaluate(x=>({axis:x.dataset.axis,angle:x.dataset.angle,transform:getComputedStyle(x).transform,origin:getComputedStyle(x).transformOrigin,faces:x.children.length}))});await shot(page,`motion-${width}-cover`);
    await book.locator('.services-gallery-turn-leaf').waitFor({state:'detached'});
    for(const [name,kind,angle] of [['Trang sau →','next',width<768?'180':'-180'],['← Trang trước','previous',width<768?'-180':'180']]){
     await book.getByRole('button',{name,exact:true}).click();await book.locator('.services-gallery-turn-leaf').waitFor({state:'attached'});await wait(80);
     const frame=await book.locator('.services-gallery-turn-leaf').evaluate(x=>({axis:x.dataset.axis,angle:x.dataset.angle,transform:getComputedStyle(x).transform,faces:x.children.length}));assert.equal(frame.axis,width<768?'rotateX':'rotateY');assert.equal(frame.angle,angle);assert.equal(frame.faces,2);assert.notEqual(frame.transform,'none');motionFrames.push({width,kind,...frame});await shot(page,`motion-${width}-${kind}`);await book.locator('.services-gallery-turn-leaf').waitFor({state:'detached'});
    }
    await ctx.close();
   }
  });
  await check('LIVE video viewport/user pause/tab/dialog/reduced motion; media blocked/error are isolated browser fault cases',async()=>{
   const ctx=await context({reducedMotion:'no-preference'}),page=await ctx.newPage();await page.goto(base+'/');await ready(page);const video=page.locator('video');await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.paused;});
   await page.getByRole('button',{name:'Tạm dừng video nền',exact:true}).click();await page.locator('#gallery').scrollIntoViewIfNeeded();await page.evaluate(()=>scrollTo(0,0));await wait(250);assert.equal(await video.evaluate(x=>x.paused),true);
   await page.getByRole('button',{name:'Phát video nền',exact:true}).click();try{await page.waitForFunction(()=>!document.querySelector('video').paused);}catch(error){console.log('VIDEO_RESUME_STATE',await page.evaluate(()=>{const v=document.querySelector('video');return {paused:v.paused,hidden:document.hidden,ready:v.readyState,scrollY,rect:v.getBoundingClientRect().toJSON(),controls:document.querySelector('.services-video-controls').textContent};}));throw error;}
   const session=await ctx.newCDPSession(page),windowInfo=await session.send('Browser.getWindowForTarget');
   await session.send('Browser.setWindowBounds',{windowId:windowInfo.windowId,bounds:{windowState:'minimized'}});
   const nativeHidden=await page.waitForFunction(()=>document.hidden,{},{timeout:1500}).then(()=>true).catch(()=>false);
   capabilities.push({test:'Native minimized-window tab visibility',result:nativeHidden?'PASS':'NOT RUN',reason:nativeHidden?'document.hidden became true':'Chrome headless kept document.hidden=false; use explicitly labelled event fixture below'});
   if(nativeHidden)assert.equal(await video.evaluate(x=>x.paused),true);
   await session.send('Browser.setWindowBounds',{windowId:windowInfo.windowId,bounds:{windowState:'normal'}});await page.bringToFront();await page.waitForFunction(()=>!document.hidden);
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});assert.equal(await video.evaluate(x=>x.paused),true);
   await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});fixtureRequests.push({scope:'BROWSER_VISIBILITY_EVENT_FIXTURE',result:'pause then restore event handled; not native tab proof'});
   await page.locator('.services-album .services-polaroid-main a').click();await page.locator('dialog[open]').waitFor();assert.equal(await video.evaluate(x=>x.paused),true);await page.keyboard.press('Escape');
   await page.evaluate(()=>scrollTo(0,0));await page.waitForFunction(()=>!document.querySelector('video').paused);
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('video').paused&&!document.querySelector('video').hasAttribute('src'));assert.equal(await video.getAttribute('poster'),data.presentation.heroVideo.posterSrc);
   await ctx.close();
   const broken=await context({reducedMotion:'no-preference'}),p=await broken.newPage();await p.route('**/*.mp4',r=>r.abort());await p.goto(base+'/');await ready(p);await p.getByText('Chưa phát được video nền. Đang dùng ảnh tĩnh.',{exact:true}).waitFor();assert.equal(await p.getByRole('link',{name:'Xem gói chụp',exact:true}).count(),1);await dom(p,'video-error');await broken.close();
  });
  await check('LIVE normal/slow/error/empty16width measurements; Retry after restart normal has one GET and no polling',async()=>{
   for(const mode of ['normal','slow','error','empty']){
    await restart(mode);const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');
    if(mode==='slow')await page.getByText('Đang mở danh mục dịch vụ…',{exact:true}).waitFor();
    if(mode==='error')await page.getByText('Server giả đang ở chế độ lỗi.',{exact:true}).first().waitFor();else await ready(page);
    for(const width of [360,768,1024,1280]){await page.setViewportSize({width,height:850});await measure(page,width,mode);await shot(page,`${mode}-${width}`);}
    if(mode==='empty'){await page.getByText('Chưa có chủ đề ảnh tham khảo.',{exact:true}).waitFor();await page.getByText('Chưa có album ảnh tham khảo.',{exact:true}).waitFor();}
    await dom(page,mode);
    if(mode==='error'){await restart('normal');const before=logs.length;await page.getByRole('button',{name:'Thử lại',exact:true}).first().evaluate(button=>{button.click();button.click();});await ready(page);assert.equal(logs.slice(before).filter(x=>x.line==='GET /api/catalogue 200').length,1);const after=logs.length;await wait(400);assert.equal(logs.length,after);}
    await ctx.close();
   }
   await restart('normal');
  });
  await check('LIVE5accounts/4roles/login/logout/F5/Back/protected-return/Forbidden, shared routes still work',async()=>{
   for(const user of users){const ctx=await context(),page=await ctx.newPage();await login(page,base,user);await page.waitForURL(base+'/'+user.role);await page.getByRole('heading',{level:1}).waitFor();await page.reload();await page.getByRole('heading',{level:1}).waitFor();await page.getByRole('link',{name:'Dịch vụ',exact:true}).click();await ready(page);await page.goBack();await page.waitForURL(base+'/'+user.role);await page.getByRole('button',{name:'Đăng xuất',exact:true}).click();await page.waitForURL(base+'/sign-in');await ctx.close();}
   const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/customer/chat/conv-linh-01');await page.waitForURL(base+'/sign-in');await page.getByLabel('Email',{exact:true}).fill(users[1].email);await page.getByLabel('Mật khẩu',{exact:true}).fill(users[1].password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL(base+'/forbidden');await ctx.close();
  });
  await check('LIVE guest CTA retains API package through sign-in to inline chat;404 preserves draft and direct routes',async()=>{
   const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await ready(page);await page.getByRole('link',{name:/Tư vấn gói này.*Tốt nghiệp Premium/}).first().click();await page.getByRole('link',{name:'Đăng nhập để tư vấn',exact:true}).click();await page.getByLabel('Email',{exact:true}).fill(users[0].email);await page.getByLabel('Mật khẩu',{exact:true}).fill(users[0].password);await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();await page.waitForURL(base+'/?packageId=graduation-premium#chat');
   const form=page.locator('section[aria-labelledby="opening-text-title"]');await form.getByLabel('Gói chụp (không bắt buộc)',{exact:true}).selectOption('graduation-premium');await form.getByLabel('Tin nhắn mở đầu',{exact:true}).fill('Draft HTTP thật chưa có M02.');const before=logs.length;await form.getByRole('button',{name:'Mở cuộc trò chuyện',exact:true}).click();await form.getByRole('alert').waitFor();assert.equal(await form.getByLabel('Tin nhắn mở đầu',{exact:true}).inputValue(),'Draft HTTP thật chưa có M02.');await wait(300);assert.equal(logs.slice(before).filter(x=>x.line==='POST /api/conversations 404').length,1);await dom(page,'inline-live-404');
   await page.goto(base+'/customer/chat/conv-linh-01');await page.getByRole('heading',{name:'Hội thoại với studio',exact:true}).waitFor();await page.reload();await page.getByRole('heading',{name:'Hội thoại với studio',exact:true}).waitFor();await dom(page,'direct-chat-live-404');await ctx.close();
  });
  assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);
 }catch(error){console.error(error.stack);process.exitCode=1;}
 finally{await writeFile(resolve(out,'browser-results.json'),JSON.stringify({recordedAtUtc:new Date().toISOString(),baseHEAD:'10a6f1af5e79d01c890f8782712edb3fdb495dc6',cases,matrix,motionFrames,fixtureRequests,capabilities,logs,external,pageErrors,notRun:['Real chat/proposal/Admin HTTP: missing M02 handler','Native zoom200/screen reader/other browsers']},null,2)+'\n');await writeFile(resolve(out,'http-browser.log'),logs.map(x=>x.line).join('\n')+'\n');}
});
