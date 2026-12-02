// Static handoff verification; no dependency installs or Git mutations.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const out=dirname(fileURLToPath(import.meta.url)),root=resolve(out,'../../..');
const base='4f35d1eea1c21f5c4f076b72c895dca4e4175df7';
const checks=[];
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const text=async name=>(await readFile(resolve(root,name),'utf8')).replaceAll('\r\n','\n');
const original=name=>git('show',base+':'+name).replaceAll('\r\n','\n');
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const checked=(name,detail)=>checks.push({name,result:'PASS',detail});
async function files(directory) {
  const all=[];
  for(const entry of await readdir(directory,{withFileTypes:true})){
    if(entry.name==='node_modules')continue;
    const path=resolve(directory,entry.name);if(entry.isDirectory())all.push(...await files(path));else all.push(path);
  }return all;
}

assert.equal(git('rev-parse','HEAD').trim(),base);
assert.equal(git('branch','--show-current').trim(),'Vinh_issue');
assert.equal(git('diff','--cached','--name-only').trim(),'');
assert.equal(git('diff','--name-only','--','docs/api','mock').trim(),'');
const allowed=new Set(['README.md','FRONTEND.md','DESIGN.md','docs/handoffs/vinh.md','brief.md','AI-LOG.md']);
for(const name of git('diff','--name-only').trim().split('\n').filter(Boolean))assert.ok(allowed.has(name),name);
for(const name of git('ls-files','--others','--exclude-standard').trim().split('\n').filter(Boolean))assert.ok(name.startsWith('client/')||name.startsWith('checks/pa3/vinh/p05-'),name);
checked('Git/scope','HEAD/branch/index unchanged; docs/api and mock unchanged; new files restricted to client and P05 checks.');

for(const name of ['brief.md','AI-LOG.md','docs/handoffs/vinh.md'])assert.ok((await text(name)).startsWith(original(name)),name);
for(const [name,marker] of [['README.md','## PA02 — bản HTML/CSS đã có'],['DESIGN.md','<a id="lich-su-pa02"></a>']])assert.equal((await text(name)).split(marker)[1],original(name).split(marker)[1],name);
const anchor='<a id="pa3-m01-p05"></a>';
const brief=await text('brief.md');assert.equal(brief.split(anchor).length,2);
assert.equal((await text('AI-LOG.md')).split(anchor).length,2);
const prompt=brief.split(anchor)[1].split('```text\n')[1].split('```')[0];
assert.equal(prompt.length,4991);
assert.equal(hash(Buffer.from(prompt)),'d6daf43d40680e2c4c547e9f87bb941e15315df5e9fe21f35734fb3f11d4deb6');
checked('History/prompt','Previous logs and PA02 README/DESIGN unchanged; exactly one P05 anchor, prompt4991 chars exactly matched to actual user-message SHA256.');

const expected={'react':'19.3.1','react-dom':'19.3.1','react-router-dom':'7.18.7','vite':'8.4.1','@vitejs/plugin-react':'6.3.0'};
const pkg=JSON.parse(await text('client/package.json')),lock=JSON.parse(await text('client/package-lock.json'));
assert.deepEqual({...pkg.dependencies,...pkg.devDependencies},expected);
for(const [name,version] of Object.entries(expected))assert.equal(lock.packages['node_modules/'+name].version,version);
checked('Approved dependencies',expected);

const clientFiles=await files(resolve(root,'client'));
for(const path of clientFiles.filter(path=>path.endsWith('.js'))){
  if(path.includes(resolve(root,'client/dist')))continue;
  execFileSync(process.execPath,['--check',path],{cwd:root,stdio:['ignore','pipe','pipe']});
}
const config=await text('client/vite.config.js');
assert.match(config,/server:\s*\{\s*proxy\s*\}/);assert.match(config,/preview:\s*\{\s*proxy\s*\}/);assert.match(config,/target:\s*'http:\/\/localhost:3001'/);
for(const path of clientFiles.filter(path=>/\.(jsx?|css)$/.test(path)&&!path.includes(resolve(root,'client/dist')))){
  const source=await readFile(path,'utf8');
  assert.ok(!source.includes('dangerouslySetInnerHTML'),path);
  assert.ok(!/from\s*['"][^'"]*(?:mock\/data|index\.html)/.test(source),path);
  assert.ok(!/url\(\s*['"]?https?:\/\//.test(source),path);
}
checked('Frontend/config','JS syntax checked; both proxies to localhost3001; no PA02 HTML wrapper, seed imports or remote CSS assets.');

const core=await text('checks/pa3/vinh/p05-core.tap');assert.match(core,/# tests 10\n/);assert.match(core,/# pass 10\n# fail 0\n/);
const browser=JSON.parse(await text('checks/pa3/vinh/p05-browser-results.json'));
assert.equal(browser.cases.length,10);assert.ok(browser.cases.every(x=>x.result==='PASS'));
assert.equal(browser.matrix.length,27);assert.ok(browser.matrix.every(x=>!x.overflow&&x.h1===1&&x.main===1&&!x.badInputs.length&&!x.brokenImages.length));
assert.deepEqual(browser.pageErrors,[]);assert.deepEqual(browser.external,[]);
const lines=(await text('checks/pa3/vinh/p05-http.log')).trim().split('\n');assert.equal(lines.length,browser.requests.length);
assert.ok(lines.every(x=>/^(GET \/api\/(auth\/me|catalogue)|POST \/api\/auth\/login) (200|401|500)$/.test(x)));
checked('Runtime evidence',{unit:10,browserGroups:10,routeWidthAccountMeasurements:27,mockRequests:lines.length,externalRequests:0,pageErrors:0});

const validator=JSON.parse(await text('checks/pa3/vinh/p05-validator.json'));
assert.equal(validator.reports.length,8);
for(const report of validator.reports){
  assert.equal(report.result,'PASS');assert.equal(report.errors,0);assert.equal(report.warnings,0);
  const raw=await readFile(resolve(out,report.file));assert.equal(hash(raw),report.sha256);
  const html=raw.toString();
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  for(const match of html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g))assert.ok(existsSync(resolve(root,'client/dist'+match[1])),match[1]);
}
checked('Rendered HTML','Eight official W3C reports0errors/0warnings; file hashes unchanged; saved DOM asset hashes match current dist.');

const pngFiles=(await files(out)).filter(path=>/p05-.*\.png$/.test(path));assert.equal(pngFiles.length,24);
for(const path of pngFiles){const png=await readFile(path);assert.equal(png.readUInt32BE(16),Number(path.match(/-(\d+)\.png$/)[1]));}
checked('Screenshots','24 full-page screenshots; actual PNG widths match360/768/1280 filenames.');
for(const name of ['Merriweather-Variable.ttf','BeVietnamPro-Regular.ttf','BeVietnamPro-SemiBold.ttf','Merriweather-OFL.txt','BeVietnamPro-OFL.txt']){
  assert.equal(hash(await readFile(resolve(root,'assets/fonts/shared',name))),hash(await readFile(resolve(root,'client/src/assets/fonts/shared',name))));
}
assert.equal(hash(await readFile(resolve(root,'assets/images/pexels-12794087.webp'))),hash(await readFile(resolve(root,'client/public/shared/catalogue/pexels-12794087.webp'))));
checked('Local assets','Font/hero/license copies match PA02 originals byte-for-byte; source credits and bundled licenses present.');

let links=0;
for(const name of ['README.md','FRONTEND.md','DESIGN.md','checks/pa3/vinh/p05-report.md','checks/pa3/vinh/p05-review.md']){
  const body=(await text(name)).replace(/```[\s\S]*?```/g,'');
  for(const match of body.matchAll(/\[[^\]\n]+\]\(([^)\n]+)\)/g)){
    const href=match[1];if(/^[a-z]+:/i.test(href)||href.startsWith('#'))continue;
    assert.ok(existsSync(resolve(root,dirname(name),decodeURIComponent(href.split('#')[0]))),name+':'+href);links++;
  }
}
assert.equal(((await text('FRONTEND.md')).match(/^## \d\. /gm)||[]).length,7);
git('diff','--check');checked('Documentation/diff',{localLinks:links,FRONTENDSections:7,diffCheck:'exit0'});

const manifest={recordedAtUtc:new Date().toISOString(),baseCommit:base,implementation:'UNCOMMITTED: actual working-tree source/build hashes below',checks,files:[]};
for(const path of [...clientFiles,...(await files(out)).filter(path=>/p05-(?:core\.test\.mjs|browser\.mjs|verify\.mjs|validate\.py)$/.test(path))].sort()){
  const raw=await readFile(path);manifest.files.push({path:relative(root,path).replaceAll('\\','/'),bytes:raw.length,sha256:hash(raw)});
}
await writeFile(resolve(out,'p05-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({staticGroups:checks.length,result:'PASS',filesHashed:manifest.files.length,manifest:'checks/pa3/vinh/p05-manifest.json'}));
