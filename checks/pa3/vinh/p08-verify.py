"""Read-only Git / source / artifact scope verification against the dirty P07 snapshot."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib, json, re, struct, subprocess

root=Path(__file__).resolve().parents[3]
out=root/'checks/pa3/vinh'
initial=json.loads((out/'p08-initial-state.json').read_text(encoding='utf-8'))
source=json.loads((out/'p08-contract-source.json').read_text(encoding='utf-8'))
cases=[]
def sha(raw):return hashlib.sha256(raw).hexdigest()
def git(*args):return subprocess.run(['git',*args],cwd=root,capture_output=True,check=True).stdout
def check(name,action):
    action();cases.append({'name':name,'result':'PASS'});print('PASS '+name,flush=True)
def equal(a,b):assert a==b,(a,b)
editable={'AI-LOG.md','FRONTEND.md','README.md','brief.md','docs/handoffs/vinh.md',
 'client/src/features/customer-chat/api.js','client/src/features/customer-chat/ChatPage.jsx',
 'client/src/features/customer-chat/Transcript.jsx','client/src/features/customer-chat/customer-chat.css'}
def allowed(path):return path in editable or path.startswith('client/dist/')
def baseline():
    equal(git('rev-parse','HEAD').decode().strip(),initial['HEAD'])
    equal(git('branch','--show-current').decode().strip(),initial['branch'])
    equal(git('diff','--cached','--name-only').decode().strip(),initial['staged'].strip())
    assert not git('diff','HEAD','--name-only','--','docs/api','mock','client/package.json','client/package-lock.json','client/vite.config.js','AGENTS.md','DESIGN.md').strip()
check('HEAD/branch/index and contract/mock/deps/config unchanged',baseline)
def preservation():
    for item in initial['files']:
        if allowed(item['path']):continue
        path=root/item['path'];equal(path.exists(),item['exists'])
        if path.exists():equal(sha(path.read_bytes()),item['sha256'])
    for name in ['brief.md','AI-LOG.md','docs/handoffs/vinh.md']:
        item=next(x for x in initial['files'] if x['path']==name)
        equal(sha((root/name).read_bytes()[:item['bytes']]),item['sha256'])
check('P07 preexisting changes/artifacts preserved; logs/handoff are byte-prefix appends',preservation)
def scope():
    known={x['path'] for x in initial['files']}
    new={'client/src/features/customer-chat/proposals.js','client/src/features/customer-chat/ProposalSummary.jsx','client/src/features/customer-chat/ProposalDecision.jsx'}
    for entry in git('status','--porcelain=v1','--untracked-files=all','-z').decode().split('\0'):
        if not entry:continue
        path=entry[3:]
        assert path in known or path in new or path.startswith('checks/pa3/vinh/p08-') or path.startswith('client/dist/'),path
    git('diff','--check')
check('Only P08 scope added on top of dirty baseline; git diff --check',scope)
def prompt():
    brief=(root/'brief.md').read_bytes().decode('utf-8')
    equal(brief.count('<a id="pa3-m01-p08"></a>'),1)
    entry=brief.split('<a id="pa3-m01-p08"></a>')[1]
    text=entry.split('```text\n',1)[1].rsplit('\n```',1)[0]
    equal(len(text),source['message']['characters']);equal(sha(text.encode()),source['message']['sha256'])
    assert source['message']['recordedAtVietnam'] in entry
    assert '<điền file và mã commit thật>' in text
    log=(root/'AI-LOG.md').read_text(encoding='utf-8')
    equal(log.count('<a id="pa3-m01-p08"></a>'),1)
    assert log.index('## PA#3')<log.index('<a id="pa3-m01-p08"></a>')
    for name in ['brief.md','AI-LOG.md']:
        entry=(root/name).read_text(encoding='utf-8').split('<a id="pa3-m01-p08"></a>')[1]
        assert all(value in entry for value in ['24120157','M01','P08',source['message']['recordedAtVietnam']])
check('Exactly one verbatim P08 prompt/real timestamp and one PA#3 log entry',prompt)
def implementation():
    folder=root/'client/src/features/customer-chat'
    text='\n'.join(p.read_text(encoding='utf-8') for p in folder.iterdir() if p.suffix in ['.js','.jsx'])
    assert '/proposals/${encodeURIComponent(proposalId)}/decision' in text
    assert 'body: { decision }' in text
    assert '/api/schedule' not in text and '/api/bookings' not in text
    assert not re.search(r'fixture-|staff-mai|staff-tuan|room-b|2026-10-24|1800000',text)
    assert 'setAccepted' not in text and 'setDeclined' not in text
    assert 'setInterval' not in text and 'localStorage' not in text
    equal(len(re.findall(r'^## \d\. ',(root/'FRONTEND.md').read_text(encoding='utf-8'),re.M)),7)
    for name in ['p08-report.md','p08-review.md','p08-plan.md']:
        path=out/name
        for link in re.findall(r'\]\(([^)]+)\)',path.read_text(encoding='utf-8')):
            if '://' not in link and not link.startswith('#'):assert (path.parent/link.split('#')[0]).exists(),link
check('Consumer uses pinned API, no fixture data/Admin API/local business flags; FRONTEND7 sections',implementation)
def browser():
    report=json.loads((out/'p08-browser-results.json').read_text(encoding='utf-8'))
    equal(len(report['cases']),9);assert all(x['result']=='PASS' for x in report['cases'])
    equal(len(report['matrix']),12);equal(report['pageErrors'],[]);equal(report['external'],[])
    equal({(x['mode'],x['width']) for x in report['matrix']},{(m,w) for m in ['normal','slow','error','empty'] for w in [360,768,1280]})
    assert all(x['hasBearer'] for x in report['fixtureRequests'])
    assert not any(re.match('/api/(schedule|bookings|payments)',x['path']) for x in report['observed'])
    assert any(x['line']=='POST /api/conversations/conv-linh-01/proposals/proposal-linh-02/decision 404' for x in report['requests'])
    for image in out.glob('p08-*.png'):
        raw=image.read_bytes();equal(raw[:8],b'\x89PNG\r\n\x1a\n')
        width,height=struct.unpack('>II',raw[16:24]);equal(width,int(image.stem.rsplit('-',1)[1]));assert height>0
    validator=json.loads((out/'p08-validator.json').read_text(encoding='utf-8'))
    equal(len(validator['reports']),10)
    for row in validator['reports']:
        equal(sha((out/row['file']).read_bytes()),row['sha256'])
        equal(row['result'],'NOT RUN');assert '429' in row['reason']
    for html in out.glob('p08-*.rendered.html'):
        text=html.read_text(encoding='utf-8')
        for url in re.findall(r'(?:src|href)="(/assets/[^"?]+)',text):assert (root/'client/dist'/url.lstrip('/')).is_file(),url
check('Browser evidence, fixture boundary, PNG/DOM/build hashes and honest W3C429 status',browser)

manifest=[]
for folder in [root/'client/src',root/'client/public',root/'client/dist']:
    for path in sorted(folder.rglob('*')):
        if path.is_file():manifest.append({'path':path.relative_to(root).as_posix(),'sha256':sha(path.read_bytes()),'bytes':path.stat().st_size})
for pattern in ['p08-*.mjs','p08-*.py','p08-*.json']:
    for path in sorted(out.glob(pattern)):
        if path.name=='p08-manifest.json':continue
        manifest.append({'path':path.relative_to(root).as_posix(),'sha256':sha(path.read_bytes()),'bytes':path.stat().st_size})
for name in ['README.md','FRONTEND.md','brief.md','AI-LOG.md','docs/handoffs/vinh.md','checks/pa3/vinh/p08-report.md','checks/pa3/vinh/p08-review.md','checks/pa3/vinh/p08-plan.md']:
    path=root/name;manifest.append({'path':name,'sha256':sha(path.read_bytes()),'bytes':path.stat().st_size})
(out/'p08-manifest.json').write_text(json.dumps({'recordedAtUtc':datetime.now(timezone.utc).isoformat(),'baseHEAD':initial['HEAD'],'implementation':'UNCOMMITTED P07+P08 working tree; not a reconstructed baseline','checks':cases,'files':manifest,'limitations':['W3C NOT RUN429','Real M02/G6/Admin missing handler/metadata; NOT RUN']},indent=2)+'\n',encoding='utf-8')
print('Verified '+str(len(cases))+' groups; hashed '+str(len(manifest))+' files.')
