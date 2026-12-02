"""Validate current rendered DOM; stop after an HTTP/service failure and preserve unknown counts."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib, json, time, urllib.request, urllib.error
out=Path(__file__).resolve().parent
index=json.loads((out/'dom-index.json').read_text(encoding='utf-8'))
reports=[]; blocked=None
for doc in index['docs']:
    raw=(out/doc['file']).read_bytes()
    assert hashlib.sha256(raw).hexdigest()==doc['sha256']
    record={k:doc[k] for k in ['file','route','role','scope','mode','sha256']}
    record.update(endpoint='https://validator.w3.org/nu/?out=json',errors=None,warnings=None)
    if blocked:
        record.update(result='NOT RUN',reason='Not submitted after earlier service failure: '+blocked)
    else:
        try:
            req=urllib.request.Request(record['endpoint'],data=raw,headers={'Content-Type':'text/html; charset=utf-8','User-Agent':'GradStudio-PA03-personal-QA/1.0'})
            with urllib.request.urlopen(req,timeout=30) as response:
                data=json.load(response);record['httpStatus']=response.status
            record['messages']=data.get('messages',[])
            record['errors']=sum(m.get('type')=='error' for m in record['messages'])
            record['warnings']=sum(m.get('subType')=='warning' for m in record['messages'])
            record['result']='PASS' if record['errors']==0 else 'FAIL'
            time.sleep(1)
        except (urllib.error.URLError,ValueError) as error:
            blocked=str(error);record.update(result='NOT RUN',reason=blocked)
            if isinstance(error,urllib.error.HTTPError):
                record.update(httpStatus=error.code,responseHeaders=dict(error.headers))
                (out/'validator-service-error.html').write_bytes(error.read())
    reports.append(record);print(doc['file'],record['scope'],record['result'],'errors=',record['errors'],'warnings=',record['warnings'],flush=True)
(out/'validator.json').write_text(json.dumps({'recordedAtUtc':datetime.now(timezone.utc).isoformat(),'HEAD':index['HEAD'],'scope':'Current build/preview rendered DOM; fixture clearly marked per document, never dist/index.html','reports':reports},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
raise SystemExit(0 if reports and all(r['result']=='PASS' for r in reports) else 1)
