# Mock GradStudio — P04 / M01

Mock core, auth và catalogue dùng Node built-ins, không cần `npm install`.
Mốc contract tạm thời: `091f4a131e5c0ecb0a31db51659adb8c327fd0d6`.
Vinh triển khai theo ủy quyền tự quyết trước của nhóm; chưa ghi nhận Nguyên/Tân
đã review hoặc baseline cả ba gói đã được duyệt.

## Chạy

Từ repo root:

```powershell
node mock/server.mjs
```

Mặc định cổng 3001, mode normal. Thông báo startup đi stderr, mỗi response hoàn
tất ghi đúng một dòng `METHOD /path?query STATUS` vào stdout; không log body,
password hoặc Bearer. Ctrl+C để dừng đúng process đã chạy.

```powershell
$env:PORT = '3001'
$env:MOCK_MODE = 'slow'
node mock/server.mjs
```

Đổi mode phải restart mock. Sau kiểm tra, trả `MOCK_MODE` về `normal`.
PORT nhận 0–65535; 0 xin cổng tạm do hệ điều hành chọn, dùng trong test.
Mode/PORT không hợp lệ làm startup thất bại, không âm thầm đổi cấu hình.

## Endpoint đang có trong checkout

| Method | Path | Quyền |
| --- | --- | --- |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | customer/admin/staff/superadmin đã đăng nhập |
| GET | `/api/catalogue` | Public; không bắt đăng nhập khi Bearer sai |

Năm account/IDs/password và success/error shapes theo `docs/api/01-auth.md`;
catalogue theo `02-catalogue.md`. Token demo dạng `token-<user.id>` được đối chiếu
với cùng `state.users`, không dùng session map cần login trước. Năm seed accounts
giữ token hợp lệ sau restart. Đây là mock local, không là auth backend thật.

## Mode và state

- normal chờ 150 ms; slow chờ 2.000 ms.
- error chờ 150 ms rồi trả 500 MOCK_ERROR cho mọi API request trừ POST login;
  login vẫn validate và trả success/error theo contract.
- empty chờ 150 ms, project mọi array trong response thành `[]` cả nested object,
  giữ object/scalars/status. Không sửa state gốc. Login/me không có arrays nên
  success shape không đổi; `fieldErrors` là object, vẫn giữ thông báo.
- `createState()` đọc các `mock/data/*.json` hiện có. Hiện chỉ users/catalogue,
  không tự dựng seed conversation/booking/job/payment/gallery thay đồng đội.
- `catalogue.json` là một nguồn chuẩn hóa: packages ở một mảng; services không
  lưu bản packages thứ hai. Response catalogue ghép theo serviceId và bỏ internal
  `price`. Giá booking `price` được suy từ `priceVnd` chỉ khi là giá cố định theo
  booking; giá “Từ”/theo người/chưa báo giá có price nội bộ null.
- RAM của một instance dùng chung cho các handlers. Restart đọc lại JSON seed;
  không ghi mutation xuống đĩa. Account mới chỉ trong RAM không tồn tại sau restart.

## Interfaces thực tế

| File/export | Cách dùng |
| --- | --- |
| `server.mjs`: `createMockServer({state, mode, log, planBookingWork})` | Async, trả `node:http.Server` chưa listen; chỉ một object state cho các handlers. |
| `server.mjs`: `readConfig(env)` | Trả `{port, mode}`, validate PORT/MOCK_MODE. |
| `lib/state.mjs`: `createState(dataDirectory?)` | Async, fresh RAM state từ seed, một users array. |
| `handlers/auth.mjs`: `authRoutes` | Login/me route metadata và handle. |
| `handlers/catalogue.mjs`: `catalogueRoutes` | Public catalogue projection. |
| `lib/http.mjs` | MockError, serializer giữ fieldErrors/conflicts; JSON/cache headers và role guard. |
| `lib/auth.mjs` | Token/public user/Bearer dùng chung users store. |
| `lib/modes.mjs` | Delay và empty projection không mutate state. |

Core chỉ tải `mock/lib/m02-routes.mjs` khi file đó **thực sự tồn tại trong checkout**,
export `m02Routes` hợp lệ và có đủ bốn seed M02 đã bàn giao. Hiện không có file
này, nên không đăng ký M02; các API M02 chưa hiện hữu trả 404 ở normal mode.
Không lấy bản PR/cache ngoài checkout để giả rằng đã tích hợp.

Route M02 đã bàn giao dự kiến có method/path/roles/handle; core truyền
`{state, user, params, query, body, planBookingWork}`, query là URLSearchParams,
body JSON được parse. Handler trả `{status, body}` hoặc ném lỗi. Shared callback
jobs/reminders và M03 registration chưa có source/interface tại checkout; cần
tích hợp trong lượt riêng khi owner bàn giao. G11 dùng state.users là yêu cầu
interface, chưa có phép thử G11 handler thật ở P04.

Serializer dùng machine codes đã có trong contract M01; 409 không có code riêng
giữ CONFLICT. Mapping machine code 503 và RESOURCE_CONFLICT của M02/M03 vẫn cần
contract trước tích hợp, không tự coi generic fallback là vấn đề đã được chốt.

## Kiểm lại P04

```powershell
node --test --test-reporter=tap checks/pa3/vinh/p04-core.test.mjs
node checks/pa3/vinh/p04-contract-check.mjs
```

Runner checker gọi nguyên bản `tools/contract-check.mjs` với `--only 01-auth.md`
và `--only 02-catalogue.md`, bật `--strict-values`, mỗi file một fresh normal
process. Auth runner dùng port mặc định 3001, catalogue dùng PORT=0. Cần port
3001 trống; không dừng process không thuộc lượt kiểm.

Đã chạy core bằng Node v24.14.1: 12 ca con đạt. Checker v24.14.1 trên máy này
có assertion libuv khi process catalogue thoát dù JSON ghi 0 FAIL. Chạy nguyên
tool bằng Node v24.22.1 đã có sẵn cho cả 9/9 auth và 2/2 catalogue, exit 0.
Không đổi PATH, cài runtime hoặc sửa tool. Đường dẫn runtime đã dùng và command
đầy đủ lưu trong `checks/pa3/vinh/p04-checker-results.json`.

`--only` bỏ phép kiểm coverage toàn index: kết quả trên chỉ M01, không phải
21 endpoint hoặc cả ba gói đã PASS. Full API/G11/booking/M03/browser: **NOT RUN**.
Evidence và giới hạn: [báo cáo P04](../checks/pa3/vinh/p04-report.md).

## Catalogue presentation — INDEX-PA02-M2 (02/12/2026)

Metadata video/slideshow/album dùng contract đã commit tại
`61b508617b5d5102b662293050bfb77acaad2657`. Seed catalogue chuẩn hóa có27ảnh
tổng cộng (thêm24),3cặpPolaroid/ghi chú,3album/9lượt/18trang,video/poster và
metadata thẻgói. Handler GET catalogue project presentation từ cùng state;
không đọc docs/HTML lúc chạy, không thêm store/resource/endpoint của đồng đội.
Auth/users/core/modes giữ nguyên. Giá/quota/IDs cũ không đổi.

Empty mode sẵn có làm slides/albums/sourcePhotoIds và mọi nested lists thành[]
trong response, không sửa seed/RAM. Videoobject/scalars/creatornull được giữ.
Auth/login/me không có list nên successshape không đổi; error mode vẫn cho
login hoạt động, cácAPI khác500. Token5demoaccounts đã kiểm qua restart thật.

Chỉ metadata được phục vụ bởi mock. 27ảnh/MP4/poster nguồn PA02 còn nguyên;
26bảncopy /shared/ mới (24ảnh+video+poster) chưa đưa vào client/public ở lượt
mock. Phần đó cùng playback/layout/focus sẽ làm ở giai đoạn frontend sau khi
người dùng commitmock. Không tuyên bố UI/media đã hoàn thành.

```powershell
node --test --test-reporter=tap checks/pa3/vinh/index-pa02-mock/http.test.mjs
node checks/pa3/vinh/index-pa02-mock/checker.mjs
```

Đã chạy HTTPtests với Node24.14.1:8/8 gồm7HTTP +1unit nestedprojection;
checker dùng Node24.22.1 đã có sẵn: auth9/9,catalogue2/2,strictvalues. Runner
checker giữ cùng một freshnormal mockPORT0 qua hai resourcefiles; --only bỏ
coverage toànindex, không chứng minh M02/M03 đã tích hợp. Không chạy lại writer
P04 cũ để tránh ghi đè evidence hoặc chiếm port3001. Log/report tại
[INDEX-PA02-M2](../checks/pa3/vinh/index-pa02-mock/report.md).

## Changes

| Ngày Việt Nam | Người | Nội dung và lý do |
| --- | --- | --- |
| 02/12/2026 | Vinh — M01/P04 | Tạo core/config/state/auth/catalogue/modes và seed đúng contract đã commit; thêm kiểm tra/evidence. Chỉ đăng ký peer handler có thật, giữ thiếu M02/M03 là NOT RUN; không sửa endpoint/schema. |
| 02/12/2026 | Vinh — M01/INDEX-PA02-M2 | Cập nhật seed/projection catalogue theo contract61b508617b5d5102b662293050bfb77acaad2657; kiểm7HTTP+1unit,checker auth9/catalogue2; giữ core/auth/users/modes, không frontend hoặc resourcepeer. |
