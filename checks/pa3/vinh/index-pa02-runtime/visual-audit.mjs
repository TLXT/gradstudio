import {writeFile} from 'node:fs/promises';
import {using,wait} from '../index-pa02-frontend/browser-utils.mjs';
const out=new URL('./',import.meta.url);
await using(async({base,context})=>{
 const c=await context(),p=await c.newPage();await p.goto(base+'/');await p.locator('#hero-title em').waitFor();await p.evaluate(()=>document.fonts.ready);
 await p.locator('#packages').scrollIntoViewIfNeeded();await p.locator('#packages').evaluate(x=>scrollTo(0,x.getBoundingClientRect().top+scrollY-24));await wait(700);
 const measurements=await p.evaluate(()=>({scrollY,nodes:['#packages','#packages-title','.services-album','.services-packages'].map(s=>{const x=document.querySelector(s);return {s,box:x.getBoundingClientRect().toJSON(),display:getComputedStyle(x).display,visibility:getComputedStyle(x).visibility};})}));
 console.log(JSON.stringify(measurements));await writeFile(new URL('offers-settled-1280.png',out),await p.screenshot());await writeFile(new URL('visual-audit.json',out),JSON.stringify(measurements,null,2));await c.close();
});
