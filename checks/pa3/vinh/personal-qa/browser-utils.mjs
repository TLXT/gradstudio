import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url)));
const require=createRequire(import.meta.url);
const {chromium}=require('C:/Users/Lenovo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
export const wait=ms=>new Promise(done=>setTimeout(done,ms));
export async function using(action,{headless=true}={}){
 let mock,browser,base,mockBase,port;const children=[],logs=[],external=[],pageErrors=[];
 async function stop(child){if(!child||child.exitCode!==null||child.signalCode!==null)return;const ended=once(child,'exit');child.kill();await ended;}
 async function start(args,env,match,onLine){
  const child=spawn(process.execPath,args,{cwd:root,env:{...process.env,...env},windowsHide:true});children.push(child);
  await new Promise((ok,no)=>{let output='';const timer=setTimeout(()=>{child.kill();no(Error('startup timeout'+output));},15000);const receive=data=>{output+=data;onLine?.(data.toString());if(match.test(output)){clearTimeout(timer);ok();}};child.stderr.on('data',receive);child.stdout.on('data',receive);child.once('error',no);child.once('exit',code=>{clearTimeout(timer);if(!match.test(output))no(Error('startup'+code+output));});});return child;
 }
 async function restart(mode='normal'){
  await stop(mock);mock=await start(['mock/server.mjs'],{PORT:String(port||0),MOCK_MODE:mode},/GradStudio mock listening/,text=>{const p=text.match(/PORT=(\d+)/);if(p){port=Number(p[1]);mockBase='http://127.0.0.1:'+port;}for(const line of text.split(/\r?\n/))if(/^[A-Z]+ \//.test(line))logs.push({mode,line});});
 }
 async function context(options={}){
  const ctx=await browser.newContext({viewport:{width:1280,height:850},locale:'vi-VN',reducedMotion:'reduce',...options});ctx.setDefaultTimeout(12000);ctx.setDefaultNavigationTimeout(15000);
  await ctx.route('**/*',route=>{const url=new URL(route.request().url());if(url.protocol==='file:'||['127.0.0.1','localhost'].includes(url.hostname))return route.continue();external.push(url.href);return route.abort();});
  ctx.on('page',page=>{page.on('pageerror',error=>pageErrors.push(error.message));page.on('console',message=>{if(message.type()==='error'&&/React Router|TypeError|Invalid hook|Maximum update/.test(message.text()))pageErrors.push(message.text());});});return ctx;
 }
 try{await restart();await start(['checks/pa3/vinh/p08-preview.mjs'],{P08_MOCK_BASE:mockBase},/P08 preview listening/,text=>{const p=text.match(/PORT=(\d+)/);if(p)base='http://127.0.0.1:'+p[1];});browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless});await action({base,browser,context,restart,logs,external,pageErrors});}
 finally{await browser?.close();for(const child of children.reverse())await stop(child);}
}
