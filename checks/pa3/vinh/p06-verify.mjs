import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const out=dirname(fileURLToPath(import.meta.url)),root=resolve(out,'../../..');
const base='590a36dda159b1d044461b479c3dafdae84c6f8e',checks=[];
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const text=async name=>(await readFile(resolve(root,name),'utf8')).replaceAll('\r\n','\n');
const original=name=>git('show',base+':'+name).replaceAll('\r\n','\n');
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const checked=(name,detail)=>checks.push({name,result:'PASS',detail});
async function files(directory){const all=[];for(const item of await readdir(directory,{withFileTypes:true})){if(item.name==='node_modules')continue;const p=resolve(directory,item.name);if(item.isDirectory())all.push(...await files(p));else all.push(p);}return all;}
assert.equal(git('rev-parse','HEAD').trim(),base);assert.equal(git('branch','--show-current').trim(),'Vinh_issue');assert.equal(git('diff','--cached','--name-only').trim(),'');
assert.equal(git('diff','--name-only','--','docs/api','mock','client/package.json','client/package-lock.json','client/src/auth','client/src/api','client/src/app','client/src/styles').trim(),'');
const rootDocs=new Set(['README.md','FRONTEND.md','brief.md','AI-LOG.md','docs/handoffs/vinh.md']);
const allowed=p=>rootDocs.has(p)||p.startsWith('client/src/features/catalogue/')||p.startsWith('client/dist/')||p.startsWith('client/public/shared/catalogue/')||p==='client/public/shared/ASSET-SOURCES.md'||p.startsWith('checks/pa3/vinh/p06-');
for(const p of [...git('diff','--name-only').trim().split('\n'),...git('ls-files','--others','--exclude-standard').trim().split('\n')].filter(Boolean))assert.ok(allowed(p),p);
checked('Git/scope','HEAD/branch/index unchanged; no API/mock/dependency/shared auth/router/CSS changes; source limited to catalogue/local assets/build/docs/P06 checks.');
for(const p of ['brief.md','AI-LOG.md','docs/handoffs/vinh.md'])assert.ok((await text(p)).startsWith(original(p)),p);
const marker='## PA02 — bản HTML/CSS đã có';assert.equal((await text('README.md')).split(marker)[1],original('README.md').split(marker)[1]);
const anchor='<a id="pa3-m01-p06"></a>';
const brief=await text('brief.md');assert.equal(brief.split(anchor).length,2);assert.equal((await text('AI-LOG.md')).split(anchor).length,2);
const prompt=brief.split(anchor)[1].split('```text\n')[1].split('```')[0];
assert.equal(prompt.length,4399);assert.equal(hash(Buffer.from(prompt)),'b3d534d771a97f147614c9868e02244e0bcde835eab5e4af88e8b5c06c9f7ce1');
assert.ok(brief.split(anchor)[1].includes('2026-12-02T12:00:36.019+07:00'));
checked('History/prompt','Previous root logs/handoff/PA02 README preserved; one P06 message entry,4399 chars exactly matches original-message hash and VN timestamp.');
const browser=JSON.parse(await text('checks/pa3/vinh/p06-browser-results.json'));
assert.equal(browser.cases.length,8);assert.ok(browser.cases.every(x=>x.result==='PASS'));assert.equal(browser.matrix.length,12);
for(const mode of ['normal','slow','error','empty'])for(const width of [360,768,1280]){
  const row=browser.matrix.find(x=>x.mode===mode&&x.width===width);assert.ok(row,mode+width);assert.ok(!row.overflow&&row.h1===1&&row.main===1&&!row.badInputs.length&&!row.brokenImages.length);
  if(width===360)assert.deepEqual(row.smallTargets,[]);
}
assert.deepEqual(browser.pageErrors,[]);assert.deepEqual(browser.external,[]);
const lines=(await text('checks/pa3/vinh/p06-http.log')).trim().split('\n');assert.equal(lines.length,browser.requests.length);
assert.ok(lines.every(x=>/^(GET \/api\/(auth\/me|catalogue)|POST \/api\/auth\/login) (200|401|500)$/.test(x)));
assert.match(await text('checks/pa3/vinh/p06-core.tap'),/# pass 5\n# fail 0\n/);assert.match(await text('checks/pa3/vinh/p06-g2-regression.tap'),/# pass 10\n# fail 0\n/);
checked('Runtime evidence',{catalogueUnit:5,G2Unit:10,browserGroups:8,modeWidthMeasurements:12,mockRequests:lines.length,fixtures:browser.fixtures});
const validator=JSON.parse(await text('checks/pa3/vinh/p06-validator.json'));assert.equal(validator.reports.length,4);
for(const report of validator.reports){assert.equal(report.result,'PASS');assert.equal(report.errors,0);assert.equal(report.warnings,0);const raw=await readFile(resolve(out,report.file));assert.equal(hash(raw),report.sha256);
  for(const match of raw.toString().matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g))assert.ok(existsSync(resolve(root,'client/dist'+match[1])),match[1]);
}
checked('Rendered HTML','Four current normal/error/empty/nested-empty Nu reports0errors/0warnings, content hashes and dist assets match.');
const contract=await text('docs/api/02-catalogue.md');
const response=[...contract.matchAll(/```http\n([\s\S]*?)\n```/g)].map(x=>x[1]).find(x=>x.startsWith('HTTP/1.1 200'));
const data=JSON.parse(response.split('\n\n').slice(1).join('\n\n'));
for(const photo of data.photos){const target=resolve(root,'client/public'+photo.src);assert.equal(hash(await readFile(target)),hash(await readFile(resolve(root,'assets/images',photo.src.split('/').at(-1)))));assert.equal(hash(await readFile(target)),hash(await readFile(resolve(root,'client/dist'+photo.src))));}
checked('Asset provenance','Three photo copies match PA02 originals and final dist byte-for-byte; API carries metadata, credit links/Pexels license documented.');
const clientFiles=await files(resolve(root,'client'));
for(const p of clientFiles.filter(p=>p.endsWith('.js')&&!p.includes(resolve(root,'client/dist'))))execFileSync(process.execPath,['--check',p],{cwd:root,stdio:['ignore','pipe','pipe']});
for(const p of (await files(resolve(root,'client/src/features/catalogue'))).filter(x=>/\.(jsx?|css)$/.test(x))){const source=await readFile(p,'utf8');assert.ok(!/from\s*['"][^'"]*mock\/data/.test(source));assert.ok(!source.includes('dangerouslySetInnerHTML'));assert.ok(!/url\(\s*['"]?https?:\/\//.test(source));}
const contrast=JSON.parse(await text('checks/pa3/vinh/p06-contrast.json'));assert.ok(contrast.every(x=>x.contrast>=4.5));
checked('Source/contrast','JS syntax valid; no business seed imports/HTML wrapper/remote CSS asset; actual computed price/credit/label contrast>=4.5.');
const pngs=(await files(out)).filter(p=>/p06-.*\.png$/.test(p));assert.equal(pngs.length,13);
for(const p of pngs){const match=p.match(/-(360|768|1280)\.png$/);if(match)assert.equal((await readFile(p)).readUInt32BE(16),Number(match[1]));}
checked('Screenshots','13 actual captures; all width-labelled PNG dimensions agree with names.');
let links=0;
for(const name of ['README.md','FRONTEND.md','checks/pa3/vinh/p06-plan.md','checks/pa3/vinh/p06-report.md','checks/pa3/vinh/p06-review.md','docs/handoffs/vinh.md']){
  let content=await text(name);if(name==='docs/handoffs/vinh.md')content=content.split(anchor)[1];content=content.replace(/```[\s\S]*?```/g,'');
  for(const match of content.matchAll(/\[[^\]\n]+\]\(([^)\n]+)\)/g)){const href=match[1];if(/^[a-z]+:/i.test(href)||href.startsWith('#'))continue;assert.ok(existsSync(resolve(root,dirname(name),decodeURIComponent(href.split('#')[0]))),name+':'+href);links++;}
}
assert.equal(((await text('FRONTEND.md')).match(/^## \d\. /gm)||[]).length,7);git('diff','--check');checked('Docs/diff',{localLinks:links,FRONTENDSections:7,diffCheck:'exit0'});
const manifest={recordedAtUtc:new Date().toISOString(),baseCommit:base,implementation:'UNCOMMITTED; actual working-tree source/build hashes',checks,files:[]};
for(const p of [...clientFiles,...(await files(out)).filter(x=>/p06-(core\.test\.mjs|browser\.mjs|verify\.mjs|validate\.py)$/.test(x))].sort()){const raw=await readFile(p);manifest.files.push({path:relative(root,p).replaceAll('\\','/'),bytes:raw.length,sha256:hash(raw)});}
await writeFile(resolve(out,'p06-manifest.json'),JSON.stringify(manifest,null,2)+'\n');console.log(JSON.stringify({staticGroups:checks.length,result:'PASS',filesHashed:manifest.files.length,mockRequests:lines.length}));
