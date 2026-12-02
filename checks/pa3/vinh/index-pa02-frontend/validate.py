"""Submit actual saved preview DOM to official Nu; stop after service/network failure."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib, json, time, urllib.request, urllib.error
out = Path(__file__).resolve().parent
names = ['home-360', 'home-1280', 'book-open', 'dialog-open', 'note-open', 'error', 'empty', 'sign-in', 'inline-live-404', 'inline-proposal-fixture', 'direct-proposal-fixture', 'inline-created-fixture']
reports = []
blocked = None
for name in names:
    path = out / (name + '.rendered.html')
    if not path.exists():
        reports.append({'file':path.name,'result':'NOT RUN','reason':'No matching captured DOM file'})
        continue
    raw = path.read_bytes()
    report = {'file':path.name,'sha256':hashlib.sha256(raw).hexdigest(),'endpoint':'https://validator.w3.org/nu/?out=json'}
    if blocked:
        report.update(result='NOT RUN',reason='Stopped after earlier service/network failure: ' + blocked)
    else:
        try:
            req = urllib.request.Request(report['endpoint'],data=raw,headers={'Content-Type':'text/html; charset=utf-8','User-Agent':'GradStudio-PA03-validation/1.0'})
            with urllib.request.urlopen(req,timeout=30) as response:
                result=json.load(response); report['httpStatus']=response.status
            report['messages']=result.get('messages',[])
            report['errors']=sum(m.get('type')=='error' for m in report['messages'])
            report['warnings']=sum(m.get('subType')=='warning' for m in report['messages'])
            report['result']='PASS' if report['errors']==0 else 'FAIL'
            time.sleep(1)
        except (urllib.error.URLError,ValueError) as error:
            blocked=str(error); report.update(result='NOT RUN',reason=blocked)
            if isinstance(error,urllib.error.HTTPError): report.update(httpStatus=error.code,responseHeaders=dict(error.headers))
    reports.append(report)
    print(path.name,report['result'],report.get('errors'),report.get('warnings'),flush=True)
(out/'validator.json').write_text(json.dumps({'recordedAtUtc':datetime.now(timezone.utc).isoformat(),'scope':'Rendered preview DOM; chat fixture documents explicitly named, not live M02','reports':reports},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
raise SystemExit(0 if reports and all(r['result']=='PASS' for r in reports) else 1)
