# API GradStudio PA03

Index của bản tích hợp M01, M02 và M03. Chi tiết trường, giới hạn, điều kiện nghiệp vụ và cặp ví dụ nằm trong từng resource.

## Request và response

- Base path là `/api`. Ứng dụng gọi đường dẫn tương đối. Vite dev và preview chuyển tiếp đến HTTP mock, mặc định cổng 3001.
- Endpoint cần tài khoản gửi `Authorization: Bearer <token>`. Lấy user và role từ login hoặc auth/me. Catalogue là public. Logout xóa phiên trong trình duyệt.
- Request/response nghiệp vụ dùng JSON UTF-8, trừ upload preview bằng multipart/form-data. Response JSON có Cache-Control: no-store. Giá là số nguyên VND, thời gian lịch có offset múi giờ. Quy tắc độ dài theo từng resource.
- Tài khoản và role hiện hành nằm trong [Demo accounts](../../FRONTEND.md#demo-accounts). Giữ tên ví dụ khớp bảng khi chạy checker.

## Định dạng lỗi

Mọi lỗi dùng cùng envelope. Tên trường lỗi giữ dạng dot path khi dữ liệu lồng. Lỗi không gắn trường có fieldErrors rỗng.

```json
{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu chưa hợp lệ.","fieldErrors":{"reminderOffsetHours":"Nhập từ 1 đến 168 giờ."}}}
```

| Field | Kiểu và quy tắc |
| --- | --- |
| `error.code` | String máy đọc, theo bảng dưới. |
| `error.message` | String tiếng Việt hiện cho người dùng; không stack trace/credentials. |
| `error.fieldErrors` | Object key trường → một string/trường. Luôn có, mặc định `{}`. Giữ cả key lồng như `message.request.shootTypeId`, `schedule.shoot.endsAt`. Tất cả endpoint và cả lỗi transport dùng cùng trường này. |
| `error.conflicts` | Array tùy chọn; có mặt khi lỗi kèm xung đột tài nguyên. Mỗi item gồm resourceType (`staff`, `room`, `studio`), resourceId, startsAt, endsAt, reason theo code schedule. Không bỏ message/reason khi empty mode làm list rỗng. |

| HTTP | `error.code` | Khi dùng |
| --- | --- | --- |
| 200 | Không có error | Đọc dữ liệu, login hoặc mutation thành công. |
| 201 | Không có error | Tạo hội thoại/tin/proposal/booking/Admin theo resource M02. |
| 400 | `VALIDATION_ERROR` | Thiếu/sai kiểu/giới hạn/trường dư/query/body không hỗ trợ, có lỗi từng trường. |
| 400 | `INVALID_JSON` | Body không parse được JSON, fieldErrors `{}`. |
| 401 | `INVALID_CREDENTIALS` | Login sai email/password hợp lệ về cấu trúc; không tiết lộ trường nào sai. |
| 401 | `UNAUTHENTICATED` | Protected request thiếu/sai token hoặc token không còn trỏ tới user tồn tại. |
| 403 | `FORBIDDEN` | Sai role. M02 dùng 404 cho Customer đọc entity của người khác; không tự đổi thành 403. |
| 404 | `NOT_FOUND` | Path/entity không tồn tại hoặc entity ngoài ownership theo resource M02. |
| 405 | `METHOD_NOT_ALLOWED` | Path có thật nhưng method không hỗ trợ, kèm header Allow theo endpoint. |
| 409 | `CONFLICT`, `RESOURCE_CONFLICT` hoặc code nghiệp vụ | Sai trạng thái, xung đột tài nguyên hoặc điều kiện nghiệp vụ. Code riêng được mô tả ở từng resource. |
| 413 | `PAYLOAD_TOO_LARGE` | JSON của các endpoint M02/M03 vượt 64 KiB. |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | Endpoint JSON nhận Content-Type không được hỗ trợ. |
| 500 | `INTERNAL_ERROR` | Lỗi server nội bộ; fieldErrors `{}`, không báo thành công. |
| 500 | `MOCK_ERROR` | MOCK_MODE=error, mọi API request trừ POST login; message `Server giả đang ở chế độ lỗi.`, fieldErrors `{}`. |
| 503 | `BOOKING_WORK_UNAVAILABLE` | Adapter công việc của booking trả lỗi hoặc chưa có. |

## Endpoint

| Method | Path | Roles | Resource / nguồn | Trạng thái |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/login` | Public | [01-auth.md](01-auth.md#login) | M01 · đã đăng ký trên nhánh test |
| GET | `/api/auth/me` | customer, admin, staff, superadmin | [01-auth.md](01-auth.md#me) | M01 · đã đăng ký trên nhánh test |
| GET | `/api/catalogue` | Public | [02-catalogue.md](02-catalogue.md#catalogue) | M01 · đã đăng ký trên nhánh test |
| GET | `/api/conversations` | admin, customer (chỉ hội thoại mình) | [03-chat.md](03-chat.md) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/conversations` | customer | [03-chat.md](03-chat.md) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/conversations/{conversationId}` | admin, customer sở hữu | [03-chat.md](03-chat.md) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/conversations/{conversationId}/messages` | admin, customer sở hữu | [03-chat.md](03-chat.md) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/conversations/{conversationId}/proposals` | admin | [03-chat.md](03-chat.md) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/conversations/{conversationId}/proposals/{proposalId}/decision` | customer sở hữu | [03-chat.md](03-chat.md) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/schedule/resources` | admin; query date bắt buộc | [04-schedule.md](04-schedule.md) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/schedule/check` | admin | [04-schedule.md](04-schedule.md) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/bookings` | admin, customer (chỉ booking mình) | [05-bookings.md](05-bookings.md) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/bookings/{bookingId}` | admin, customer sở hữu | [05-bookings.md](05-bookings.md) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/bookings` | admin | [05-bookings.md](05-bookings.md) | M02 · đã đăng ký trên nhánh test |
| PATCH | `/api/bookings/{bookingId}/schedule` | admin | [05-bookings.md](05-bookings.md) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/bookings/{bookingId}/cancel` | admin | [05-bookings.md](05-bookings.md) | M02 · đã đăng ký trên nhánh test |
| PATCH | `/api/bookings/{bookingId}/final-link` | admin | [05-bookings.md](05-bookings.md) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/admins` | superadmin | [10-admins.md](10-admins.md) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/admins` | superadmin | [10-admins.md](10-admins.md) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/settings` | superadmin | [11-settings.md](11-settings.md) | M02 · đã đăng ký trên nhánh test |
| PUT | `/api/settings` | superadmin | [11-settings.md](11-settings.md) | M02 · đã đăng ký trên nhánh test |

| POST | `/api/bookings/{bookingId}/payments` | customer | [06-payments.md](06-payments.md) | Đã đăng ký trên nhánh test |
| GET | `/api/payments/{paymentId}` | customer | [06-payments.md](06-payments.md) | Đã đăng ký trên nhánh test |
| POST | `/api/payments/{paymentId}/gateway-result` | customer | [06-payments.md](06-payments.md) | Đã đăng ký trên nhánh test |
| GET | `/api/me/reminders` | customer | [07-reminders.md](07-reminders.md) | Đã đăng ký trên nhánh test |
| GET | `/api/me/jobs` | staff | [08-jobs.md](08-jobs.md) | Đã đăng ký trên nhánh test |
| GET | `/api/jobs/{jobId}` | staff | [08-jobs.md](08-jobs.md) | Đã đăng ký trên nhánh test |
| PATCH | `/api/jobs/{jobId}` | staff | [08-jobs.md](08-jobs.md) | Đã đăng ký trên nhánh test |
| POST | `/api/jobs/{jobId}/previews` | staff | [08-jobs.md](08-jobs.md) | Đã đăng ký trên nhánh test |
| GET | `/api/bookings/{bookingId}/gallery` | customer | [09-gallery.md](09-gallery.md) | Đã đăng ký trên nhánh test |
| PUT | `/api/bookings/{bookingId}/gallery/selection` | customer | [09-gallery.md](09-gallery.md) | Đã đăng ký trên nhánh test |
| POST | `/api/bookings/{bookingId}/receive` | customer | [09-gallery.md](09-gallery.md) | Đã đăng ký trên nhánh test |
| GET | `/api/previews/{previewId}/file` | khách của booking, staff có việc trên booking, admin | [09-gallery.md](09-gallery.md) | Đã đăng ký trên nhánh test |

## CORS (PA#4, server Express)

CORS là quy tắc của trình duyệt về việc trang ở origin nào được gọi API này. Origin là bộ ba giao thức, tên miền và cổng, ví dụ `http://localhost:4173`.

- Server chỉ cho các origin có trong biến môi trường `CORS_ORIGIN` (một hoặc nhiều origin, cách nhau bằng dấu phẩy, so khớp chính xác từng ký tự). Không bao giờ trả `Access-Control-Allow-Origin: *` và không phản chiếu lại giá trị `Origin` của request.
- Request có `Origin` được phép: response có `Access-Control-Allow-Origin` bằng đúng origin đó và `Vary: Origin`. Không dùng cookie nên không có `Access-Control-Allow-Credentials`.
- Request có `Origin` khác, `Origin: null`, hoặc `CORS_ORIGIN` để trống: response không có header `Access-Control-*` nào; phần còn lại giữ như cũ (status, body, envelope lỗi).
- Preflight (`OPTIONS` có `Origin` được phép và `Access-Control-Request-Method`): 204, không body, kèm `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE`, `Access-Control-Allow-Headers: Authorization, Content-Type` và `Access-Control-Max-Age: 600`. Preflight từ origin khác không nhận header `Access-Control-*`.
- Client trong repo gọi đường dẫn tương đối `/api` qua proxy Vite nên cùng origin và không cần CORS; mục này dành cho trang ở origin khác (ví dụ preview ở cổng 4173).

## Chạy contract checker

Khởi động một mock normal mới. Chạy `node docs/pa3/requirements/contract-check.mjs --base http://127.0.0.1:3001 --strict-values`. Checker đọc README rồi 01–11 theo thứ tự, giữ state giữa các ví dụ. Tệp ví dụ dùng Bearer placeholder theo bảng tài khoản. Các ca phụ dùng seed riêng để tránh thay trạng thái GS-1024 ngoài luồng chính.

Các mode và phạm vi mock xem [mock README](../../mock/README.md). Lượt kiểm sau sửa có kết quả tại [checker log](../../checks/pa3/integration/fixes-1b6f907-checker.txt).

## Changes

| Ngày Việt Nam | Người | Nội dung và lý do |
| --- | --- | --- |
| 02/12/2026 | Vinh — M01/P02 | Tạo index draft chỉ auth/catalogue, /api/Bearer/error shape và thứ tự examples; ghi accounts là đề xuất được người dùng cho phép, chưa nhóm chốt. Chưa mock/consumer/HTTP checks. |
| 02/12/2026 | Vinh — M01/P03 | Review https://github.com/TLXT/gradstudio/pull/28 tại ad1405a4a3bd8a994aa6198415a6468e9e88a2da và https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601; thêm inventory 18 endpoint M02 chưa merge, draft conflicts/serializer/state/example-order, giữ các quyết định auth/error còn thiếu. Chưa baseline ba gói; không đổi resource M02/M03 hoặc chạy HTTP. |
| 02/12/2026 | Vinh — M01/P04 | Triển khai core/config/modes/state theo contract mốc 091f4a131e5c0ecb0a31db51659adb8c327fd0d6; chỉ ghi dấu vết mock/checks, không đổi endpoint/schema/example. Dùng mốc tạm theo ủy quyền tự quyết trước, chưa ghi nhận đồng đội duyệt; M02/M03 chưa checkout. Xem checks/pa3/vinh/p04-report.md và handoff P04. |
| 02/12/2026 | Vinh — M01/INDEX-PA02-C1 | Ghi trạng thái contract presentation catalogue mới, giữ một GET/public/error/IDs; không thêm endpoint hoặc sửa resource peer. Theo message trực tiếp Vinh và khảo sát index@2fdd9f63d97dffef3c7d9d1b58b08afbc2d1a993; chờ commit trước mock/consumer. |
| 02/12/2026 | Vinh — M01/INDEX-PA02-M2 | Triển khai seed/projection catalogue presentation đúng contract đã commit61b508617b5d5102b662293050bfb77acaad2657;27ảnh tổng(24thêm),video/slides/albums. Chỉ dấu vết mock, không đổi endpoint/schema/example/IDs/gía/quota. HTTP7ca+unitnested1ca,checker9auth/2catalogue đạt; core/auth/users/modes giữ nguyên, frontend/peer NOT RUN. Xem checks/pa3/vinh/index-pa02-mock/report.md và handoff M2. |

- 02/12/2026 · Lượt sửa sau audit PA3. Chuẩn hóa envelope lỗi chung trên mọi endpoint và lỗi đọc body. Bổ sung body M02 ở bảy ca checker, thêm tên tài nguyên đề xuất, updatedAt booking và styleFrames catalogue. Giữ method/path và role.

- 17/12/2026 · Vinh — PA#4/S3. Thêm mục CORS: chỉ origin trong `CORS_ORIGIN`, không `*`, không phản chiếu Origin, preflight 204. Không đổi endpoint, schema hay envelope lỗi; ghi trước code theo quy ước contract trước.

- 23/12/2026 · Vinh — PA#4. Chuỗi chứa ký tự NUL trong body, query hoặc path trả 400 `VALIDATION_ERROR` (trước đó trả 500). Không đổi endpoint, schema hay envelope lỗi; ghi trước test và code.

- 23/12/2026 · Vinh — PA#4/S2. Ghi nhận commit a624278 đã nới test S2 history: chuỗi kết nối loopback (127.0.0.1, localhost) có user nhưng không có mật khẩu không bị coi là secret. Không đổi server hay contract HTTP.

- 23/12/2026 · Tân — PA#4/R8. Bảng endpoint: `gateway-result` thay `test-result` (đã gỡ, xem [06-payments](06-payments.md)).

- 23/12/2026 · Tân — PA#4/S4, S5. Thêm vào bảng endpoint `GET /api/previews/{previewId}/file`; server đã có endpoint này, bảng còn thiếu.

- 23/12/2026 · Vinh — PA#4/S2, tiêu chí test. Không đổi contract HTTP hay server. Đổi cách test chạy: `resetDb` nhận cả database rỗng ở host/tên khác (máy chấm), từ chối database cloud; hai test S2 cần `git` kiểm `.gitignore` bằng cách đọc file và kết thúc sớm khi máy không cài `git` (`node:22-slim`), khi đó lịch sử không được quét.

- 23/12/2026 · Vinh — PA#4/R4, R7, ghi bổ sung về test đã đổi sau lần commit đầu; luật không đổi. R4 (`b9b8b3d`, Tân): bản đầu lấy `GS-1030` làm cọc đối chứng phải thành công, nhưng trong seed `GS-1030` trùng giờ bận của Mai, nên đổi vai hai booking (`GS-1024` là đối chứng, `GS-1030` phải bị từ chối 409). R7 (`62a0450`, `0778454`, `7315745`): đổi cài đặt bằng token Superadmin (Admin không có quyền), thay chốt chặn tên database cố định bằng chốt chung, và dùng bảng `jobs`, `reminders` thật thay cho bảng giả.

- 23/12/2026 · Vinh — PA#4, ghi bổ sung về test đã đổi; luật không đổi. Bản đầu của `n3-chat-booking`, `n3-opening-requests`, `n4-booking-mutations`, `n5-superadmin`, `r2-r3-create-booking` và `r9-reminders` chốt cứng tên database `gradstudio_nguyen_test`, nên chạy trên database khác tên thì thất bại ngay ở chốt này. Commit `0778454` thay dòng đó bằng chốt chung `assertDisposableDb` (`server/test/helpers.js`: chỉ nhận database local dùng để test, được xóa). Trong sáu file này commit chỉ đổi phần chốt và dòng import, không đổi assertion nào về R2, R3, R7, R9 hay S4. Từ `f1e333f`, chốt còn nhận database đang rỗng như của máy chấm.
