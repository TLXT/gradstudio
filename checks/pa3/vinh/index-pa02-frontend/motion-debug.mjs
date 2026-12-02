import {using,wait} from './browser-utils.mjs';
import {writeFile} from 'node:fs/promises';
await using(async({base,context,pageErrors})=>{
 const ctx=await context({reducedMotion:'no-preference',viewport:{width:360,height:850}}),page=await ctx.newPage(),consoleErrors=[];
 page.on('console',message=>{if(message.type()==='error')consoleErrors.push(message.text());});
 await page.goto(base+'/');await page.locator('#hero-title em').waitFor();await page.locator('#gallery').scrollIntoViewIfNeeded();
 const events=await page.locator('.services-gallery-cover').evaluateAll(nodes=>{const events=[];for(const n of nodes)n.addEventListener('click',e=>events.push({button:e.button,prevented:e.defaultPrevented}));nodes[0].click();nodes[1].click();nodes[2].click();return events;});
 await wait(1300);
 const detail={url:page.url(),body:(await page.locator('body').innerText()).slice(-4000),events,pageErrors,consoleErrors};await writeFile(new URL('motion-debug.json',import.meta.url),JSON.stringify(detail,null,2)+'\n');console.log(JSON.stringify(detail,null,2));
});
