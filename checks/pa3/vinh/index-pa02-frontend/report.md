# INDEX-PA02-F3 — frontend dịch vụ PA02 sang React

Lê Thái Vinh — 24120157 — M01/#25. Ngày02/12/2026.
Yêu cầu thật14:02:21.786 UTC+07; thời điểm từng phép thử nằm trong JSON/log.
HEAD trước sửa và hiện tại: `10a6f1af5e79d01c890f8782712edb3fdb495dc6`,
Vinh_issue, status/diff sạch lúc bắt đầu. Contract metadata
`61b508617b5d5102b662293050bfb77acaad2657` và mock
`10a6f1af5e79d01c890f8782712edb3fdb495dc6` là hai commit đã có trước consumer.
[Snapshot484file](initial-state.json) giữ baseline; không commit/push/merge/
đổi nhánh/Gitconfig. Không sửa docs/api/, mock/, dependency hoặc PA02 gốc.

## UI và điểm nối đã chuyển

| Phần | Kết quả frontend | Bằng chứng |
| --- | --- | --- |
| Header/hero | LogoSVG, menu, title giữa, nét trang trí,2CTA, header+hero ít nhất viewport. Video/poster local từ API, mobile dưới chữ; poster khi reduced/error/autoplay bị chặn. | pa02/pa03-{360,768,1024,1280}-initial.png; initial-1280-before-input.png; browser-results.json |
| Video | Play/pause nhớ lựa chọn khi cuộn, intersection, dialog, visibility event, reduced/error và Retry; cleanup hooks. | browser.txt nhóm6; extended.txt media fault/play rejection; scope fixture ghi dưới |
| Polaroid/gói | Hai ảnh đồng bộ theo3topic,thumb/prev/next/arrows,flip note/Escape/focusreturn, Xem bộ ảnh đúng hash. Ba thẻ ảnh4:3/CTA cuối/giá/quyền lợi API. | pa02/pa03-*-offers.png, offers-settled-1280.png, visual-audit.json |
| Kệ/sách | Ba bìa đúng thứ tự, lift180ms/cover540ms/turn540ms, đóng/đổi nhanh kết thúc lựa chọn cuối. Hai mặt React quanh gáy, X mobile/Y desktop, chiều cao giữ ổn định. | book-{width}-{album1..3}-{spread1..3}.png:36states; motion-*.png/frames6; leaf-*.png và animation-audit.json:12samples |
| Ảnh lớn | Native dialog/Đóng/Escape/tên/credit API, focus về opener còn tồn tại. Local ảnh có loading/errorRetry không làm chiều cao sách đổi. | dialog-open.rendered.html; browser nhóm4; media image fault extended |
| Tư vấn/footer/chat | Giữ layout/process/footer/chat sau footer. Guest login quay về package/#chat; Customer nội dung tái dùng P07/P08. Route chat trực tiếp vẫn tồn tại. | pa02/pa03-*-consultation/footer/chat.png; inline-live-404/direct-chat-live-404.rendered.html; extended chat fixtures |
| Extras/reviews | Giữ data screens G1 bổ sung; aggregate loading/errorRetry/empty và nested lists không dữ liệu dự phòng. | normal/slow/error/empty screenshots/DOM; extended nested fixtures |
| Focus | Initial/F5 không hash không focus hero; auth/data không kích hoạt focus chung. Route thật/hash/skip, lỗi form/dialog/note/album có focus chủ đích. | focus-red.txt/json/png so với initial-1280-before-input.png; browser/extended results |

API vẫn một GET `/api/catalogue`; một AuthContext/API client/Bearer.
Home có shell header/main/footer/chat riêng, route khác giữ AppLayout hiện có.
Business IDs/captions/order/note/photo/video là API; React state chỉ là UI.
Không chạy js/services.js trên cây React hoặc import seed JSON vào client.
Copy24WebP +MP4/poster mới,3WebP đã có giữ byte gốc. Nguồn/credit được append
trong client/public/shared/ASSET-SOURCES.md; license ảnh không được diễn đạt
thành model release. Không thêm/thay asset hoặc dựng ảnh lặp cho đủ trang.

Khác biệt có căn cứ: header reserve88px cho name-link/logout mỗi44px, tránh
auth restore đổi chiều cao; khoảng Polaroid tăng để caption không chồng; tên
gói/note/thứ tự features/giá dùng chuỗi API hiện có, chưa có rich-text emphasis
cho Premium; quyền lợi rỗng hiện empty-state. Extras/reviews/real auth và draft
thay demo, lịch chụp peer ghi Chưa tích hợp. Không tuyên bố pixel-perfect PA02.

## Lệnh và kết quả đã chạy

Node24.14.1, Vite8.4.1 và dependency đã được Vinh cho phép, không npm install
lượt này. Browser Chrome qua Playwright có sẵn ngoài repo. Mock/preview do
runner sở hữu trên PORT0/cổng riêng, proxy riêng dùng p08-preview.mjs hiện có;
không chiếm/kill process người dùng ở3001. Cuối test dừng đúng process đã tạo.

Từ repo root (PowerShell, `node` trỏ Node24.14.1 đã cài):

```powershell
node --test --test-reporter=tap checks/pa3/vinh/p05-core.test.mjs checks/pa3/vinh/p06-core.test.mjs checks/pa3/vinh/p07-core.test.mjs checks/pa3/vinh/p08-core.test.mjs checks/pa3/vinh/index-pa02-frontend/presentation.test.mjs
npm --prefix client run build
node checks/pa3/vinh/index-pa02-frontend/browser.mjs
node checks/pa3/vinh/index-pa02-frontend/extended.mjs
node checks/pa3/vinh/index-pa02-frontend/empty-turn.mjs
node checks/pa3/vinh/index-pa02-frontend/animation-audit.mjs
node checks/pa3/vinh/index-pa02-frontend/visual-audit.mjs
```

- **Unit30/30**, [unit.tap](unit.tap); validation mới RED2ca trước triển khai ở
  red.tap, GREEN ở presentation.tap. Regression P05–P08 dùng test cũ, không sửa.
- **Build exit0**,75modules, [build.txt](build.txt); dist sinh lại từ source hiện tại.
- **Browser9nhóm đạt**, [browser.txt](browser.txt)/[JSON](browser-results.json),
  **76measurements**:24normal region/width,36album states,16mode/width.
  Width360/768/1024/1280, oneh1/main,langvi,labels,44pxcontrols tại360,
  không overflow. So PA02 file:// và PA03 buildpreview cùng viewport/vùng.
  G2:5accounts4roles/login/logout/restore/F5/Back/protectedreturn/Forbidden.
  Không pageerror/external request; server log thật [http-browser.log](http-browser.log).
- **Extended6nhóm đạt**, [extended.txt](extended.txt)/[JSON](extended-results.json):
  auth restore focus giữ trên CTA/scroll200, catalogue load giữ textarea/draft
  trong viewport, nestedempty/mediafault/autoplayfixture/chatreuse/Back/formerror.
  Native scroll anchoring có thể đổi scrollY khi nội dung phía trên tăng; không
  biến test thành yêu cầu scrollY bất biến cho trường hợp đó. Không script kéo
  người dùng về hero hoặc cướp focus sau auth/API.
- **Empty-spread regression đạt**, [RED](empty-turn-red.txt) → [GREEN](empty-turn-green.txt).
  Fixture chỉ xóa pages ở spread đầu, bật motion thật; next/back không kẹt.
- **12sampledframes đạt**, [animation-audit.txt](animation-audit.txt)/[JSON](animation-audit.json),
  Chrome mở animation thật từ API rồi pause timeline160/360ms để chụp nguyên
  sách, kiểm cover không trong suốt và hai mặt backface-hidden. Đây là chụp mẫu
  timeline; kiểm phát liên tục6frames/direction nằm riêng trong browser.mjs.
- **Visual audit**, [số đo](visual-audit.json) và offers-settled-1280.png:
  title/gói/Polaroid hiện đúng sau khi ảnh ổn định; đã xem ảnh hero/offers/book/
  shelf/chat tại các width. Không suy parity chỉ từ source hoặc số lượng component.

## Phân biệt API thật, fixture và phần chưa kiểm

**API thật:** auth/catalogue ở mock M01 đã commit. Four modes thật normal/slow/
error/empty; slow để thấy loading, Retry sau restartnormal đúng1GET; chờ không
poll request. Có5accounts và role thực từ API. Empty không fallback albums.
Livechat GET/POST404 chứng minh handler thiếu và draft/error đúng, **không**
chứng minh G3 đã thành công. Các POST không tự retry.

**UI_FIXTURE:** extended chặn response catalogue để single-slide/no-spreads/
no-pages/no-photos; chat response từ p07/p08 fixtures pinned contract PR28
`ad1405a4a3bd8a994aa6198415a6468e9e88a2da`. Dùng để kiểm inline/direct cùng
content/forms/message/accept, một catalogue request, không copy API/store.
Không gửi nội dung sang Admin thật hoặc làm backend Nguyên.

**Browser fault/event fixtures:** abort ảnh/video, override play() rejection,
override document.hidden + dispatch visibilitychange để kiểm phản ứng.
Không gọi đó là HTTP server error hoặc native hidden-tab proof. Actual native
minimize qua CDP headless vẫn document.hidden=false → **NOT RUN**; Vinh cần
kiểm tab thật, dừng khi ẩn và resume khi hiện vẫn tôn trọng userpause.

**W3C Nu rendered HTML: NOT RUN.** Đã gửi home-360.rendered.html tới endpoint
chính thức, nhận HTTP429/Cloudflare challenge; dừng các request còn lại, không
tuyên bố0errors hoặc dùng dist/index.html thay rendered HTML. Các12DOM đã lưu
kèmhash và trạng thái [validator.json](validator.json), [log](validator.txt).
Lệnh: Python stdlib `python checks/pa3/vinh/index-pa02-frontend/validate.py`.
Vinh cần upload các DOM đã render hoặc chạy lại lúc dịch vụ cho phép, đọc warnings.

**NOT RUN khác:** native browserzoom200%, screenreader, browser khácChrome;
G3/G6 hai phía/Admin/sharedstate xuyên3gói/G11/booking/payment/jobs/gallery và
fullAPIchecker vì M02/M03 chưa có source/handler trong checkout. Customer G6
vẫn thiếu staff/room display names; không suy ID thành Mai/Tuấn/Phòng B.

## Review, sửa lỗi và các lần kiểm chưa đạt

Skill requesting-code-review gọi agent chỉ đọc source; **không** peer review.
Hai findingP2 đã sửa: empty-spread không mount leaf nên không complete, selector
bìa cũ không match React facewrapper. Heading inline cũng được chỉnh cấp h3–h6,
direct pages giữ cấu trúc cũ. Lệnh/suite cuối chạy sau các sửa này.

Giữ evidence thật trước sửa: focus initial RED, validation RED, loading ảnh làm
chiều cao sách thay đổi (browser-second-attempt), ref cha chưa mount làm mở sách
lỗi (third-attempt), đã sửa bằng absolute loading overlay và nearest spread.
Các lần harness trước gồm selector ready sai, screenshotfile transient Windows,
native hidden unsupported; buffered imagewrite retry chỉ ghi file, không retryPOST.
Một lần resumevideo timeout chưa tái hiện độc lập; isolated và full cuối đạt,
không tự quy lỗi cụ thể hoặc xóa lịch sử thất bại. extended early assertions về
scrollY tuyệt đối được thay bằng kiểm focus/draft/textarea trong viewport, vì
native anchoring thay scrollY đúng theo chiều cao nội dung. InitScript test thêm
token chỉ ở http(s), tránh pageerror localStorage của about:blank trong harness.

## Vinh tự kiểm và việc gửi nhóm

1. Mở buildpreview thật, xem PA02/PA03, thử book nhanh/note/dialog/keyboard/video
   tab thật, zoom200% và upload DOM W3C. Chưa coi issue Done khi còn nghiệm thu.
2. Nhờ Nguyên review shared layout/focus và các exports nội dung chat, bàn giao
   handler/seed + contract Customer G6 tên staff/room. Tân review điểm nối shell/
   routes trước tích hợp; không nhận đồng đội đã đồng ý khi chưa có phản hồi.
3. Tự xem diff/manifest rồi GitHub Desktop commit:
   `feat(catalogue): preserve PA02 service layout and interactions`.

[Handoff/interface/file trách nhiệm](../../../../docs/handoffs/vinh.md#pa3-m01-index-pa02-f3)
· [Manifest](manifest.json) · [Scope/hash/static](static-check.json)
· [Prompt thật](../../../../brief.md#pa3-m01-index-pa02-f3)
· [AI-LOG](../../../../AI-LOG.md#pa3-m01-index-pa02-f3).

Dừng sau frontend; không tự Git mutation hoặc bắt đầu giai đoạn tiếp theo.
