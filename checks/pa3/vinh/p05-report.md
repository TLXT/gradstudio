# P05 — kết quả thực tế

Lê Thái Vinh — 24120157 — M01/#25. HEAD trước/sau: `4f35d1eea1c21f5c4f076b72c895dca4e4175df7`.
P05 chưa commit, không tự thao tác Git. Mock/contracts thuộc HEAD, giữ nguyên.
Prompt 2026-12-02T11:30:47.243+07:00; Vinh cho phép bộ dependency lúc 2026-12-02T11:33:00.495+07:00.

## Lệnh và kết quả

| Lệnh | Kết quả đã quan sát |
| --- | --- |
| npm install --no-fund (cwd client) | 24 packages, audit25, 0 vulnerabilities; không nâng npm/global |
| npm --prefix client ls --depth=0 | Đúng 5 direct deps phiên bản Vinh đồng ý, [output](p05-dependencies.txt) |
| node --test --test-reporter=tap checks/pa3/vinh/p05-core.test.mjs | 10/10 PASS, 0 fail/skip; [TAP](p05-core.tap) |
| npm --prefix client run build | exit0, Vite8.4.1, dist build từ source cuối; [log](p05-build.txt) |
| node checks/pa3/vinh/p05-browser.mjs | Node24.22.1/Chrome có sẵn; 10/10 nhóm PASS, dev5173/preview4173/mock3001; [stdout](p05-browser.txt), [JSON](p05-browser-results.json) |
| python checks/pa3/vinh/p05-validate.py | W3C Nu chính thức, 8 rendered DOM PASS: 0 errors/0 warnings; [JSON + hashes](p05-validator.json) |

Browser runner dùng Playwright ngoài project; mặc định đường dẫn runtime hiện
có trong script, máy khác đặt PA3_PLAYWRIGHT_MODULE/PA3_BROWSER. Không thêm test
dependency vào client. Cần 3001/4173/5173 trống, không tự dừng process của người khác.
Runner chỉ khởi động/dừng child server của mình, và đổi MOCK_MODE qua restart.

## Phạm vi đã kiểm

- Năm demo accounts/4 roles qua form thật; role home đúng từ API; token persist,
  /me restore/F5, logout/Back/direct path. Sai role Forbidden, unknown NotFound;
  protected signed-out sign-in rồi quay lại cùng query/hash.
- API client chỉ relative /api, Bearer/abort/no retry, 400 fieldErrors/conflicts;
  returnTo ngoài app/route lạ bị loại. Token+generation chặn 401/response cũ.
- Form visible labels, validation Unicode đúng contract, focus lỗi, sai password
  giữ draft; slow in-flight submit đôi chỉ một POST. Empty không có data fallback.
- /me500 và network không xóa token; Retry sau restart normal không reload;
  token sai401 xóa phiên. Public catalogue có loading/error Retry/empty;
  nested packages/features có empty. Dữ liệu lấy từ API, không import seed vào UI.
- 27 phép đo route/account/width ở 360/768/1280, h1/main/labels,
  tap targets>=44px ở360, ảnh/font local, không horizontal overflow hoặc pageerror.
  39 request mock thật trong [HTTP log](p05-http.log), mode trong JSON.
- Saved rendered HTML và screenshots p05-*.png; W3C kiểm DOM cả catalogue,
  sign-in, bốn home, Forbidden, NotFound. Không chỉ kiểm dist/index.html.

400 UI field mapping dùng browser route.fulfill fixture (đúng envelope contract),
network case dùng route.abort; không nhận đó là response HTTP từ mock hoặc sửa
mock. Normal/login/modes/roles/restart còn lại gọi mock thật. Unit state/API cũng
dùng injected fetch/storage để kiểm các race khó tái hiện; không thay kiểm browser.

## Lỗi thực tế đã tìm và sửa

- RED ban đầu: chưa có client modules, ERR_MODULE_NOT_FOUND [TAP](p05-red.tap).
- Browser đầu phát hiện skip link cao25.59px; đã cho44px và thêm focus/hidden
  styles. [Lượt lỗi thật](p05-browser-first-attempt.json) giữ nguyên.
- Runner từng chờ lại exit của child đã dừng bằng signal ở cleanup; đã kiểm
  signalCode trước khi chờ. Lượt stdout [cleanup attempt](p05-browser-cleanup-attempt.txt)
  không được nhận là process exit0; JSON cuối là lượt rerun thành công.
- Review agent nội bộ tìm late401 cùng account/token mock ổn định xóa phiên mới.
  [Regression RED](p05-regression-red.tap) có9pass/1fail. API chụp generation khi
  gửi và guard so token+generation; retest10/10, reviewer xác nhận fix. Không có
  approval Nguyên/Tân, không tự chấm điểm.
- Khi xem ảnh360, logo từng bị ép vỡ chữ. Đã giữ logo một dòng và thêm phép đo
  brand height vào suite; build/browser/W3C evidence được lấy lại từ bản cuối.

## Giới hạn

G1 đầy đủ (extras/reviews/album/layout), G3/CustomerG6 và feature M02/M03/G4–G11:
chưa làm/chưa tích hợp; không dựng source của peer. Full checker/ba gói: NOT RUN.
Native browser zoom200%, screen reader và browser khác Chrome: NOT RUN.
Có home G2 không có nghĩa feature role đã hoàn tất. Không đổi docs/api/mock để
UI chạy. Handoff/quyết định tạm phải được đồng đội review trước merge/Done.

Kiểm tĩnh cuối: `node checks/pa3/vinh/p05-verify.mjs` exit0, 9 nhóm đạt.
[Manifest](p05-manifest.json) có hash 46 file source/build/tool thực tế, xác nhận
contract/mock và lịch sử trước không sửa, đúng bộ dependency được phép,
prompt nguyên văn/timestamp, HTML/screenshot khớp evidence, local links/7mục và
`git diff --check` exit0. [Output kiểm tĩnh](p05-static.txt).
