import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import {using,wait} from './browser-utils.mjs';
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
await using(async({base})=>{
 let browser;try{
  browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:false,args:['--window-size=1280,950','--force-device-scale-factor=1'],ignoreDefaultArgs:['--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});const ctx=await browser.newContext({viewport:null}),page=await ctx.newPage();
  const cdp=await ctx.newCDPSession(page);await cdp.send('Emulation.setFocusEmulationEnabled',{enabled:false});
  await page.goto('chrome://settings/appearance');await wait(600);console.log('SELECTS',await page.locator('select').evaluateAll(nodes=>nodes.map(x=>({id:x.id,aria:x.getAttribute('aria-label'),options:[...x.options].map(o=>({value:o.value,text:o.text}))}))));
  console.log('ZOOMNODES',await page.locator('#zoomLevel').count());
  await writeFile(new URL('chrome-settings.rendered.html',import.meta.url),await page.content());
  await page.goto(base+'/');await page.locator('#hero-title em').waitFor();await page.bringToFront();await wait(200);console.log('BASE',await page.evaluate(()=>({innerWidth,outerWidth,dpr:devicePixelRatio,scale:visualViewport.scale,hidden:document.hidden})));
  const info=await cdp.send('Browser.getWindowForTarget');await cdp.send('Browser.setWindowBounds',{windowId:info.windowId,bounds:{windowState:'minimized'}});await wait(300);console.log('MINIMIZED',await page.evaluate(()=>({hidden:document.hidden,state:document.visibilityState,paused:document.querySelector('video')?.paused})));await cdp.send('Browser.setWindowBounds',{windowId:info.windowId,bounds:{windowState:'normal'}});await page.bringToFront();
 }finally{await browser?.close();}
});
