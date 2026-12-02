import {createRequire} from 'node:module';
import {mkdtemp,mkdir,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {using,wait} from './browser-utils.mjs';
const require=createRequire(import.meta.url),{chromium}=require('C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const observations=[];
await using(async({base})=>{
 for(const zoom of [1,2]){
  const profile=await mkdtemp(join(tmpdir(),'gradstudio-personal-qa-'));await mkdir(join(profile,'Default'));await writeFile(join(profile,'Default','Preferences'),JSON.stringify({partition:{default_zoom_level:Math.log(zoom)/Math.log(1.2)}}));
  let ctx;try{
   ctx=await chromium.launchPersistentContext(profile,{executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:false,viewport:null,locale:'vi-VN',args:['--window-size=1280,950','--force-device-scale-factor=1']});
   const page=ctx.pages()[0];const cdp=await ctx.newCDPSession(page);await cdp.send('Emulation.setFocusEmulationEnabled',{enabled:false});await page.goto(base+'/');await page.locator('#hero-title em').waitFor();await page.bringToFront();await wait(300);
   const before=await page.evaluate(()=>({innerWidth,outerWidth,dpr:devicePixelRatio,scale:visualViewport.scale,hidden:document.hidden,overflow:document.documentElement.scrollWidth>innerWidth}));
   const events=[];await page.exposeFunction('qaObserve',value=>events.push(value));await page.evaluate(()=>document.addEventListener('visibilitychange',()=>window.qaObserve({hidden:document.hidden,state:document.visibilityState,paused:document.querySelector('video')?.paused,at:performance.now()})));
   const other=await ctx.newPage();await other.goto('about:blank');await other.bringToFront();await wait(300);const away=await page.evaluate(()=>({hidden:document.hidden,state:document.visibilityState,paused:document.querySelector('video')?.paused}));await page.bringToFront();await wait(300);const back=await page.evaluate(()=>({hidden:document.hidden,state:document.visibilityState,paused:document.querySelector('video')?.paused}));
   observations.push({zoom,level:Math.log(zoom)/Math.log(1.2),before,away,back,events});console.log(JSON.stringify(observations.at(-1)));await page.screenshot({path:new URL(`native-probe-${zoom}.png`,import.meta.url).pathname.replace(/^\//,'')});
  }finally{await ctx?.close();const prefs=JSON.parse(await readFile(join(profile,'Default','Preferences'),'utf8'));console.log('OWN_PROFILE_PARTITION',JSON.stringify(prefs.partition));}
 }
});
await writeFile(new URL('native-browser-probe.json',import.meta.url),JSON.stringify({scope:'Owned headed Chrome, real browser-profile default zoom; native tab switch, no document.hidden/event override',observations},null,2));
