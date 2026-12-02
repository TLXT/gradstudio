import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApiClient, ApiError } from '../../../client/src/api/client.js';
import { createSession } from '../../../client/src/auth/session.js';
import { validateLogin } from '../../../client/src/auth/validation.js';
import { safeReturnTo, roleHome } from '../../../client/src/app/navigation.js';

const response = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const user = { id:'customer-linh', name:'Linh', email:'linh@gradstudio.test', role:'customer' };
function storage(initial=null) {
  let value=initial; return { getItem:()=>value, setItem:(_key,v)=>{value=v;}, removeItem:()=>{value=null;}, value:()=>value };
}
const errorBody = (code='UNAUTHENTICATED') => ({ error:{ code, message:'Lỗi thử nghiệm', fieldErrors:{ email:'Email không hợp lệ.' }, conflicts:[{reason:'Bận'}] } });

test('API: Bearer, one request, error metadata and AbortSignal', async () => {
  const calls=[]; let unauthorized=0;
  const api=createApiClient({fetchImpl:async (path,options)=>{ calls.push({path,options});return response(400,errorBody('VALIDATION_ERROR')); }});
  api.setAuthHandlers({getToken:()=> 'opaque-token',onUnauthorized:()=>{unauthorized++;}});
  const controller=new AbortController();
  await assert.rejects(api.request('/api/example',{method:'POST',body:{value:1},signal:controller.signal}),e=>e instanceof ApiError && e.status===400 && e.fieldErrors.email && e.conflicts[0].reason==='Bận' && e.body.fieldErrors===e.fieldErrors);
  assert.equal(calls.length,1); assert.equal(calls[0].options.headers.get('Authorization'),'Bearer opaque-token');
  assert.equal(calls[0].options.signal,controller.signal);assert.equal(unauthorized,0);
});
test('API: 401 authenticated invalidates, public login does not; network and abort differ',async()=>{
  let token;const api=createApiClient({fetchImpl:async()=>response(401,errorBody())});
  api.setAuthHandlers({getToken:()=> 'old',onUnauthorized:used=>{token=used;}});
  await assert.rejects(api.request('/api/auth/login',{auth:false}),e=>e.status===401);assert.equal(token,undefined);
  await assert.rejects(api.request('/api/auth/me'),e=>e.status===401);assert.equal(token,'old');
  const offline=createApiClient({fetchImpl:async()=>{throw new TypeError('offline');}});
  await assert.rejects(offline.request('/api/catalogue'),e=>e.status===0&&e.code==='NETWORK_ERROR');
  const aborted=createApiClient({fetchImpl:async()=>{throw new DOMException('aborted','AbortError');}});
  await assert.rejects(aborted.request('/api/catalogue'),e=>e.name==='AbortError');
});
test('API refuses external/escaped paths and never sends request',async()=>{
  let count=0;const api=createApiClient({fetchImpl:()=>{count++;}});
  for(const path of ['https://evil.test/api','//evil.test/api','/admin','/api/../admin','/api/%2e%2e/admin','/api/\\evil'])await assert.rejects(api.request(path));
  assert.equal(count,0);
});
test('session restores through /me; 500/network retains token and Retry succeeds',async()=>{
  const saved=storage('saved-token');let fail=true;const calls=[];
  const api=createApiClient({fetchImpl:async (path,options)=>{calls.push(options.headers.get('Authorization'));return fail?response(500,errorBody('MOCK_ERROR')):response(200,{user});}});
  const session=createSession(api,saved);await session.initialize();
  assert.equal(session.getSnapshot().status,'error');assert.equal(saved.value(),'saved-token');
  fail=false;await session.retry();assert.equal(session.getSnapshot().status,'authenticated');assert.equal(session.getSnapshot().user.role,'customer');
  assert.deepEqual(calls,['Bearer saved-token','Bearer saved-token']);session.dispose();
});
test('session 401 clears token, logout clears context and draft user data',async()=>{
  const saved=storage('bad-token');const api=createApiClient({fetchImpl:async()=>response(401,errorBody())});
  const session=createSession(api,saved);await session.initialize();assert.equal(session.getSnapshot().status,'anonymous');assert.equal(saved.value(),null);
  session.logout();assert.equal(session.getSnapshot().user,null);assert.equal(session.getSnapshot().token,null);session.dispose();
});
test('session ignores stale restore response after logout',async()=>{
  let finish;const saved=storage('saved');const api=createApiClient({fetchImpl:()=>new Promise(resolve=>{finish=resolve;})});const session=createSession(api,saved);
  const pending=session.initialize();session.logout();finish(response(200,{user}));await pending;
  assert.equal(session.getSnapshot().status,'anonymous');assert.equal(session.getSnapshot().user,null);session.dispose();
});
test('session login uses API role; late old-token 401 cannot clear new token',async()=>{
  let finish;const saved=storage('old');let on=true;
  const api=createApiClient({fetchImpl:async (path)=>{if(path==='/api/auth/login')return response(200,{token:'new',user});if(on)return response(200,{user});return new Promise(resolve=>{finish=resolve;});}});
  const session=createSession(api,saved);await session.initialize();on=false;const old=api.request('/api/auth/me').catch(e=>e);
  await session.login({email:user.email,password:'password'});finish(response(401,errorBody()));await old;
  assert.equal(session.getSnapshot().token,'new');assert.equal(session.getSnapshot().user.role,'customer');assert.equal(saved.value(),'new');session.dispose();
});
test('validation matches contract, Unicode count, normalized email and exact password',()=>{
  assert.deepEqual(Object.keys(validateLogin({email:'',password:''})),['email','password']);
  assert.deepEqual(validateLogin({email:' LINH@GRADSTUDIO.TEST ',password:' '.repeat(128)}),{});
  assert.deepEqual(validateLogin({email:user.email,password:'😀'.repeat(128)}),{});
  assert.ok(validateLogin({email:user.email,password:'😀'.repeat(129)}).password);
  assert.ok(validateLogin({email:'invalid',password:'x'}).email);
});
test('late 401 from previous session cannot clear same-account stable token after relogin',async()=>{
  let finish;let pending=false;const saved=storage('token-customer-linh');
  const api=createApiClient({fetchImpl:async path=>{
    if(path==='/api/auth/login')return response(200,{token:'token-customer-linh',user});
    if(pending)return new Promise(resolve=>{finish=resolve;});return response(200,{user});
  }});
  const session=createSession(api,saved);await session.initialize();pending=true;
  const old=api.request('/api/auth/me').catch(e=>e);session.logout();
  await session.login({email:user.email,password:'linh-demo'});finish(response(401,errorBody()));await old;
  assert.equal(session.getSnapshot().status,'authenticated');assert.equal(saved.value(),'token-customer-linh');session.dispose();
});
test('safe returnTo only registered internal route; role guard decides Forbidden',()=>{
  for(const value of ['https://evil.test','//evil.test','/\\evil','/%2f%2fevil','/sign-in','/unknown','/admin/../sign-in','/api/auth/me',null,{},'/customer#bad\\'])assert.equal(safeReturnTo(value),null,String(value));
  assert.equal(safeReturnTo('/admin?view=mine#top'),'/admin?view=mine#top');
  assert.equal(safeReturnTo('/customer'),'/customer');
  assert.equal(roleHome('staff'),'/staff');assert.equal(roleHome('fake'),'/forbidden');
});
