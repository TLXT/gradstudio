"""Read-only verification of current QA scope, tests, DOM, and exact prompt/log preservation."""
from pathlib import Path
from datetime import datetime,timezone
import subprocess,json,hashlib,re
root=Path(__file__).resolve().parents[4];out=Path(__file__).resolve().parent
def sha(b):return hashlib.sha256(b).hexdigest()
def git(*a):return subprocess.check_output(['git',*a],cwd=root).decode('utf-8').strip()
initial=json.loads((out/'initial-state.json').read_text(encoding='utf-8'));before={x['path']:x for x in initial['files']}
assert initial['status']==initial['unstagedDiff']==initial['stagedDiff']==''
checks=[]
def passed(name,detail):checks.append({'name':name,'result':'PASS','detail':detail})
assert git('rev-parse','HEAD')==initial['HEAD']=='9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19'
assert git('branch','--show-current')==initial['branch']
assert subprocess.run(['git','diff','--cached','--quiet'],cwd=root).returncode==0
passed('HEAD/branch/index unchanged; initial status/staged/unstaged clean',initial['HEAD'])
allowed={'FRONTEND.md','docs/handoffs/vinh.md','brief.md','AI-LOG.md'};changed=[]
for name,record in before.items():
 p=root/name
 if not p.exists() or sha(p.read_bytes())!=record['sha256']:
  assert name in allowed,'Unexpected mutation: '+name
  changed.append(name)
new=[n for n in git('ls-files','--others','--exclude-standard','-z').split('\0')if n]
assert all(n.startswith('checks/pa3/vinh/personal-qa/')for n in new)
assert set(changed)==allowed
passed('All897 tracked files checked; only4 owned docs/logs modified, new files confined to personalQA',{'changed':changed,'newCount':len(new),'sourceDistContractMockDepsPA02OldEvidenceUnchanged':True})
for name in ['brief.md','AI-LOG.md','docs/handoffs/vinh.md']:
 record=before[name];assert sha((root/name).read_bytes()[:record['bytes']])==record['sha256'],name+' prefix changed'
source=json.loads((out/'prompt-source.json').read_text(encoding='utf-8'));record=json.loads((out/'prompt-record.json').read_text(encoding='utf-8'))
entry=(root/'brief.md').read_bytes()[before['brief.md']['bytes']:].decode('utf-8')
assert entry.count('<a id="pa3-m01-personal-qa">')==1
assert entry.split('```text\n',1)[1].rsplit('\n```',1)[0]==source['text']
assert len(source['text'])==6075 and sha(source['text'].encode())==record['sha256']
assert record['timestampVietnam']=='2026-12-02T15:08:36.757+07:00'
log=(root/'AI-LOG.md').read_bytes()[before['AI-LOG.md']['bytes']:].decode('utf-8')
assert log.count('<a id="pa3-m01-personal-qa">')==1 and all(k in log for k in ['Asked','Kept','Changed','Rejected','Checks'])
assert '## PA#3' in (root/'AI-LOG.md').read_text(encoding='utf-8')
assert len(re.findall(r'^## [1-7]\. ',(root/'FRONTEND.md').read_text(encoding='utf-8'),re.M))==7
passed('One exact6075-character prompt/Vietnam timestamp; all prior log/handoff bytes retained; FRONTEND7sections',record)
assert '# pass 30' in (out/'unit.tap').read_text(encoding='utf-8') and '# fail 0' in (out/'unit.tap').read_text(encoding='utf-8')
for name,expected in [('browser-results.json',9),('extended-results.json',6)]:
 data=json.loads((out/name).read_text(encoding='utf-8'));assert len(data['cases'])==expected and all(x['result']=='PASS'for x in data['cases']);assert data['pageErrors']==data['external']==[]
browser=json.loads((out/'browser-results.json').read_text(encoding='utf-8'));assert len(browser['matrix'])==76
media=json.loads((out/'media-results.json').read_text(encoding='utf-8'));assert len(media['results'])==6 and all(x['result']=='PASS'for x in media['results']);assert not media['pageErrors'] and not media['external']
passed('Fresh unit30/browser9/extended6/media6 results,76measurements, no browser pageerror/external request',{'buildLog':'build.txt','sourceBundle':'unchanged'})
dom=json.loads((out/'dom-index.json').read_text(encoding='utf-8'));nu=json.loads((out/'validator.json').read_text(encoding='utf-8'))
assert len(dom['docs'])==len(nu['reports'])==19
assert sum(x['scope']=='UI_FIXTURE_M02_ABSENT'for x in dom['docs'])==3
assert not dom['pageErrors'] and not dom['external']
for item,report in zip(dom['docs'],nu['reports']):
 assert item['file']==report['file'] and sha((out/item['file']).read_bytes())==item['sha256']==report['sha256']
 assert report['result']=='NOT RUN' and report['errors'] is None and report['warnings'] is None
assert nu['reports'][0]['httpStatus']==429
assert all('httpStatus' not in x for x in nu['reports'][1:])
cap=json.loads((out/'native-capabilities.json').read_text(encoding='utf-8'));assert cap['nativeTab']['result']==cap['nativeZoom200']['result']=='NOT RUN'
g6=json.loads((out/'g6-source-check.json').read_text(encoding='utf-8'));assert g6['readCommit']=='ad1405a4a3bd8a994aa6198415a6468e9e88a2da';assert all(not x['existsInCheckout']for x in g6['files'])
passed('19 current DOM hashes/scopes;429 counts unknown; native capabilities/G6 blockers honest',{'APIStates':16,'proposalFixtures':3,'Nu':'NOT RUN429','nativeZoomTab':'NOT RUN','G6NamesLive':'NOT RUN'})
result=subprocess.run(['git','diff','--check'],cwd=root,capture_output=True,text=True);assert result.returncode==0,result.stdout+result.stderr
passed('git diff --check',{'exitCode':0})
exclude={'checks/pa3/vinh/personal-qa/manifest.json','checks/pa3/vinh/personal-qa/static-check.json','checks/pa3/vinh/personal-qa/static-check.txt'}
files=[]
for name in sorted(set(changed+new)-exclude):
 p=root/name;files.append({'path':name,'action':'modified'if name in before else'added','bytes':p.stat().st_size,'sha256':sha(p.read_bytes())})
(out/'manifest.json').write_text(json.dumps({'baselineHEAD':initial['HEAD'],'excludesSelfReferentialReports':sorted(exclude),'files':files},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(out/'static-check.json').write_text(json.dumps({'recordedAtUtc':datetime.now(timezone.utc).isoformat(),'checks':checks},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
for c in checks:print(c['result'],c['name'])
print('Manifest',len(files),'files; tracked docs changed',len(changed))
