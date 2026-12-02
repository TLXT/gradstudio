# P06 — G1 catalogue công khai

Vinh — 24120157 — M01/#25. Mốc trước sửa `590a36dda159b1d044461b479c3dafdae84c6f8e`, Vinh_issue sạch.
Prompt thật 2026-12-02T12:00:36.019+07:00. Chưa commit/merge; không sửa docs/api/mock/dependency/shared auth/router/CSS.

## Lệnh và kết quả

| Lệnh từ repo root | Kết quả |
| --- | --- |
| node --test --test-reporter=tap checks/pa3/vinh/p06-core.test.mjs | 5/5, [TAP](p06-core.tap) |
| node --test --test-reporter=tap checks/pa3/vinh/p05-core.test.mjs | G2 regression10/10, [TAP riêng P06](p06-g2-regression.tap) |
| npm --prefix client run build | exit0, [log](p06-build.txt); source/build cuối cùng khớp hash manifest |
| node checks/pa3/vinh/p06-browser.mjs | 8nhóm đạt, [stdout](p06-browser.txt)/[JSON](p06-browser-results.json) |
| python checks/pa3/vinh/p06-validate.py | W3C4states, 0errors/0warnings, [JSON/hashes](p06-validator.json) |

Node24.14.1 chạy unit/build; browser runner dùng Node24.22.1 và Chrome/Playwright
có sẵn ngoài project. Không cài dependency mới. Máy khác đặt PA3_PLAYWRIGHT_MODULE/
PA3_BROWSER theo runner. Cần cổng3001/4173/5173 trống, không dừng process người khác.
Runner chỉ dừng child của mình; restart mock để đổi mode, không sửa source/seed.

## Đã kiểm

- Normal trên dev/preview: không đăng nhập vẫn thấy studio/process/services/
  packages/extras/photos/reviews. Một GET catalogue khi chờ, không fetch riêng từng
  nested list. 27 request mock thực tế trong [HTTP log](p06-http.log), mode trong JSON.
- Slow2s: loading từng section; error500: từng section Retry, normal lại rồi Retry
  không reload; double click Retry chỉ một GET. Empty: giữ object studio nhưng mọi
  list rỗng, có empty ở hero/gallery/process/extras/reviews/services, không fallback.
- Nested-empty fixture: packages/features/included extras/ảnh dịch vụ trong package
  rỗng đúng empty. Image abort+Retry và malformed response không crash/hotlink.
  Các case này là browser route fixtures trên contract, không nhận là mode/mock
  response nguyên gốc; không sửa mock/contract để tạo ca kiểm.
- 12 phép đo normal/slow/error/empty tại360/768/1280: h1/main/keyboard/44px/ảnh local và
  không tràn ngang. Ảnh normal được scroll để lazy-load trước khi đo/chụp.
  [Contrast đo computed colors](p06-contrast.json): các giá/credit/nhãn đạt>=4.5.
- CTA Router Link tới /customer; signed-out sign-in rồi quay lại; wrong role
  Forbidden. Năm demo accounts login/G2 được kiểm lại; chưa gửi chat/request G3.
- W3C kiểm HTML đã render normal/error/empty/nested-empty, không dùng dist shell.
  Screenshots p06-catalogue-360/768/1280.png, p06-empty-360/768/1280.png,
  p06-error-360/768/1280.png, p06-slow-360/768/1280.png và p06-slow-ready.png;
  13 ảnh khớp lượt browser cuối.

## Lượt chưa đạt / review thật

- RED trước source: model.js chưa có, [TAP](p06-red.tap).
- Browser lần đầu timeout matcher CTA do khoảng trắng accessible name; sửa
  matcher regex whitespace, không sửa UI để ép test. [JSON](p06-browser-first-attempt.json).
- Nu lần đầu:1error tại aria-label trên p điểm review. Đã bỏ aria-label và viết
  nhãn “Điểm” thành text nhìn thấy; build/browser/Nu chạy lại. [JSON lỗi thật](p06-validator-first-attempt.json),
  [HTML cũ](p06-catalogue-first-attempt.html); bốn HTML .rendered.html là bản cuối.
- Reviewer agent read-only chạy unit5/5, không finding actionable trong catalogue;
  không chạy browser/Nu. Không coi review đó là Nguyên/Tân approval hay tự chấm điểm.

## Assets và quyết định tạm

Ba ảnh vật thể/bối cảnh copy nguyên bản local PA02, metadata hoàn toàn từ API;
[asset sources](../../../client/public/shared/ASSET-SOURCES.md) giữ tác giả/kích thước/
nguồn/license. Đã đọc ba trang ảnh và [Pexels License](https://www.pexels.com/license/)
ngày02/12/2026; ghi ảnh tham khảo, không nhận studio tự chụp hoặc tác giả chứng thực.
Font giữ bundled P05/OFL. Không hotlink/CDN/network asset; credit href không fetch lúc render.

Contract chỉ photos[].serviceId, không có package.photos: hiển thị nhãn “Ảnh tham
khảo của dịch vụ” cho package; không tự thêm API/schema. Không bịa duration/quota
null hoặc cộng lại extra bao gồm; review isDemo có nhãn minh họa.

CTA chỉ bridge /customer đang có; chat/G3/CustomerG6 thiếu source, chưa gửi request
và không giả đã kết nối. Không giữ slot trước deposit/recheck. Video/album nhiều
trang PA02 thiếu metadata, không lấy hardcode cũ làm dữ liệu. Các điểm này cần
Nguyên/Tân review sau; không phải đồng thuận đã xác nhận.

NOT RUN: chat/request thật/G3–G11, full API và ba gói, nativezoom200/screenreader/
browser khác Chrome.

Kiểm tĩnh cuối: `node checks/pa3/vinh/p06-verify.mjs` exit0,8nhóm đạt; hash56file
source/build/tool trong [manifest](p06-manifest.json), [stdout](p06-static.txt).
Xác nhận HEAD/index/contract/mock/dependencies/shared source không đổi, lịch sử
giữ nguyên và một prompt P06 nguyên văn4399ký tự khớp hash từ message thật;
ảnh/HTML/build và local links khớp, git diff --check exit0.
