import assert from 'node:assert/strict';
import {using} from '../index-pa02-frontend/browser-utils.mjs';
await using(async({base,context,pageErrors})=>{
 const ctx=await context({reducedMotion:'no-preference'}),p=await ctx.newPage();
 await p.route('**/api/catalogue',async r=>{const response=await r.fetch(),data=await response.json();data.presentation.albums[0].spreads[0].pages=[];await r.fulfill({response,json:data});});
 await p.goto(base+'/');await p.locator('#hero-title em').waitFor();await p.locator('.services-gallery-cover').first().click();
 const book=p.locator('.services-gallery-collection');await book.getByText('Chưa có nội dung lượt trang.',{exact:true}).waitFor();
 await book.getByRole('button',{name:'Trang sau →',exact:true}).click();await book.getByText('Trang 3–4 / 6',{exact:true}).waitFor({timeout:2500});
 await book.getByRole('button',{name:'← Trang trước',exact:true}).click();await book.getByText('Trang 1–2 / 6',{exact:true}).waitFor({timeout:2500});
 assert.deepEqual(pageErrors,[]);console.log('PASS UI_FIXTURE empty first spread can move next/back without a stuck transition');await ctx.close();
});
