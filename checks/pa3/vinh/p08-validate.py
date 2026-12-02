"""Validate saved rendered DOM with the official W3C Nu endpoint; no project dependencies."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib, json, urllib.request, urllib.error

out=Path(__file__).resolve().parent
reports=[]
for path in sorted(out.glob('p08-*.rendered.html')):
    raw=path.read_bytes()
    report={'file':path.name,'sha256':hashlib.sha256(raw).hexdigest(),'endpoint':'https://validator.w3.org/nu/?out=json'}
    try:
        request=urllib.request.Request(report['endpoint'],data=raw,headers={'Content-Type':'text/html; charset=utf-8','User-Agent':'GradStudio-PA03-validation/1.0'})
        with urllib.request.urlopen(request,timeout=25) as response:
            result=json.load(response);report['httpStatus']=response.status
        report['messages']=result.get('messages',[])
        report['errors']=sum(m.get('type')=='error' for m in report['messages'])
        report['warnings']=sum(m.get('subType')=='warning' for m in report['messages'])
        report['result']='PASS' if report['errors']==0 else 'FAIL'
    except (urllib.error.URLError,ValueError) as error:
        report.update(result='NOT RUN',reason=str(error))
    reports.append(report)
    print(path.name,report['result'],report.get('errors'),report.get('warnings'),flush=True)
summary={'recordedAtUtc':datetime.now(timezone.utc).isoformat(),'scope':'Rendered DOM from built preview, not merely dist/index.html','reports':reports}
(out/'p08-validator.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
if not reports or any(r['result']!='PASS' for r in reports):raise SystemExit(1)
