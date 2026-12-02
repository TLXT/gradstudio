// Original assignment checker, restricted to M01 examples on one fresh server.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('../../../../',import.meta.url))),out=fileURLToPath(new URL('./',import.meta.url));
const child=spawn(process.execPath,['mock/server.mjs'],{cwd:root,env:{...process.env,MOCK_MODE:'normal',PORT:'0'},windowsHide:true});
const logs=[],summary=[];let base;
child.stdout.on('data',x=>logs.push(x.toString()));
try{
  base=await new Promise((ok,no)=>{
    let buffer='';const timer=setTimeout(()=>{child.kill();no(Error('Mock startup timeout'));},10000);
    child.stderr.on('data',x=>{buffer+=x;const m=buffer.match(/PORT=(\d+)/);if(m){clearTimeout(timer);ok('http://127.0.0.1:'+m[1]);}});
    child.once('error',e=>{clearTimeout(timer);no(e);});child.once('exit',code=>{clearTimeout(timer);if(!buffer.includes('PORT='))no(Error('Startup exit'+code+buffer));});
  });
  for(const file of ['01-auth.md','02-catalogue.md']){
    const output=resolve(out,'checker-'+file.replace('.md','.json'));
    const args=['tools/contract-check.mjs','--base',base,'--repo','.', '--only',file,'--strict-values','--json',output];
    const check=spawn(process.execPath,args,{cwd:root,windowsHide:true});let stdout='',stderr='';
    check.stdout.on('data',x=>stdout+=x);check.stderr.on('data',x=>stderr+=x);
    const [code,signal]=await once(check,'exit');summary.push({file,code,signal,node:process.version,command:[process.execPath,...args],stdout,stderr});
    console.log(file,'exit',code,signal||'');await writeFile(resolve(out,'checker-'+file.replace('.md','.txt')),stdout+stderr);
    if(code!==0)process.exitCode=1;
  }
}catch(e){console.error(e.stack);process.exitCode=1;}
finally{
  if(child.exitCode===null&&child.signalCode===null){const ended=once(child,'exit');child.kill();await ended;}
  await writeFile(resolve(out,'checker-results.json'),JSON.stringify({recordedAtUtc:new Date().toISOString(),contractCommit:'61b508617b5d5102b662293050bfb77acaad2657',base,scope:'M01 only; README has no HTTP example; auth then catalogue share same freshly-started normal mock, no restart between files; --only skips global coverage',summary,notRun:['Full index21endpoints/M02/M03; actual handlers unavailable']},null,2)+'\n');
  await writeFile(resolve(out,'checker-live.log'),logs.join(''));
}
