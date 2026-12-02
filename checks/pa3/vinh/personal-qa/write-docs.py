"""Append one actual QA request; preserve every earlier root-log byte."""
from pathlib import Path
from datetime import datetime,timezone,timedelta
import json,hashlib
root=Path(__file__).resolve().parents[4];out=Path(__file__).resolve().parent
prompt=json.loads((out/'prompt-source.json').read_text(encoding='utf-8'))
timestamp=datetime.fromisoformat(prompt['timestampUtc'].replace('Z','+00:00')).astimezone(timezone(timedelta(hours=7))).isoformat(timespec='milliseconds')
anchor='pa3-m01-personal-qa'
assert anchor not in (root/'brief.md').read_text(encoding='utf-8'),'Do not duplicate prompt entry'
assert '## PA#3' in (root/'AI-LOG.md').read_text(encoding='utf-8')
def append(name,text):
 with (root/name).open('ab')as file:file.write(('\n\n'+text.strip()+'\n').encode('utf-8'))
append('brief.md',f'<a id="{anchor}"></a>\n\n### M01-PERSONAL-QA — Lê Thái Vinh — 24120157 — M01 / #25\n\nThời gian message thực tế: {timestamp} (Việt Nam, UTC+07:00), lấy từ session event.\nHEAD trước sửa `9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19`; status/staged/unstaged sạch.\n\n```text\n'+prompt['text']+'\n```')
append('AI-LOG.md',f'''<a id="{anchor}"></a>

### M01-PERSONAL-QA — Lê Thái Vinh — 24120157 — M01 / #25

- **Thời gian yêu cầu:** {timestamp}, Việt Nam; timestamp từng lần kiểm lưu riêng trong JSON. Mã bước M01-PERSONAL-QA dùng để nhận diện lượt tự kiểm này.
- **Tool:** Codex, PowerShell/Git chỉ đọc, Node/npm build đã cài, Playwright/Chrome ngoài repo, Python stdlib/W3C Nu. Không cài dependency, không gọi reviewer/agent review chéo, không Git ghi.
- **Asked:** [Toàn message thực tế](brief.md#{anchor}); hoàn thiện tự kiểm HTML/rendered UI/G6 nếu đủ API và hồ sơ cá nhân, không làm thay M02/M03.
- **Kept:** HEAD9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19 sạch trước sửa; source/client/dist, PA02, docs/api/, mock/, deps/config và evidence cũ giữ nguyên. Một AuthContext/API client và state chung. Giữ log PA02 và các entry PA03 trước.
- **Changed:** Evidence/checklist/DOM mới trong checks/pa3/vinh/personal-qa/, FRONTEND cập nhật checkpoint commit/UI và giới hạn; handoff thêm self-assessment contributions theo tiêu chí/file/route/evidence, không điểm. Root brief/AI-LOG append một entry thật. Chưa cần sửa source vì các lỗi M01 chưa tái hiện qua bộ kiểm hiện tại; không suy rằng mọi trường hợp đã đạt.
- **Rejected:** Chưa có yêu cầu/nhận xét bị đồng đội từ chối được ghi nhận. Không tự suy staffId/roomId thành tên, viết backend peer, tự review chéo hoặc sửa self-assessment tổng hợp của Tân. Không ghi W3C0errors, native zoom/tab PASS từ cấu hình thử chưa áp dụng, hoặc coi fixture là API tích hợp thật.
- **Checks:** Build exit0; unit30/30; browser9 nhóm/76measurements tại360/768/1024/1280,36album states,4mode API thật/G2 5accounts4roles/F5/Back/guard/Retry/keyboard/focus; extended6 nhóm phân biệt real API và UI fixtures; media6ca với currentTime thật, pause/viewport/dialog/reduced/errorRetry. Không pageerror/external request ở các suite cuối. Capture19DOM mới =16màn/trạng thái dùng API hiện có (gồm chat404) +3proposalfixtures pending/accepted/declined; basicDOM1h1/main/langvi/labels/overflow/duplicateIDs kiểm riêng, không thay W3C.
- **W3C:** Request đầu cho services.rendered.html trả429/Cloudflare, dừng gửi18DOM còn lại.19mục NOT RUN, errors/warnings=null vì checker chưa trả kết quả; log/headers/body/hash được lưu. Có hướng dẫn upload DOM hiện tại.
- **Native capabilities:** Hai profile headed Chrome thử tab switch đều document.hidden=false, events rỗng; cấu hình zoom2x vẫn innerWidth1264/DPR1/visualViewport.scale1 nên chưa xác minh native200%. Thử mở chrome://settings/appearance bị đóng target, ghi lỗi thật. Native tab/zoom200% NOT RUN, không dùng visibility event fixture để thay. Manual steps ở report.
- **Customer G6:** Checkout chỉ có auth/catalogue contract/handler. Đọc interface Customer từ nguồn Git có sẵn origin/feature/Nguyen_Issue@ad1405a4a3bd8a994aa6198415a6468e9e88a2da, docs/api/03-chat.md:46 schedule chỉ staffId/roomId, handlerchat trả schedule đó. Không có fields tên đã chốt hoặc handler/seed local; endpointdetail404. Owner Nguyên cần bàn giao contract tên + handler/seed và commit trước consumer. Tên/G6 HTTP ownership/accept/decline thật NOT RUN; UI fixtures không thay backend.
- **Giới hạn/kết thúc:** Không nhận peer approval/Done/PO/điểm. Không review chéo hoặc làm việc Nguyên/Tân. [Report/lệnh/checklist](checks/pa3/vinh/personal-qa/report.md), [handoff](docs/handoffs/vinh.md#{anchor}). Vinh tự kiểm W3C/tab/zoom và commit Desktop; dừng sau phần khả thi.
''')
append('docs/handoffs/vinh.md',f'''<a id="{anchor}"></a>

## M01-PERSONAL-QA — tự kiểm và hồ sơ cá nhân — 02/12/2026

Lê Thái Vinh —24120157—M01/#25. Message thật {timestamp}. HEAD ban đầu
`9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19`; working tree/staging sạch. Đây là
commit chuyển UI đã có sau contract61b5086/mock10a6f1a; checkpoint F3 bên trên
là lịch sử trước khi Vinh commit. Không Git ghi/review chéo/làm resource peer.

### File và điểm nối thay đổi thực tế

| File | Nội dung / trách nhiệm |
| --- | --- |
| FRONTEND.md | Cập nhật commit UI đã có, checkpoint tự kiểm và NOT RUN hiện tại; giữ7mục và tài khoản/route/schema cũ. |
| docs/handoffs/vinh.md | Append lượt này, blockerG6, self-assessment contributions và manual steps; giữ mọi nội dung cũ. |
| brief.md | Append đúng một message6075ký tự nguyên văn, timestamp session thật. |
| AI-LOG.md | Entry dưới PA#3 theo Asked/Kept/Changed/Rejected/Checks thật. |
| checks/pa3/vinh/personal-qa/initial-state.json | Snapshot897file, HEAD/branch/status và staged/unstaged diff sạch. |
| checks/pa3/vinh/personal-qa/plan.md | Checklist thực hiện tự kiểm, không kế hoạch review chéo. |
| checks/pa3/vinh/personal-qa/browser-utils.mjs | Owned mock/preview PORT0, Chrome ngoài repo, thu request/errors; không thay tool cũ. |
| checks/pa3/vinh/personal-qa/browser.mjs, extended.mjs | Tự kiểm current build: browser/API thật và các fixtures được đánh dấu. |
| checks/pa3/vinh/personal-qa/capture-dom.mjs | Capture19màn/trạng thái; tên file/route/role/mode/scope/hash/DOM cũ trong dom-index.json. |
| checks/pa3/vinh/personal-qa/validate.py | Gửi rendered DOM tới W3C; lỗi dịch vụ dừng tiếp và giữ errors/warnings chưa xác định. |
| checks/pa3/vinh/personal-qa/native-browser-probe.mjs, native-controls-probe.mjs | Thử native tab/zoom, ghi số đo/lỗi thật; chưa coi là đạt. |
| checks/pa3/vinh/personal-qa/media-check.mjs | Kiểm currentTime thật/pause/viewport/dialog/reduced/video-errorRetry. |
| checks/pa3/vinh/personal-qa/write-docs.py, static-check.py | Ghi một entry thật và kiểm scope/hash/log history/Git chỉ đọc. |
| checks/pa3/vinh/personal-qa/report.md, checklist.md | Báo cáo, commands, từng DOM errors/warnings/status và cách tự kiểm còn lại. |
| checks/pa3/vinh/personal-qa/*.json/*.tap/*.txt/*.log/*.html/*.png | Từng tên/action/hash trong manifest.json; evidence hiện tại, không thay evidence cũ. |

Không sửa frontend source/dist/deps/config, docs/api/, mock/, source PA02 hoặc
SELF_ASSESSMENT_REPORT.md. Không exports/props/endpoints/dependency mới. Routes
và API M01 giữ như F3: `/`G1 public, `/sign-in`G2, role homes, Forbidden/NotFound,
`/customer/chat` và detail; inline package/conversation query/#chat vẫn giữ.

### Customer G6 và nguồn thực tế

Checkout hiện chỉ docs/api/01-auth.md/02-catalogue.md/README và mock handler
auth/catalogue. Gitref có sẵn `origin/feature/Nguyen_Issue` tại
`ad1405a4a3bd8a994aa6198415a6468e9e88a2da` được đọc riêng interface Customer:
docs/api/03-chat.md:46 có schedule.makeup.staffId và schedule.shoot.staffId/
roomId/startsAt/endsAt, chưa field tên hiển thị. mock/handlers/chat.mjs trả
activeProposal/messages chứa schedule, không enrich tên. File/dòng/hash đã đọc
trong [g6-source-check.json](../../checks/pa3/vinh/personal-qa/g6-source-check.json).
Không fetch/merge/review toàn gói Nguyên hoặc đọc/chấm phần Tân.

Thiếu local03-chat/handler/seed khiến GET `/api/conversations/conv-linh-01`
trả404 thật. POST `/api/conversations/conv-linh-01/proposals/{{proposalId}}/decision`
chưa có handler tương ứng local; nhận xét APIownership/accept/decline thật
**NOT RUN**. Không suy tên từ userstore/IDs hoặc dùng local cờ mở booking.
Nguyên cần bổ sung tên hiển thị staff/phòng vào contract Customer (tên trường
do owner chốt), commit rồi bàn giao handler/seed và hướng dẫn proposal hợp lệ;
Vinh mới viết consumer/retest. UI hiện tại giữ hiển thị ID trung thực và lời
giải thích thiếu tên.19DOM bao gồm3proposal UI fixtures, không nghiệm thu HTTP.

### Kết quả và phần đóng góp self-assessment để Tân tổng hợp

Build exit0, unit30/30, browser9nhóm/76measurements tại4widths và36bookstates;
extended6nhóm; media6ca.19DOM capture mới =16trạng thái API hiện có +3fixture;
W3C19mục NOT RUN do429 request đầu, counts chưa xác định. Native tab/zoom200%
NOT RUN vì phép thử không chứng minh được thay đổi thật; manual steps ở report.
Không có lỗi source M01 mới tái hiện cần sửa trong phạm vi các check đã chạy.

| Tiêu chí liên quan | File / route thực tế | Evidence thật và giới hạn |
| --- | --- | --- |
| G1 catalogue công khai, business data API | CataloguePage/ServiceCards/catalogue services; `/` | browser-results9nhóm/4mode, http-browser.log, 4widthscreens; unit validation. Không dùng empty fallback. |
| G2/auth/role/router | AuthContext/session/API client/RequireAuth/useRouteFocus; signin/5account4role homes/Forbidden/NotFound | BrowserG2/F5/Back/logout/returnTo, DOM từnghome/signin/guards; unit auth/API. |
| G3 frontend forms/chat | ChatPage/OpeningForms/MessageComposer/InlineCustomerChat; customer/chat và #chat | API thật404+draft; UI fixture tạo/message dùng source chung. Backend/two-sided NOT RUN. |
| CustomerG6 | ProposalDecision/ProposalSummary/proposals.js; detail hội thoại |3DOM fixture pending/accepted/declined, extended fixture response. Names/ownership/accept-decline HTTP thật NOT RUN; không nhận hoàn thành G6 từ fixture. |
| Semantic/rendered HTML | main screens ở dom-index19docs | BasicDOM1h1/main/langvi/no duplicateID/overflow; Nu NOT RUN429, không nhận0errors. |
| Responsive/keyboard/states |4width360/768/1024/1280, sharedfocus/album/dialog/video |76measurements, keyboard/skip/hash/formerror/dialog/Escape; media6ca. Native zoom/tab vẫn NOT RUN. |
| Contract trước consumer, mock M01/state | docs/api01/02, mockauth/catalogue/core; commit61b5086→10a6f1a→9d03215 | Commit/initial-state và các reportM2/F3; lượt này không sửa contract/mock hoặc nhận fullAPI tích hợp. |
| Process/log/evidence | brief/AI-LOG/handoff/checks | Một prompt6075ký tự thật/timestampVN/prefix giữ nguyên, manifest/checklist/report. Không điểm/PO/peerapproval tự tạo. |

Đây là nội dung đóng góp có evidence, không điểm tự chấm. Không sửa báo cáo
tổng hợp của Tân. Người tổng hợp chỉ nhận các tiêu chí đủ bằng chứng và đối
chiếu rubric; phần NOT RUN/blocker giữ nguyên tình trạng.

### Quyết định tạm, việc Vinh tự kiểm và kết thúc

Vinh tiếp tục dùng current source đã commit; không thay thiết kế/schema chỉ vì
checker429 hoặc native control không đo được. Tác động lượt này là hồ sơ và
evidence mới, không thay feature/interface chung. Mọi kiểm qua Playwright ghi
automation; xem ảnh ghi đọc ảnh, không gọi là Vinh đã kiểm thủ công.

Vinh cần chạy native200%/tab thật và Nu theo [report/checklist](../../checks/pa3/vinh/personal-qa/report.md),
bổ sung kết quả thật khi có. Review/integration của nhóm ở lượt riêng, không
thực hiện trong lượt này; không nhận issueDone/baseline3gói/peerapproval.
Commit đề nghị: `test(m01): record personal QA and rendered HTML evidence`.
Dừng sau công việc khả thi; không Git mutation.

[Prompt](../../brief.md#{anchor}) · [AI-LOG](../../AI-LOG.md#{anchor}).
''')
p=root/'FRONTEND.md';text=p.read_text(encoding='utf-8')
text=text.replace('# FRONTEND — GradStudio PA03','# FRONTEND — GradStudio PA03\n\nM01-PERSONAL-QA02/12/2026: UI đã commit tại `9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19`. Tự kiểm build/unit/browser và capture19DOM hiện tại, phân rõ16trạng thái API hiện có/3proposalfixtures. Nu vẫn429; native zoom200%/tab-hidden chưa xác minh. CustomerG6 chưa đủ contract tên/handler local. [Báo cáo cá nhân hiện tại](checks/pa3/vinh/personal-qa/report.md). Không review chéo hoặc tự chấm điểm trong lượt này.',1)
text=text.replace('Chưa có commit frontend: Vinh tự review/commit Desktop.','Frontend đã commit9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19 trước M01-PERSONAL-QA; không thay source trong lượt tự kiểm.',1)
text=text.replace('## 7. Not done','''## 7. Not done

- M01-PERSONAL-QA: tự kiểm mới build/unit30/30/browser9+extended6+media6,76measurements/4widths và19DOM.16trạng thái dựa API hiện có gồm chat404;3proposalfixtures tách rõ. W3C19mục NOT RUN do429, errors/warnings chưa có; native tab/zoom200% NOT RUN. [Checklist từng mục và manual steps](checks/pa3/vinh/personal-qa/report.md). Không suy basicDOM checks hoặc fixture thành nghiệm thu W3C/G6 thật.
- CustomerG6 names: Gitref M02 có sẵn vẫn ad1405a4a3bd8a994aa6198415a6468e9e88a2da,03-chat schedule chỉ staffId/roomId. Checkout chưa có03-chat/handler/seed; owner Nguyên cần bổ sung contract hiển thị tên/commit/bàn giao handler trước consumer. Không map ID→tên hardcode hoặc sửa backend thay owner.
''',1)
p.write_text(text,encoding='utf-8')
(out/'prompt-record.json').write_text(json.dumps({'timestampVietnam':timestamp,'characters':len(prompt['text']),'sha256':hashlib.sha256(prompt['text'].encode('utf-8')).hexdigest(),'anchor':anchor},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Recorded one actual prompt:',len(prompt['text']),'characters at',timestamp)
