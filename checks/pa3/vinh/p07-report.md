# P07 — frontend Customer chat/request; integration NOT RUN

Vinh/24120157/M01/#25. Base HEAD `f884221677093c8ac28cdb1e60185ef680956a91`, Vinh_issue sạch trước sửa.
Prompt 2026-12-02T12:25:09.193+07:00; source P07 chưa commit. Không sửa docs/api/mock/package/lock hoặc source peer.

## Nguồn contract thật và blocker

[docs/api/03-chat.md @ ad1405a4](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md)
đã tải qua HTTP và đối chiếu handler/seed tại cùng SHA. [Metadata nguồn](p07-contract-source.json)
ghi hash/PR head/thời gian đọc; PR28 open/unmerged. Đây là mốc dùng tạm theo quyền
Vinh tự quyết trước, không phải Nguyên/Tân đã review hay local baseline đã tích hợp.
Placeholder trong prompt nguyên văn giữ nguyên; nguồn xác minh thật ghi riêng ở đây.

Checkout chỉ có mock M01: live GET/POST conversations trả404, draft vẫn giữ.
**NOT RUN:** HTTP chat list/create/detail/send thực sự thành công, Admin đọc cùng
conversation/state, ownership M02 và G3 hai phía. Không copy handler/cache ngoài
checkout vào mock, không viết server giả của Nguyên thay họ.

## Lệnh / kết quả thực tế

| Lệnh từ repo root | Kết quả |
| --- | --- |
| node --test --test-reporter=tap checks/pa3/vinh/p07-core.test.mjs | 7/7, [TAP](p07-core.tap) |
| node --test --test-reporter=tap checks/pa3/vinh/p05-core.test.mjs checks/pa3/vinh/p06-core.test.mjs checks/pa3/vinh/p07-core.test.mjs |22/22, [TAP](p07-unit-final.tap) |
| npm --prefix client run build |exit0, [log](p07-build.txt) |
| node checks/pa3/vinh/p07-browser.mjs |9nhóm đạt, [stdout](p07-browser.txt)/[JSON](p07-browser-results.json); functional chat=UI_FIXTURE |
| python checks/pa3/vinh/p07-validate.py |10rendered DOM,0errors/0warnings, [W3C JSON/hashes](p07-validator.json) |

Browser dùng Node24.22.1/Chrome/Playwright có sẵn; unit/build Node24.14.1. Không
cài dependency. PA3_PLAYWRIGHT_MODULE/PA3_BROWSER cho máy khác. Port3001 đang bận
ở lần đầu: giữ process người dùng, dùng mock PORT0 và test-only p07-preview.mjs
override proxy đến cổng riêng. Không đổi client/vite.config.js (dev/preview3001)
hoặc process3001; script chỉ dừng child của mình. [Lượt port busy](p07-port-busy.txt).

## Phân biệt live và fixtures

- 54 logrequest thật của mock checkout: auth/catalogue và chat404, [live log](p07-http-live.log).
  Không gọi chat404 là chức năng chat đã đạt. Không request spam hoặc tự retryPOST.
- 33 request UI fixture ghi method/path/body/hasBearer trong JSON riêng. Snapshot
  conv-linh-01 dựa schema/seed đã đọc tại SHA trên; fixture-created IDs chỉ trong
  checks, không là seed hay business data trong component. Fixture responses không
  triển khai handler/backend/validation/role/booking/ownership thay Nguyên.
- UI fixture kiểm cả mở bằng text và booking_request, follow-up chỉtext,400/500
  giữ draft/field association, double submit mộtPOST, clear sau201, GET/refetch
  transcript, manual refresh/no polling. Gói query phải resolve từ catalogue,
  kể cả slow/error; unknown ID không đưa vào payload. Không optimistic message.
- 24phép đo2routes×4UIresponse modes×360/768/1280: no overflow,1h1/main, labels,
  keyboard focus và44px. Checkbox hit area đo label liên kết (label44px, box19px).
  24screenshots và10DOM; normal snapshots đợi tất cả loading xong. Slow/error/
  empty chat là browser response fixtures, không nói mock chat hỗ trợ mode.
- W3C là DOM đã render, gồm live404 và9fixture snapshots, không chỉ dist/index.html.

## Review / lỗi kiểm đã xử lý

- RED trước modules: [TAP](p07-red.tap). Unit regression helper prefill RED rồi GREEN.
- Reviewer nội bộ tìm P2 mất package CTA và P3 extras báo empty khi loading/error.
  Đã giữ query packageId, validate/prefill từ API, không ghi đè user edits; extras
  dùng loading/errorRetry/readyEmpty. Reviewer tìm thêm slow path: text có thể gửi
  null trước catalogue; browser [RED thật](p07-package-regression-red.txt), đã khóa
  submit cả hai form và submit handler đến khi resolve. Reviewer xác nhận sửa,7/7.
- Hai lỗi test harness: wait native option cần attached thay vì visible; transcript
  matcher cần scope messages để không đọc textarea sớm. [Lượt1](p07-browser-first-attempt.json),
  [lượt2](p07-browser-second-attempt.json) giữ thật; không sửa product để ép test.

## Việc cần Nguyên bàn giao

Contract03/handler chat/dependencies và seed conversations của PR28 vào checkout
đúng commit; đăng ký export/state thật qua core M01, cùng users/auth/catalogue IDs.
Core đang chỉ import m02Routes khi module thật và đủ seed có mặt. Không merge
piecemeal giả có dependencies; owner bàn giao manifest/interface/contract errors.
Xác nhận unit text3000 đang UTF16 theo handler, M01 auth là codepoints; request
tiếp trong hội thoại cũ chưa contract, nên form booking_request luôn mở hội thoại mới.
Sau owner bàn giao: người dùng tích hợp bằng GitHub Desktop, rồi chạy HTTP/modes/
Admin đọc cùng hội thoại trước nghiệm thu. Chưa commit/push/merge/Done task.

NOT RUN thêm: CustomerG6 accept/decline, nativezoom200/screenreader/otherbrowsers.
Kiểm tĩnh cuối `node checks/pa3/vinh/p07-verify.mjs`: exit0,8nhóm đạt, hash70file
source/build/tools trong [manifest](p07-manifest.json), [stdout](p07-static.txt).
Xác nhận không đổi contract/mock/deps/shared auth/API/CSS/config, history/HEAD/
index giữ nguyên, một prompt4720ký tự đúng nguyên văn/timestamp, HTML hashes/
24ảnh/links/7mục FRONTEND và git diff --check đạt. Back/F5 cả hai route mới đã
kiểm với M01 thật (chat vẫn404), không cần fixture để chứng minh điều hướng.
Các giới hạn HTTP chat/Admin/fullG3 NOT RUN ở trên vẫn giữ nguyên.
