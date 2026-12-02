import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {using,wait} from './browser-utils.mjs';
await using(async({base,context})=>{
 const ctx=await context(),page=await ctx.newPage();await page.goto(base+'/');await wait(500);
 await page.screenshot({path:new URL('focus-initial-red.png',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'),fullPage:false});
 const active=await page.evaluate(()=>({tag:document.activeElement.tagName,id:document.activeElement.id}));
 await writeFile(new URL('focus-red.json',import.meta.url),JSON.stringify(active,null,2)+'\n');
 assert.notEqual(active.tag,'H1','Initial page must not focus the hero before any user action');
});
