import assert from 'node:assert/strict';
import {test,after} from 'node:test';
import {readFile,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {request} from 'node:http';
import {createMockServer} from '../../../../mock/server.mjs';
import {createState} from '../../../../mock/lib/state.mjs';
import {applyMode} from '../../../../mock/lib/modes.mjs';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url))),out=fileURLToPath(new URL('./',import.meta.url));
const contract=await readFile(resolve(root,'docs/api/02-catalogue.md'),'utf8');
const expected=JSON.parse(contract.match(/HTTP\/1\.1 200 OK\r?\nContent-Type: application\/json; charset=utf-8\r?\n\r?\n([\s\S]*?)\r?\n```/)[1]);
const users=JSON.parse(await readFile(resolve(root,'mock/data/users.json'),'utf8'));
const logs=[],responses=[],results=[];
function call(base,method,path,body,headers={}){
  const bytes=body===undefined?null:Buffer.from(JSON.stringify(body));const started=performance.now();
  return new Promise((ok,no)=>{
    const req=request(new URL(path,base),{method,headers:{...(bytes?{'Content-Type':'application/json','Content-Length':bytes.length}:{}),...headers}},res=>{
      const chunks=[];res.on('data',x=>chunks.push(x));res.on('end',()=>{try{const value={status:res.statusCode,headers:res.headers,body:JSON.parse(Buffer.concat(chunks).toString()),ms:performance.now()-started};responses.push({method,path,status:value.status,ms:value.ms});ok(value);}catch(e){no(e);}});
    });req.setTimeout(15000,()=>req.destroy(Error('timeout')));req.on('error',no);req.end(bytes);
  });
}
async function server(mode,action,state){
  const app=await createMockServer({mode,state,log:line=>logs.push({mode,line})});app.listen(0,'127.0.0.1');await once(app,'listening');
  try{return await action('http://127.0.0.1:'+app.address().port);}finally{await new Promise((ok,no)=>app.close(e=>e?no(e):ok()));}
}
function check(name,fn){test(name,async()=>{try{await fn();results.push({name,result:'PASS'});}catch(e){results.push({name,result:'FAIL',error:e.message});throw e;}});}
function publicUser(user){const {password,...safe}=user;return safe;}
async function startCli(){
  const child=spawn(process.execPath,['mock/server.mjs'],{cwd:root,env:{...process.env,PORT:'0',MOCK_MODE:'normal'},windowsHide:true});
  let buffer='';child.stdout.on('data',x=>{for(const line of x.toString().trim().split(/\r?\n/))if(line)logs.push({mode:'normal-cli',line});});
  const base=await new Promise((ok,no)=>{const timer=setTimeout(()=>{child.kill();no(Error('startup timeout'));},15000);child.stderr.on('data',x=>{buffer+=x;const m=buffer.match(/PORT=(\d+)/);if(m){clearTimeout(timer);ok('http://127.0.0.1:'+m[1]);}});child.once('error',e=>{clearTimeout(timer);no(e);});child.once('exit',code=>{clearTimeout(timer);if(!buffer.includes('PORT='))no(Error('startup exit '+code+buffer));});});
  return {child,base};
}
async function stop(child){if(!child||child.exitCode!==null||child.signalCode!==null)return;const ended=once(child,'exit');child.kill();await ended;}
check('normal HTTP catalogue equals complete committed contract; public/bad Bearer; error envelope/method/query unchanged',async()=>{
  await server('normal',async base=>{
    const response=await call(base,'GET','/api/catalogue',undefined,{Authorization:'Bearer invalid'});assert.equal(response.status,200);assert.deepEqual(response.body,expected);assert.ok(response.ms>=110&&response.ms<10000);
    assert.equal(response.headers['cache-control'],'no-store');assert.match(response.headers['content-type'],/application\/json; charset=utf-8/);
    const query=await call(base,'GET','/api/catalogue?q=tot-nghiep');assert.equal(query.status,400);assert.deepEqual(query.body.error.fieldErrors,{'query.q':'Tham số q không được hỗ trợ.'});
    const wrongMethod=await call(base,'POST','/api/catalogue',{});assert.equal(wrongMethod.status,405);assert.equal(wrongMethod.headers.allow,'GET');
    await writeFile(resolve(out,'catalogue-normal.json'),JSON.stringify(response.body,null,2)+'\n');
  });
});
check('one normalized shared catalogue RAM source, internal price excluded; restart state reads unchanged seed',async()=>{
  const state=await createState();assert.ok(state.catalogue.presentation);assert.ok(state.catalogue.services.every(s=>!Object.hasOwn(s,'packages')));
  assert.equal(state.catalogue.packages.find(p=>p.id==='graduation-premium').price,1800000);assert.equal(state.catalogue.packages.find(p=>p.id==='package-yearbook').price,null);
  state.catalogue.presentation.albums.reverse();
  await server('normal',async base=>{const response=await call(base,'GET','/api/catalogue');assert.deepEqual(response.body.presentation.albums,state.catalogue.presentation.albums);assert.ok(response.body.services.every(s=>s.packages.every(p=>!Object.hasOwn(p,'price'))));},state);
  const fresh=await createState();assert.deepEqual(fresh.catalogue.presentation.albums,expected.presentation.albums);assert.deepEqual(fresh.users,users);
});
check('empty HTTP recursively empties lists and retains video object/scalars; auth unchanged; shared state never mutated',async()=>{
  const state=await createState(),before=structuredClone(state);
  await server('empty',async base=>{
    const response=await call(base,'GET','/api/catalogue');assert.equal(response.status,200);assert.deepEqual(response.body.services,[]);assert.deepEqual(response.body.photos,[]);
    assert.deepEqual(response.body.presentation.slides,[]);assert.deepEqual(response.body.presentation.albums,[]);assert.deepEqual(response.body.presentation.heroVideo.sourcePhotoIds,[]);assert.equal(response.body.presentation.heroVideo.src,expected.presentation.heroVideo.src);
    assert.equal(response.body.presentation.heroVideo.creator,null);assert.equal(response.body.studio.name,expected.studio.name);assert.deepEqual(response.body.studio.processSteps,[]);
    const login=await call(base,'POST','/api/auth/login',{email:users[0].email,password:users[0].password});assert.equal(login.status,200);assert.deepEqual(login.body.user,publicUser(users[0]));
    const me=await call(base,'GET','/api/auth/me',undefined,{Authorization:'Bearer '+login.body.token});assert.deepEqual(me.body,{user:publicUser(users[0])});
    await writeFile(resolve(out,'catalogue-empty.json'),JSON.stringify(response.body,null,2)+'\n');
  },state);
  assert.deepEqual(state,before);
  await server('normal',async base=>{assert.deepEqual((await call(base,'GET','/api/catalogue')).body,expected);},state);
});
check('nested empty projection separately covers album.spreads / spread.pages / page.photoIds and nullable video, without mutating originals (unit)',async()=>{
  const state=await createState(),album=state.catalogue.presentation.albums[0];assert.ok(album);
  const value={album,spread:album.spreads[1],page:album.spreads[1].pages[0],video:null},before=structuredClone(value);
  const empty=applyMode(value,'empty');assert.deepEqual(empty.album.spreads,[]);assert.deepEqual(empty.spread.pages,[]);assert.deepEqual(empty.page.photoIds,[]);assert.equal(empty.video,null);assert.deepEqual(value,before);
});
check('slow HTTP holds full catalogue response for approximately2seconds; auth token still accepted',async()=>{
  await server('slow',async base=>{
    const catalogue=await call(base,'GET','/api/catalogue');assert.equal(catalogue.status,200);assert.deepEqual(catalogue.body,expected);assert.ok(catalogue.ms>=1900&&catalogue.ms<15000);
    const response=await call(base,'GET','/api/auth/me',undefined,{Authorization:'Bearer token-'+users[0].id});assert.equal(response.status,200);assert.deepEqual(response.body.user,publicUser(users[0]));assert.ok(response.ms>=1900);
  });
});
check('error HTTP returns common500 envelope for catalogue/me; login keeps correct200/400/401 semantics',async()=>{
  await server('error',async base=>{
    for(const path of ['/api/catalogue','/api/auth/me']){const response=await call(base,'GET',path);assert.equal(response.status,500);assert.deepEqual(response.body,{error:{code:'MOCK_ERROR',message:'Server giả đang ở chế độ lỗi.',fieldErrors:{}}});}
    assert.equal((await call(base,'POST','/api/auth/login',{email:users[0].email,password:users[0].password})).status,200);
    const missing=await call(base,'POST','/api/auth/login',{});assert.equal(missing.status,400);assert.ok(missing.body.error.fieldErrors.email);
    assert.equal((await call(base,'POST','/api/auth/login',{email:users[0].email,password:'wrong'})).status,401);
  });
});
check('real CLI restart preserves5demo tokens/4roles; no new source/backend or default-port interference',async()=>{
  let first,second;const tokens=[];
  try{
    first=await startCli();for(const user of users){const response=await call(first.base,'POST','/api/auth/login',{email:user.email,password:user.password});assert.equal(response.status,200);assert.deepEqual(response.body.user,publicUser(user));tokens.push(response.body.token);}
    assert.equal(new Set(users.map(u=>u.role)).size,4);await stop(first.child);second=await startCli();
    for(const [i,token] of tokens.entries()){const response=await call(second.base,'GET','/api/auth/me',undefined,{Authorization:'Bearer '+token});assert.equal(response.status,200);assert.deepEqual(response.body.user,publicUser(users[i]));}
    assert.deepEqual((await call(second.base,'GET','/api/catalogue')).body,expected);
  }finally{await stop(first?.child);await stop(second?.child);}
});
check('normal auth still rejects missing/forged tokens and client-supplied roles; uses shared users store',async()=>{
  const state=await createState();
  await server('normal',async base=>{
    assert.equal((await call(base,'GET','/api/auth/me')).status,401);assert.equal((await call(base,'GET','/api/auth/me',undefined,{Authorization:'Bearer forged'})).status,401);
    const forged=await call(base,'POST','/api/auth/login',{email:users[0].email,password:users[0].password,role:'superadmin'});assert.equal(forged.status,400);assert.ok(forged.body.error.fieldErrors.role);
    const user=state.users[0],role=user.role;user.role='staff';try{assert.equal((await call(base,'GET','/api/auth/me',undefined,{Authorization:'Bearer token-'+user.id})).body.user.role,'staff');}finally{user.role=role;}
  },state);
  assert.deepEqual(state.users,users);
});
after(async()=>{
  await writeFile(resolve(out,'http-results.json'),JSON.stringify({recordedAtUtc:new Date().toISOString(),contractCommit:'61b508617b5d5102b662293050bfb77acaad2657',scope:'Real M01 HTTP plus explicitly labelled pure nested-projection unit; no UI/peer fixtures',results,responses,logs,notRun:['M02/M03/full API/peer state integration','Frontend UI/focus/media playback']},null,2)+'\n');
  await writeFile(resolve(out,'http-live.log'),logs.map(x=>x.line).join('\n')+'\n');
});
