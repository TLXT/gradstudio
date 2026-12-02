# M01-PERSONAL-QA — tự kiểm và hồ sơ cá nhân

Lê Thái Vinh —24120157—M01/#25,02/12/2026. Message thực tế
**15:08:36.757 UTC+07:00**, lấy từ session event. Không review chéo hoặc làm
resource của Nguyên/Tân; không tự chấm điểm/nhận peer approval/Done.

## Mốc Git, phạm vi và build

HEAD ban đầu và mốc được kiểm:
`9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19`, nhánh Vinh_issue.
Status, staged diff và unstaged diff sạch trước sửa. [Snapshot897file](initial-state.json).
Contract metadata61b508617b5d5102b662293050bfb77acaad2657, mock
10a6f1af5e79d01c890f8782712edb3fdb495dc6 đã có commit riêng trước consumer.

Đã đọc AGENTS/README/FRONTEND/handoff và report F3, auth/catalogue contracts,
nguồn Customer G6 và registrations thật. Giữ nguyên source/frontend/dist,
docs/api/, mock/, PA02, package/lockfile/config và evidence các lượt trước.
Lượt này chỉ thêm checks/evidence và cập nhật FRONTEND/handoff/root logs;
không cần sửa source trong phạm vi các phép thử đã chạy. Không coi việc chưa
tái hiện lỗi là chứng minh mọi trường hợp đều hoàn hảo.

`npm --prefix client run build` **exit0**,75modules; [build.txt](build.txt).
Bundle CSS/JS vẫn index-DlKRr18y.css/index-DBBrS70l.js. Capture từ preview Vite
của bản build này, không dùng riêng dist/index.html làm HTML các màn.

## Kiểm đã chạy và loại evidence

| Nhóm | Kết quả thật | Evidence |
| --- | --- | --- |
| Unit auth/API/catalogue/chat/proposal |30/30,0fail|[unit.tap](unit.tap)|
| Browser regression |9nhóm đạt;76measurements tại360/768/1024/1280;36album/spread states;4mode API thật;5accounts/4roles/login/logout/F5/Back/Forbidden|[browser.txt](browser.txt),[JSON](browser-results.json),[HTTP log](http-browser.log)|
| Focus/forms/media/nested/UI fixtures |6nhóm đạt; real auth restore giữ CTA/focus/scroll, delayed API giữ textarea/draft, nested/imageerror/autoplay/chat fixtures tách scope|[extended.txt](extended.txt),[JSON](extended-results.json)|
| Media bổ sung |6ca đạt: currentTime tăng khi phát, dừng khi userpause/viewportout/dialog, reduced motion poster, video-errorRetry|[media-check.txt](media-check.txt),[JSON](media-results.json)|
| DOM hiện tại |19capture:16trạng thái API hiện có (gồm chat404) và3proposal UI fixtures;1h1/main/langvi/no duplicateID/no overflow|[capture-dom.txt](capture-dom.txt),[dom-index.json](dom-index.json),[HTTP](http-capture.log)|
| Đối chiếu DOM cũ |7DOM có file cũ tương ứng, hash/sameBytes được lưu, không sửa DOM cũ để khớp mới|comparison trong dom-index.json|
| W3C Nu |19mục NOT RUN; request đầu429,18mục sau không gửi; counts chưa xác định|[validator.txt](validator.txt),[JSON](validator.json),[body lỗi](validator-service-error.html)|
| Native tab-hidden/zoom200% |NOT RUN; các lần thử chưa chứng minh được thay đổi native|[native-browser-probe.json](native-browser-probe.json),[log](native-browser-probe.txt),[settings probe error](native-controls-probe.txt)|

Các lần Chrome qua Playwright là **browser automation trên browser thật**,
không phải Vinh tự thao tác thủ công. Agent đã xem ảnh current360hero/768shelf/
1024offers/1280book. Không gọi việc đọc ảnh là kiểm thủ công toàn bộ tương tác.
[Checklist chi tiết](checklist.md) chỉ ra PASS/NOT RUN của từng yêu cầu.

API thật là auth/catalogue từ mock M01 đã commit, trên cổng riêng PORT0 do runner
sở hữu và preview proxy riêng. Không dừng/restart process3001 của người dùng.
Browser cuối và extended không pageerror hoặc external request. Waiting không
poll; error→restartnormal→Retry đúng1GET. Media fault chỉ abort tài nguyên trong
browser, không sửa mock. Reduced motion dùng browser media emulation, ghi đúng
loại. Screenshot và log mới không thay evidence C1/M2/F3/P05–P08.

**Fixtures:** nested single-slide/no-spreads/no-pages/no-photos và response
chat/proposal dùng fixture P07/P08 đã có để kiểm UI. Pending/accepted/declined
DOM là3responsefixtures, không ghi là3APIproposal thật. Các event visibility
giả lập trong regression được ghi riêng; **không** dùng để xác nhận tab thật.

## HTML đã render và W3C Nu

19DOM đều được lấy lại từ build hiện tại; mỗi file có route/role/mode/scope và
SHA256. API/live404/fixtures phân biệt trong [bảng từng DOM](checklist.md#html-da-render).
Basic DOM assertions không thay Nu và không đủ để tuyên bố HTML hợp lệ.

Đã POST `services.rendered.html` tới `https://validator.w3.org/nu/?out=json`;
dịch vụ trả **429 Too Many Requests**, header Cf-Mitigated:challenge.
Lưu status/headers/body thực. Không gửi tiếp18DOM, không retry liên tục hoặc
đổi source/mock để cố đạt checker. **errors=null và warnings=null** cho tất cả
mục chưa có kết quả; không ghi0errors/0warnings.

Vinh có thể mở [W3C Nu](https://validator.w3.org/nu/), chọn upload file cho
các `.rendered.html` trong dom-index (trước tiên API thật, sau đó fixtures có
nhãn), ghi errors/warnings và lưu kết quả riêng. Nếu dịch vụ cho phép API:
`python checks/pa3/vinh/personal-qa/validate.py`. Không dùng dist/index.html
thay các DOM này. Nếu source thay đổi sau HEAD nêu trên, build/capture lại
trước kiểm; không dùng HTML cũ làm evidence bản mới.

## Native tab/zoom: đã thử gì, chưa kiểm được gì

Thử hai Chrome profile riêng có cửa sổ bằng launchPersistentContext;
zoom preference đặt1x/2x, window-size1280×950/DPI baseline1. Cả hai vẫn
innerWidth1264, outerWidth1280, DPR1, visualViewport.scale1. Vì chưa có thay
đổi render ratio, **không nhận đã kiểm browserzoom200%**. Không dùng CSSzoom,
deviceScaleFactor hay pinch emulation để đổi tên thành native browserzoom.

Native newtab/bringToFront đi và về trong hai lần thử đều document.hidden=false,
visibilityState=visible và không visibility event. Đã tắt focus-emulation của
Playwright trong lần probe sau, vẫn không đo được transition. Không override
document.hidden hoặc dispatch sự kiện trong native probe. Lần thử mở
chrome://settings/appearance để dùng zoom control bị đóng target; log lỗi thật.
Một lệnh diagnostic getBrowserCommandLine không được hỗ trợ cũng đã gặp lỗi,
không được dùng làm bằng chứng ứng dụng lỗi. **Native tab-hidden NOT RUN**.

Vinh cần tự kiểm:

1. Mở app bình thường, menu Chrome đặt **Zoom200%** (hoặc Ctrl+phím+ đến khi
   menu báo200%). Thử hero/menu/card/album/dialog/chat/form, cuộn dọc,Tab,focus,
   không có scroll ngang/mất nút. Lưu screenshot có chỉ báo200%; trả100% sau đó.
2. Khi video đang phát ở hero, đổi sang tab khác rồi quay lại; phải dừng khi
   tab ẩn và tiếp tục khi hiện nếu chưa tự pause. Bấm Tạm dừng trước khi đổi
   tab/lăn ra-vào viewport; khi quay về vẫn phải dừng. Lưu thao tác/kết quả thật.
3. Nếu cần log, trong console chỉ gắn listener quan sát visibilitychange và
   ghi document.visibilityState/video.paused; **không** thay property hoặc tự
   dispatch sự kiện. Sau đó thực sự chuyển tab. Có thể dùng record video màn hình.

Nativezoom/tab và kiểm thủ công của Vinh chưa hoàn tất không ngăn lưu evidence
các phần độc lập, nhưng không tự chuyển các mục này sang PASS/Done.

## Customer G6 — phụ thuộc cụ thể

Checkout chỉ có01-auth/02-catalogue/APIindex và handlerauth/catalogue.
Nguồn M02 có sẵn trong Git được đọc đúng phần interface Customer:
`origin/feature/Nguyen_Issue` tại **ad1405a4a3bd8a994aa6198415a6468e9e88a2da**.
Không fetch, checkout branch, merge, review chéo hay sửa file M02.

- docs/api/03-chat.md:46 có schedule.makeup.staffId/startsAt/endsAt và
  schedule.shoot.staffId/roomId/startsAt/endsAt, chưa tên hiển thị có contract.
- mock/handlers/chat.mjs trả activeProposal và lịch sử message.schedule, chưa
  enrich tên. File/line/SHA/hash đọc thật ở [g6-source-check.json](g6-source-check.json).
- GET `/api/conversations/conv-linh-01` qua current mock trả404. Source handler/
  seed M02 vẫn chưa có trong checkout, nên response tên và phản hồi proposal
  HTTP thật/quyền sở hữu **NOT RUN**. Fixtures không thay bước tích hợp này.
- Không map từ staff-mai/staff-tuan/room-b thành tên; không suy tên từ authstore,
  không tự chọn fieldnames mới hoặc sửa contract/backend để chạy consumer.

**Nguyên** cần chốt/commit contract Customer có tên nhân viên/phòng và bàn giao
handler/seed/mốc proposal hợp lệ. Sau đó Vinh mới cập nhật ProposalSummary từ
response thật và kiểm permission/loading/errorRetry/empty/accept/decline.
Hiện UI phản hồi P08/hiển thịID/giải thích thiếu tên vẫn giữ; không tự mở khóa
Admin/booking hoặc giữ slot. Các phần khác của Nguyên/Tân không nằm trong lượt này.

## Lệnh tái hiện, file và bàn giao

Node24.14.1/Chrome/Playwright có sẵn ngoài repo; không cài dependency mới.
Từ repo root:

```powershell
npm --prefix client run build
node --test --test-reporter=tap checks/pa3/vinh/p05-core.test.mjs checks/pa3/vinh/p06-core.test.mjs checks/pa3/vinh/p07-core.test.mjs checks/pa3/vinh/p08-core.test.mjs checks/pa3/vinh/index-pa02-frontend/presentation.test.mjs
node checks/pa3/vinh/personal-qa/browser.mjs
node checks/pa3/vinh/personal-qa/extended.mjs
node checks/pa3/vinh/personal-qa/media-check.mjs
node checks/pa3/vinh/personal-qa/capture-dom.mjs
python checks/pa3/vinh/personal-qa/validate.py
python checks/pa3/vinh/personal-qa/static-check.py
```

Capture trước validator; rerun tạo evidence mới cho source hiện tại, không áp
kết quả HTML hash cũ cho source mới. Nativeprobes chỉ là thử khả năng môi trường,
không cần rerun nếu đã tự kiểm trên browser bình thường. Không chạy write-docs.py
lần hai vì script chủ động chặn prompt trùng.

File tracked đổi: **FRONTEND.md, docs/handoffs/vinh.md, brief.md, AI-LOG.md**.
Thêm toàn bộ tên file cụ thể trong [manifest](manifest.json), chỉ thuộc
checks/pa3/vinh/personal-qa/. Scope897hash và logprefix trong [static check](static-check.json).
Self-assessment contributions theo tiêu chí/file/route/evidence có ở
[handoff](../../../../docs/handoffs/vinh.md#pa3-m01-personal-qa), không điểm và
không sửa báo cáo tổng hợp của Tân.

Quyết định tạm Vinh: giữ source đã commit khi chưa đủ API tên/không có lỗi
M01 tái hiện; dừng phép thử phụ thuộc checker/native control không khả dụng
và ghi rõ unknown, tiếp tục phần độc lập. Không có interface/dependency mới.
Việc review/integration của nhóm vẫn ở lượt riêng; lượt này không thực hiện.

Commit đề nghị: `test(m01): record personal QA and rendered HTML evidence`.
[Prompt thật](../../../../brief.md#pa3-m01-personal-qa) ·
[AI-LOG](../../../../AI-LOG.md#pa3-m01-personal-qa).
Dừng sau phần cá nhân có thể thực hiện; người dùng tự GitHub Desktop.
