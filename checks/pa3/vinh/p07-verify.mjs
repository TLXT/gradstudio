import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const out=dirname(fileURLToPath(import.meta.url)),root=resolve(out,'../../..'),checks=[];
const base='f884221677093c8ac28cdb1e60185ef680956a91';
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const text=async path=>(await readFile(resolve(root,path),'utf8')).replaceAll('\r\n','\n');
const original=path=>git('show',base+':'+path).replaceAll('\r\n','\n');
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const checked=(name,detail)=>checks.push({name,result:'PASS',detail});
async function files(dir){const all=[];for(const entry of await readdir(dir,{withFileTypes:true})){if(entry.name==='node_modules')continue;const path=resolve(dir,entry.name);if(entry.isDirectory())all.push(...await files(path));else all.push(path);}return all;}
assert.equal(git('rev-parse','HEAD').trim(),base);assert.equal(git('branch','--show-current').trim(),'Vinh_issue');assert.equal(git('diff','--cached','--name-only').trim(),'');
assert.equal(git('diff','--name-only','--','docs/api','mock','client/package.json','client/package-lock.json','client/vite.config.js','client/src/auth','client/src/api','client/src/styles').trim(),'');
const allowedFiles=new Set(['README.md','FRONTEND.md','brief.md','AI-LOG.md','docs/handoffs/vinh.md','client/src/app/navigation.js','client/src/app/router.jsx','client/src/app/pages/RoleHome.jsx','client/src/features/catalogue/ServiceCards.jsx','client/src/features/catalogue/CataloguePage.jsx']);
for(const name of [...git('diff','--name-only').trim().split('\n'),...git('ls-files','--others','--exclude-standard').trim().split('\n')].filter(Boolean))assert.ok(allowedFiles.has(name)||name.startsWith('client/src/features/customer-chat/')||name.startsWith('client/dist/')||name.startsWith('checks/pa3/vinh/p07-'),name);
assert.equal(existsSync(resolve(root,'docs/api/03-chat.md')),false);assert.equal(existsSync(resolve(root,'mock/handlers/chat.mjs')),false);
checked('Scope/Git','HEAD/branch/index unchanged; no contract/mock/dependency/shared auth/API/CSS/config edits. Only customer-chat, allowed Vinh links/routes, dist and docs/checks. M02 remains absent.');
for(const name of ['brief.md','AI-LOG.md','docs/handoffs/vinh.md'])assert.ok((await text(name)).startsWith(original(name)),name);
const marker='## PA02 — bản HTML/CSS đã có';assert.equal((await text('README.md')).split(marker)[1],original('README.md').split(marker)[1]);
const anchor='<a id="pa3-m01-p07"></a>',brief=await text('brief.md');assert.equal(brief.split(anchor).length,2);assert.equal((await text('AI-LOG.md')).split(anchor).length,2);
const prompt=brief.split(anchor)[1].split('```text\n')[1].split('```')[0];assert.equal(prompt.length,4720);assert.equal(hash(Buffer.from(prompt)),'73a4be8a3b19a306b3fbb31add18e9649219dbfde3402832fada96a1434dcc50');
assert.ok(brief.split(anchor)[1].includes('2026-12-02T12:25:09.193+07:00'));
checked('History/prompt','Old entries and PA02 README preserved; one complete4720char P07 prompt matches actual-message SHA256, original placeholder and VN timestamp retained.');
const source=JSON.parse(await text('checks/pa3/vinh/p07-contract-source.json'));
assert.equal(source.ownerContractCommit,'ad1405a4a3bd8a994aa6198415a6468e9e88a2da');assert.equal(source.Head,source.ownerContractCommit);assert.equal(source.Merged,false);assert.equal(source.localHandlerPresent,false);
assert.ok(source.files.every(file=>file.url.includes(source.ownerContractCommit)&&/^[a-f0-9]{64}$/.test(file.sha256)));
checked('Contract provenance','Pinned remote commit/PR head/URLs/content hashes recorded; no false local contract/handler or team approval.');
const browser=JSON.parse(await text('checks/pa3/vinh/p07-browser-results.json'));assert.equal(browser.cases.length,9);assert.ok(browser.cases.every(x=>x.result==='PASS'));assert.equal(browser.matrix.length,24);
for(const mode of ['normal','slow','error','empty'])for(const path of ['/customer/chat','/customer/chat/conv-linh-01'])for(const width of [360,768,1280]){
  const row=browser.matrix.find(x=>x.mode===mode&&x.path===path&&x.width===width);assert.ok(row);assert.equal(row.scope,'UI_FIXTURE');assert.ok(!row.overflow&&row.h1===1&&row.main===1&&!row.badInputs.length&&!row.brokenImages.length);if(width===360)assert.deepEqual(row.smallTargets,[]);
}
assert.deepEqual(browser.pageErrors,[]);assert.deepEqual(browser.external,[]);
assert.ok(browser.notRun.includes('Admin reads shared conversation'));assert.ok(browser.notRun.includes('Real HTTP chat create/list/detail/send'));
const liveLines=(await text('checks/pa3/vinh/p07-http-live.log')).trim().split('\n');assert.equal(liveLines.length,browser.requests.length);assert.ok(liveLines.includes('GET /api/conversations 404'));assert.ok(liveLines.includes('POST /api/conversations 404'));
assert.ok(liveLines.every(line=>/^(GET|POST) \/api\/(auth\/(login|me)|catalogue|conversations) (200|404)$/.test(line)));
assert.ok(browser.fixtureRequests.every(x=>x.scope==='UI_FIXTURE'&&x.hasBearer));
for(const call of browser.fixtureRequests.filter(x=>x.method==='POST'))assert.deepEqual(Object.keys(call.body).sort(),call.path.endsWith('/messages')?['text']:['message','packageId']);
checked('Browser/live boundary',{browserGroups:9,fixtureModeWidthMeasurements:24,liveM01AndMissingChatRequests:liveLines.length,fixtureRequests:browser.fixtureRequests.length,realChatAdmin:'NOT RUN; missing owner handler'});
assert.match(await text('checks/pa3/vinh/p07-core.tap'),/# pass 7\n# fail 0\n/);assert.match(await text('checks/pa3/vinh/p07-unit-final.tap'),/# pass 22\n# fail 0\n/);
checked('Unit evidence','P07=7/7; shared G1/G2/P07 regression22/22, no failed/skipped cases.');
const validator=JSON.parse(await text('checks/pa3/vinh/p07-validator.json'));assert.equal(validator.reports.length,10);
for(const report of validator.reports){assert.equal(report.result,'PASS');assert.equal(report.errors,0);assert.equal(report.warnings,0);const raw=await readFile(resolve(out,report.file));assert.equal(hash(raw),report.sha256);
  for(const match of raw.toString().matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g))assert.ok(existsSync(resolve(root,'client/dist'+match[1])),match[1]);
}
const pngs=(await files(out)).filter(path=>/p07-.*\.png$/.test(path));assert.equal(pngs.length,24);for(const path of pngs)assert.equal((await readFile(path)).readUInt32BE(16),Number(path.match(/-(\d+)\.png$/)[1]));
checked('HTML/screenshots','10current DOM reports0errors/0warnings; current-content hashes and dist asset paths match.24PNG widths match names. Functional DOM uses explicit UI fixtures, not integration proof.');
const clientFiles=await files(resolve(root,'client'));
for(const path of clientFiles.filter(p=>p.endsWith('.js')&&!p.includes(resolve(root,'client/dist'))))execFileSync(process.execPath,['--check',path],{cwd:root,stdio:['ignore','pipe','pipe']});
for(const path of (await files(resolve(root,'client/src/features/customer-chat'))).filter(p=>/\.(jsx?|css)$/.test(p))){const body=await readFile(path,'utf8');assert.ok(!/from\s*['"][^'"]*(?:mock\/|fixtures)/.test(body));assert.ok(!body.includes('conv-linh-01'));assert.ok(!body.includes('graduation-premium'));assert.ok(!body.includes('dangerouslySetInnerHTML'));assert.ok(!/url\(\s*['"]?https?:\/\//.test(body));}
checked('Source','JS syntax valid; no fixtures/seed/business IDs embedded in production components, no HTML wrapper, no remote CSS assets or extra API client.');
let links=0;
for(const name of ['README.md','FRONTEND.md','checks/pa3/vinh/p07-report.md','checks/pa3/vinh/p07-review.md','docs/handoffs/vinh.md']){
  let body=await text(name);if(name==='docs/handoffs/vinh.md')body=body.split(anchor)[1];body=body.replace(/```[\s\S]*?```/g,'');for(const match of body.matchAll(/\[[^\]\n]+\]\(([^)\n]+)\)/g)){const href=match[1];if(/^[a-z]+:/i.test(href)||href.startsWith('#'))continue;assert.ok(existsSync(resolve(root,dirname(name),decodeURIComponent(href.split('#')[0]))),name+':'+href);links++;}
}
assert.equal(((await text('FRONTEND.md')).match(/^## \d\. /gm)||[]).length,7);git('diff','--check');checked('Docs/diff',{localLinks:links,FRONTENDSections:7,diffCheck:'exit0'});
const manifest={recordedAtUtc:new Date().toISOString(),baseCommit:base,implementation:'UNCOMMITTED source/build hashes; remote contract is temporary; real G3/Admin integration NOT RUN',checks,files:[]};
for(const path of [...clientFiles,...(await files(out)).filter(p=>/p07-(?:core\.test\.mjs|browser\.mjs|preview\.mjs|verify\.mjs|validate\.py|ui-fixtures\.json|contract-source\.json)$/.test(p))].sort()){const raw=await readFile(path);manifest.files.push({path:relative(root,path).replaceAll('\\','/'),bytes:raw.length,sha256:hash(raw)});}
await writeFile(resolve(out,'p07-manifest.json'),JSON.stringify(manifest,null,2)+'\n');console.log(JSON.stringify({staticGroups:checks.length,result:'PASS',filesHashed:manifest.files.length,liveRequests:liveLines.length,fixtureRequests:browser.fixtureRequests.length,integration:'NOT RUN'}));
