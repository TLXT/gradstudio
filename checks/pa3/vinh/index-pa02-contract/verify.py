"""Check documentation example references, real asset dimensions and contract-only scope."""
from pathlib import Path
from PIL import Image
import hashlib, json, re, subprocess
from datetime import datetime, timezone

root=Path(__file__).resolve().parents[4];out=Path(__file__).parent
initial=json.loads((out/'initial-state.json').read_text(encoding='utf-8'))
allowed={'docs/api/02-catalogue.md','docs/api/README.md','DESIGN.md','FRONTEND.md','docs/handoffs/vinh.md','brief.md','AI-LOG.md'}
cases=[]
def digest(raw):return hashlib.sha256(raw).hexdigest()
def git(*args):return subprocess.check_output(['git',*args],cwd=root)
def equal(a,b):assert a==b,(a,b)
def check(name,action):action();cases.append({'name':name,'result':'PASS'});print('PASS '+name,flush=True)
def example(text):
    return json.loads(re.search(r'```http\r?\nHTTP/1\.1 200 OK\r?\nContent-Type: application/json; charset=utf-8\r?\n\r?\n(\{.*?\})\r?\n```',text,re.S)[1])
data=example((root/'docs/api/02-catalogue.md').read_text(encoding='utf-8'))
old=example(git('show','HEAD:docs/api/02-catalogue.md').decode('utf-8'))
photos={x['id']:x for x in data['photos']};services={x['id']:x for x in data['services']}
packages={p['id']:p for s in data['services'] for p in s['packages']}
albums={x['id']:x for x in data['presentation']['albums']}
def baseline():
    equal(git('rev-parse','HEAD').decode().strip(),initial['HEAD'])
    equal(git('branch','--show-current').decode().strip(),initial['branch'])
    equal(git('diff','--cached','--name-only').strip(),b'')
    for item in initial['files']:
        if item['path'] not in allowed:equal(digest((root/item['path']).read_bytes()),item['sha256'])
    changed=set(git('diff','--name-only').decode().splitlines());assert changed<=allowed,changed-allowed
    untracked=git('ls-files','--others','--exclude-standard','-z').decode().split('\0')
    assert all(not p or p=='docs/design/services-pa03.md' or p.startswith('checks/pa3/vinh/index-pa02-contract/') for p in untracked)
    git('diff','--check')
check('HEAD/branch/index and original PA02/client/mock/deps/all prior artifacts preserved',baseline)
def schema():
    equal(set(data),{'studio','services','shootTypes','extras','photos','reviews','presentation'})
    equal(len(photos),27);equal(len(data['photos']),27);equal(len(albums),3)
    for service in data['services']:
        for package in service['packages']:
            equal(package['serviceId'],service['id'])
            for key,limit in [('eyebrow',150),('description',1000)]:assert 1<=len(package[key])<=limit
            equal(photos[package['coverPhotoId']]['serviceId'],service['id'])
    for service in old['services']:
        for package in service['packages']:
            for key,value in package.items():equal(packages[package['id']][key],value)
    equal(data['extras'],old['extras']);equal(data['shootTypes'],old['shootTypes']);equal(data['reviews'],old['reviews'])
    for block in re.findall(r'```http\n(.*?)\n```',(root/'docs/api/02-catalogue.md').read_text(encoding='utf-8'),re.S):
        if '\n\n{' in block:json.loads(block.split('\n\n',1)[1])
        assert '…' not in block and '...' not in block
check('Full HTTP example JSON;27photos; package IDs/prices/quota/extras/error behavior retained',schema)
def references():
    used=[];page_ids=[];spread_ids=[]
    for album in albums.values():
        equal(album['serviceId'],packages[album['packageId']]['serviceId']);equal(photos[album['coverPhotoId']]['serviceId'],album['serviceId'])
        equal(len(album['spreads']),3);book=[]
        for spread in album['spreads']:
            spread_ids.append(spread['id']);equal(len(spread['pages']),2)
            for page in spread['pages']:
                page_ids.append(page['id']);equal(len(page['photoIds']),{'intro':0,'featured':1,'pair-stacked':2,'pair-side-by-side':2}[page['layout']])
                if page['layout']=='intro':assert page['title']
                for id in page['photoIds']:equal(photos[id]['serviceId'],album['serviceId']);book.append(id)
        equal(len(book),9);equal(len(set(book)),9);used+=book
    equal(len(set(used)),27);equal(set(used),set(photos));equal(len(set(page_ids)),18);equal(len(set(spread_ids)),9)
    equal(len(data['presentation']['slides']),3)
    for slide in data['presentation']['slides']:
        equal(slide['serviceId'],albums[slide['albumId']]['serviceId']);equal(slide['packageId'],albums[slide['albumId']]['packageId'])
        assert slide['mainPhotoId']!=slide['companionPhotoId']
        for key in ['mainPhotoId','companionPhotoId']:equal(photos[slide[key]]['serviceId'],slide['serviceId'])
        assert slide['note']['title'] and slide['note']['body']
check('Slide/album/service/package links and ordered9spreads/18pages/27distinct photos',references)
def assets():
    for photo in photos.values():
        assert photo['src'].startswith('/shared/') and '..' not in photo['src']
        file=root/'assets/images'/Path(photo['src']).name
        equal(Image.open(file).size,(photo['width'],photo['height']))
        for key in ['alt','caption','author','sourceUrl','licenseName','licenseUrl']:assert photo[key]
        assert photo['sourceUrl'].startswith('https://www.pexels.com/photo/')
    video=data['presentation']['heroVideo'];equal(video['durationSeconds'],10);equal(video['mimeType'],'video/mp4')
    equal(len(set(video['sourcePhotoIds'])),7);assert all(id in photos for id in video['sourcePhotoIds'])
    equal(Image.open(root/'assets/videos'/Path(video['posterSrc']).name).size,(video['posterWidth'],video['posterHeight']))
    assert (root/'assets/videos'/Path(video['src']).name).is_file()
    inventory=json.loads((out/'asset-inventory.json').read_text(encoding='utf-8'))
    for item in inventory['assets']:equal(digest((root/item['path']).read_bytes()),item['sha256'])
    for row in json.loads((out/'baseline-browser.json').read_text(encoding='utf-8'))['results']:
        equal(row['pa02']['videos'][0]['duration'],10);equal(row['pa02']['videos'][0]['width'],video['width']);equal(row['pa02']['videos'][0]['height'],video['height'])
check('Local asset files/dimensions/hashes; actual MP4 metadata; source credits present',assets)
def evidence():
    baseline=json.loads((out/'baseline-browser.json').read_text(encoding='utf-8'))
    equal([x['width'] for x in baseline['results']],[360,768,1280]);equal(baseline['errors'],[])
    for row in baseline['results']:
        equal(row['pa03']['active']['id'],'catalogue-title');equal(row['pa03AfterF5']['active']['id'],'catalogue-title')
        equal(row['pa02']['overflow'],False);equal(row['pa03']['overflow'],False)
    equal(len(list(out.glob('*.png'))),39)
    design=(root/'DESIGN.md').read_bytes();head=git('show','HEAD:DESIGN.md')
    equal(design.split(b'<a id="lich-su-pa02"></a>')[1].replace(b'\r\n',b'\n'),head.split(b'<a id="lich-su-pa02"></a>')[1].replace(b'\r\n',b'\n'))
    for name in ['docs/design/services-pa03.md']:
        path=root/name
        for link in re.findall(r'\]\(([^)]+)\)',path.read_text(encoding='utf-8')):
            if '://' not in link and not link.startswith('#'):assert (path.parent/link.split('#')[0]).exists(),link
check('Before-change screenshots3widths, initial/F5 focus reproduced, local links and PA02 history',evidence)
if (out/'prompt-record.json').exists():
    def logs():
        record=json.loads((out/'prompt-record.json').read_text(encoding='utf-8'))
        for name in ['brief.md','AI-LOG.md','docs/handoffs/vinh.md']:
            old=next(x for x in initial['files'] if x['path']==name)
            equal(digest((root/name).read_bytes()[:old['bytes']]),old['sha256'])
        brief=(root/'brief.md').read_bytes().decode('utf-8');equal(brief.count('<a id="pa3-m01-index-pa02-c1"></a>'),1)
        entry=brief.split('<a id="pa3-m01-index-pa02-c1"></a>')[1].split('<a id="pa3-m01-index-pa02-c1-continue"></a>')[0]
        prompt=entry.split('```text\n',1)[1].split('\n```',1)[0]
        equal(digest(prompt.encode('utf-8')),record['message']['sha256']);equal(len(prompt),record['message']['characters']);assert record['message']['vietnamTimestamp'] in entry
        log=(root/'AI-LOG.md').read_text(encoding='utf-8');equal(log.count('<a id="pa3-m01-index-pa02-c1"></a>'),1);assert log.index('## PA#3')<log.index('<a id="pa3-m01-index-pa02-c1"></a>')
    check('Verbatim message/time and single PA#3 task entry; all earlier logs/handoff bytes retained',logs)
report={'recordedAtUtc':datetime.now(timezone.utc).isoformat(),'HEAD':initial['HEAD'],'scope':'Documentation checkpoint only, not mock/consumer integration','checks':cases,'notRun':['New-schema HTTP/contract-check against future mock','Frontend transition/focus fix/animations/role regression','W3C rendered HTML after frontend changes'],'files':[]}
for file in sorted(out.rglob('*')):
    if file.is_file() and file.name!='verification.json':report['files'].append({'path':file.relative_to(root).as_posix(),'sha256':digest(file.read_bytes())})
(out/'verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
print('Verified',len(cases),'groups. No product code or mock edited.')
