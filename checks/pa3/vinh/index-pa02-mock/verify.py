"""Check M2 seed/assets/Changes-only contract edits and unchanged frontend/peer scope."""
from pathlib import Path
from PIL import Image
from datetime import datetime, timezone
import subprocess,hashlib,json,re

root=Path(__file__).resolve().parents[4];out=Path(__file__).parent
initial=json.loads((out/'initial-state.json').read_text(encoding='utf-8'))
allowed={'mock/data/catalogue.json','mock/handlers/catalogue.mjs','mock/README.md','docs/api/02-catalogue.md','docs/api/README.md','docs/handoffs/vinh.md','FRONTEND.md','brief.md','AI-LOG.md'}
checks=[]
def sha(raw):return hashlib.sha256(raw).hexdigest()
def equal(a,b):assert a==b,(a,b)
def git(*args):return subprocess.check_output(['git',*args],cwd=root)
def check(name,action):action();checks.append({'name':name,'result':'PASS'});print('PASS '+name,flush=True)
def example(text):return json.loads(re.search(r'HTTP/1\.1 200 OK\r?\nContent-Type: application/json; charset=utf-8\r?\n\r?\n(\{.*?\})\r?\n```',text,re.S)[1])
committed=git('show',initial['HEAD']+':docs/api/02-catalogue.md').decode('utf-8');expected=example(committed)
def scope():
    equal(git('rev-parse','HEAD').decode().strip(),initial['HEAD']);equal(git('branch','--show-current').decode().strip(),initial['branch']);equal(git('diff','--cached','--name-only').strip(),b'')
    for item in initial['files']:
        if item['path'] not in allowed:equal(sha((root/item['path']).read_bytes()),item['sha256'])
    assert set(git('diff','--name-only').decode().splitlines())<=allowed
    assert all(not p or p.startswith('checks/pa3/vinh/index-pa02-mock/') for p in git('ls-files','--others','--exclude-standard','-z').decode().split('\0'))
    git('diff','--check')
check('HEAD/index/branch and all frontend/dist/assets/auth/core/modes/peer/prior evidence unchanged',scope)
def contracts():
    for name in ['docs/api/02-catalogue.md','docs/api/README.md']:
        before=git('show','HEAD:'+name).decode('utf-8').replace('\r\n','\n')
        after=(root/name).read_bytes().decode('utf-8').replace('\r\n','\n')
        assert after.startswith(before),name
        tail=after[len(before):];assert not tail or all(not line or line.startswith('| 02/12/2026 | Vinh — M01/INDEX-PA02-M2 |') for line in tail.splitlines()),tail
    equal(example((root/'docs/api/02-catalogue.md').read_text(encoding='utf-8')),expected)
    assert 'INDEX-PA02-C1' in committed.split('## Changes')[1]
    assert git('show',initial['HEAD']+':docs/api/02-catalogue.md')
check('Contract genuinely committed first; schema/endpoints/examples preserved; only Changes rows appended',contracts)
def seed():
    data=json.loads((root/'mock/data/catalogue.json').read_text(encoding='utf-8'))
    assert all('packages' not in s for s in data['services'])
    projected={k:v for k,v in data.items() if k!='packages'}
    projected['services']=[{**s,'packages':[p for p in data['packages'] if p['serviceId']==s['id']]} for s in data['services']]
    equal(projected,expected)
    equal(json.loads((out/'catalogue-normal.json').read_text(encoding='utf-8')),expected)
    equal(len(data['photos']),27);equal(len(data['presentation']['slides']),3);equal(len(data['presentation']['albums']),3)
    assert all('price' not in p for p in data['packages'])
    assert 'docs/api' not in (root/'mock/handlers/catalogue.mjs').read_text(encoding='utf-8')
check('Seed one normalized source and real normal HTTP exactly match entire committed example',seed)
missing=[]
def assets():
    old=json.loads((root/'checks/pa3/vinh/index-pa02-contract/asset-inventory.json').read_text(encoding='utf-8'))
    for item in old['assets']:equal(sha((root/item['path']).read_bytes()),item['sha256'])
    for p in expected['photos']:
        equal(Image.open(root/'assets/images'/Path(p['src']).name).size,(p['width'],p['height']))
        if not (root/'client/public'/p['src'].lstrip('/')).exists():missing.append(p['src'])
    video=expected['presentation']['heroVideo'];equal(Image.open(root/'assets/videos'/Path(video['posterSrc']).name).size,(video['posterWidth'],video['posterHeight']))
    assert (root/'assets/videos'/Path(video['src']).name).is_file()
    for key in ['src','posterSrc']:
        if not (root/'client/public'/video[key].lstrip('/')).exists():missing.append(video[key])
    structure=json.loads((root/'checks/pa3/vinh/index-pa02-contract/pa02-structure.json').read_text(encoding='utf-8'))
    files={p['id']:Path(p['src']).name for p in expected['photos']}
    for source,target in zip(structure['albums'],expected['presentation']['albums']):
        equal(source['id'],target['id'])
        for s,t in zip(source['spreads'],target['spreads']):
            for sp,tp in zip(s['pages'],t['pages']):equal([Path(p['src']).name for p in sp['photos']],[files[id] for id in tp['photoIds']])
    equal(len(missing),26)
check('Original assets/hash/dimensions/ordered album pages verified;26 future public copies explicitly pending',assets)
def evidence():
    http=json.loads((out/'http-results.json').read_text(encoding='utf-8'))
    equal(len(http['results']),8);assert all(x['result']=='PASS' for x in http['results']);equal(len(http['responses']),len(http['logs']))
    for row in http['responses']:assert row['ms']>=110
    checker=json.loads((out/'checker-results.json').read_text(encoding='utf-8'))
    assert all(x['code']==0 for x in checker['summary']);equal(len(checker['summary']),2)
    for name,count in [('checker-01-auth.json',9),('checker-02-catalogue.json',2)]:
        x=json.loads((out/name).read_text(encoding='utf-8'));equal(len(x['examples']),count);assert all(e['ok'] for e in x['examples']);equal(x['fails'],0)
    original=root/'tools/contract-check.mjs';source=Path(r'C:/Users/Lenovo/Documents/26_27/HK1/Web/PA03/contract-check.mjs')
    equal(sha(original.read_bytes()),sha(source.read_bytes()))
check('7HTTP tests +1nested unit and original checker9auth+2catalogue; actual request logs consistent',evidence)
if (out/'prompt-record.json').exists():
    def history():
        record=json.loads((out/'prompt-record.json').read_text(encoding='utf-8'))
        for name in ['brief.md','AI-LOG.md','docs/handoffs/vinh.md']:
            row=next(x for x in initial['files'] if x['path']==name);equal(sha((root/name).read_bytes()[:row['bytes']]),row['sha256'])
        brief=(root/'brief.md').read_bytes().decode('utf-8');equal(brief.count('<a id="pa3-m01-index-pa02-m2"></a>'),1)
        entry=brief.split('<a id="pa3-m01-index-pa02-m2"></a>')[1];prompt=entry.split('```text\n',1)[1].split('\n```',1)[0]
        equal(sha(prompt.encode('utf-8')),record['sha256']);equal(len(prompt),record['characters']);assert record['vietnamTimestamp'] in entry
        log=(root/'AI-LOG.md').read_text(encoding='utf-8');equal(log.count('<a id="pa3-m01-index-pa02-m2"></a>'),1);assert log.index('## PA#3')<log.index('<a id="pa3-m01-index-pa02-m2"></a>')
    check('Verbatim prompt with real Vietnam timestamp and prior logs/handoff byte-prefix retained',history)
(out/'verification.json').write_text(json.dumps({'recordedAtUtc':datetime.now(timezone.utc).isoformat(),'contractCommit':initial['HEAD'],'checks':checks,'futurePublicAssetCopies':missing,'scope':'M01 mock stage; not UI/full peer integration','notRun':['Frontend/build/browser/HTML/focus/media playback','M02/M03/full index coverage']},indent=2)+'\n',encoding='utf-8')
print('Verified',len(checks),'groups; pending public asset copies',len(missing))
