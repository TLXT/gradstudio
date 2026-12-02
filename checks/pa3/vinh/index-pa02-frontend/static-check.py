"""Verify scope and history against the initial clean484-file snapshot; read-only Git."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib, json, re, subprocess
root=Path(__file__).resolve().parents[4]; out=Path(__file__).resolve().parent
def sha(raw):return hashlib.sha256(raw).hexdigest()
def git(*args):return subprocess.check_output(['git',*args],cwd=root).decode('utf-8').strip()
snapshot=json.loads((out/'initial-state.json').read_text(encoding='utf-8'))
baseline={x['path']:x for x in snapshot['files']}
owned={
 'README.md','DESIGN.md','FRONTEND.md','docs/design/services-pa03.md','docs/handoffs/vinh.md','brief.md','AI-LOG.md',
 'client/src/app/layouts/AppLayout.jsx','client/src/app/useRouteFocus.js','client/src/features/catalogue/CataloguePage.jsx',
 'client/src/features/catalogue/ServiceCards.jsx','client/src/features/catalogue/model.js','client/src/features/customer-chat/ChatPage.jsx',
 'client/src/features/customer-chat/OpeningForms.jsx','client/src/features/customer-chat/InlineCustomerChat.jsx',
 'client/src/features/customer-chat/MessageComposer.jsx','client/src/features/customer-chat/ProposalDecision.jsx',
 'client/src/features/customer-chat/ProposalSummary.jsx','client/public/shared/ASSET-SOURCES.md'}
def permitted(name):return name in owned or name.startswith(('client/src/features/catalogue/services/','client/dist/','client/public/shared/catalogue/','checks/pa3/vinh/index-pa02-frontend/'))
results=[]
def passed(name,detail):results.append({'name':name,'result':'PASS','detail':detail})
assert git('rev-parse','HEAD')==snapshot['HEAD']
assert git('branch','--show-current')==snapshot['branch']
assert subprocess.run(['git','diff','--cached','--quiet'],cwd=root).returncode==0
for commit in [snapshot['contractCommit'],snapshot['mockCommit']]:
 assert subprocess.run(['git','merge-base','--is-ancestor',commit,'HEAD'],cwd=root).returncode==0
assert 'INDEX-PA02-C1' in git('show',snapshot['contractCommit']+':docs/api/02-catalogue.md')
assert 'presentation' in git('show',snapshot['mockCommit']+':mock/data/catalogue.json')
passed('HEAD/branch/staging and committed contract-before-mock-before-current-consumer',snapshot['HEAD'])
changed=[]
for name,item in baseline.items():
 p=root/name
 if not p.exists() or sha(p.read_bytes())!=item['sha256']:
  assert permitted(name), 'Unexpected baseline mutation: '+name
  changed.append(name)
new=git('ls-files','--others','--exclude-standard','-z').split('\0')
new=[n for n in new if n]
assert all(permitted(n) for n in new),[n for n in new if not permitted(n)]
assert not any(x.startswith(('docs/api/','mock/','assets/','css/','js/')) for x in changed+new)
passed('All484baseline files checked; only authorized frontend/docs/evidence/build changed',{'changedTracked':len(changed),'untracked':len(new),'contractMockPA02OldEvidenceUnchanged':True})
for name in ['brief.md','AI-LOG.md','docs/handoffs/vinh.md','client/public/shared/ASSET-SOURCES.md']:
 before=baseline[name];assert sha((root/name).read_bytes()[:before['bytes']])==before['sha256'],name+' prior bytes lost'
source=json.loads((out/'prompt-source.json').read_text(encoding='utf-8'))
record=json.loads((out/'prompt-record.json').read_text(encoding='utf-8'))
brief=(root/'brief.md').read_bytes()[baseline['brief.md']['bytes']:].decode('utf-8')
assert brief.count('<a id="pa3-m01-index-pa02-f3">')==1
assert source['text'] in brief
assert brief.split('```text\n',1)[1].rsplit('\n```',1)[0]==source['text']
assert sha(source['text'].encode())==record['sha256']
assert record['timestampVietnam']=='2026-12-02T14:02:21.786+07:00'
for name in ['DESIGN.md','README.md']:
 old=git('show',snapshot['HEAD']+':'+name).replace('\r\n','\n')
 current=(root/name).read_text(encoding='utf-8')
 marker='<a id="lich-su-pa02"></a>' if name=='DESIGN.md' else '## PA02'
 if marker in old:assert old.split(marker,1)[1].strip()==current.split(marker,1)[1].strip(),name+' history changed'
passed('Old log/handoff/credits byte prefixes and PA02 design/history retained; one exact3107-char prompt',record)
doc=(root/'docs/api/02-catalogue.md').read_text(encoding='utf-8')
data=json.loads(re.search(r'HTTP/1\.1 200 OK\nContent-Type: application/json; charset=utf-8\n\n([\s\S]*?)\n```',doc).group(1))
inventory=json.loads((root/'checks/pa3/vinh/index-pa02-contract/asset-inventory.json').read_text(encoding='utf-8'))
original={x['path']:x for x in inventory['assets']}
paths=[x['src'] for x in data['photos']]+[data['presentation']['heroVideo'][k] for k in ['src','posterSrc']]
assert len(paths)==29
for path in paths:
 name=Path(path).name
 origin=('assets/videos/' if path.endswith(('.mp4','.jpg')) else 'assets/images/')+name
 assert sha((root/origin).read_bytes())==original[origin]['sha256']
 for folder in ['client/public','client/dist']:
  assert sha((root/folder/path.lstrip('/')).read_bytes())==original[origin]['sha256']
assert (root/'client/src/features/catalogue/services/pa02-services.css').read_bytes()==(root/'css/services.css').read_bytes()
assert len(re.findall(r'^## [1-7]\. ',(root/'FRONTEND.md').read_text(encoding='utf-8'),re.M))==7
passed('27photos+MP4+poster byte-identical originals/public/dist; CSScopy exact; FRONTEND seven sections',{'mediaFiles':29,'newPublicCopies':26})
for name,count in [('browser-results.json',9),('extended-results.json',6)]:
 d=json.loads((out/name).read_text(encoding='utf-8'));assert len(d['cases'])==count and all(x['result']=='PASS' for x in d['cases']);assert not d['pageErrors'] and not d['external']
b=json.loads((out/'browser-results.json').read_text(encoding='utf-8'));assert len(b['matrix'])==76 and len(b['motionFrames'])==6
assert '# pass 30' in (out/'unit.tap').read_text(encoding='utf-8')
assert 'PASS12' in (out/'animation-audit.txt').read_text(encoding='utf-8')
assert 'PASS UI_FIXTURE' in (out/'empty-turn-green.txt').read_text(encoding='utf-8')
validator=json.loads((out/'validator.json').read_text(encoding='utf-8'));assert validator['reports'][0]['httpStatus']==429 and all(x['result']=='NOT RUN' for x in validator['reports'])
passed('Final test artifacts and honest429/native-hidden limits',{'unit':30,'browserGroups':9,'extendedGroups':6,'measurements':76,'sampledLeafFrames':12,'W3C':'NOT RUN429'})
checked=subprocess.run(['git','diff','--check'],cwd=root,capture_output=True,text=True)
assert checked.returncode==0,checked.stdout+checked.stderr
passed('Git diff --check',{'exitCode':0,'note':'Git config not modified; advisory CRLF output is not a whitespace error'})
excluded={'checks/pa3/vinh/index-pa02-frontend/manifest.json','checks/pa3/vinh/index-pa02-frontend/static-check.json','checks/pa3/vinh/index-pa02-frontend/static-check.txt'}
manifest=[]
for name in sorted(set(changed+new)-excluded):
 p=root/name;manifest.append({'path':name,'action':'deleted' if not p.exists() else 'modified' if name in baseline else 'added','bytes':p.stat().st_size if p.exists() else None,'sha256':sha(p.read_bytes()) if p.exists() else None})
(out/'manifest.json').write_text(json.dumps({'baselineHEAD':snapshot['HEAD'],'excludesSelfReferentialReports':sorted(excluded),'files':manifest},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(out/'static-check.json').write_text(json.dumps({'recordedAtUtc':datetime.now(timezone.utc).isoformat(),'checks':results},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('\n'.join('PASS '+x['name'] for x in results))
print('Manifest:',len(manifest),'files; tracked changed',len(changed),'new',len(new))
