# Handoff PA#3 M03 · G7–G9

Trần Lê Xuân Tân · 24120136 · [Issue #27](https://github.com/TLXT/gradstudio/issues/27). Contract M03 commit cục bộ tại `003c0d1d4d575c16b28ec2060f94d61d0e462ee1` trên `feature/pa3-m03-tan`, trước commit mock M03. Source M02 đối chiếu tại `origin/feature/Nguyen_Issue` (`ad1405a`). [PR #28](https://github.com/TLXT/gradstudio/pull/28)

Lần kiểm tra qua GitHub API công khai đọc được [Discussion #29](https://github.com/TLXT/gradstudio/discussions/29) và [bình luận cập nhật](https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601) của Tân. Các quyết định M03 áp dụng theo yêu cầu hiện hành đã lưu trong `brief.md`.

## Frontend G7 · đăng ký vào core

G7 có năm route export từ ba feature. App entry ở checkout hiện mới có trang chủ và route không tìm thấy. Vinh đăng ký các route G7 dưới layout khách khi ghép auth và API client chung. Mỗi factory trả `RouteObject[]` với path tuyệt đối, dùng với `useRoutes` hoặc registry React Router hiện có.

| File | Export |
| --- | --- |
| [customer-bookings/routes.jsx](../../client/src/features/customer-bookings/routes.jsx) | `createCustomerBookingRoutes({ request, useAuth, signInPath })`. List, detail, lịch theo giờ studio, giá và thao tác mở phiên cọc. |
| [customer-bookings/g7-data.js](../../client/src/features/customer-bookings/g7-data.js), [g7-state.js](../../client/src/features/customer-bookings/g7-state.js), [g7-ui.jsx](../../client/src/features/customer-bookings/g7-ui.jsx), [g7.css](../../client/src/features/customer-bookings/g7.css) | Định dạng dữ liệu và lỗi, đọc có Retry/abort, khóa thao tác đang gửi, guard và giao diện chỉ trong các màn G7. |
| [customer-reminders/routes.jsx](../../client/src/features/customer-reminders/routes.jsx) | `createCustomerReminderRoutes({ request, useAuth, signInPath })`. Mốc gửi, mốc chuẩn bị, kênh và trạng thái email từ API. |
| [payments/routes.jsx](../../client/src/features/payments/routes.jsx) | `createPaymentRoutes({ request, useAuth, signInPath })`. Hai route đọc phiên theo ID. Trang kết quả đọc lại booking cho cọc hoặc gallery cho khoản còn lại. |
| [payments/payment-start.jsx](../../client/src/features/payments/payment-start.jsx), [payments/api.js](../../client/src/features/payments/api.js) | `PaymentStart({ request, bookingId, kind, onRecheck? })` và các hàm đọc đường dẫn phiên/gửi request theo contract. G9 đặt nút này trong trang gallery khi API trả `canPayBalance=true`, với `kind="balance"`. |

- `request(path, { method?, body?, signal? })` có chữ ký giống request truyền cho factory M02. Client chung gửi Bearer, mặc định GET, encode body object thành JSON và trả body JSON khi HTTP thành công. Khi lỗi, giữ HTTP status và envelope `error.code/message/fields/conflicts`, ví dụ `Error` có `status` và `body`. Giữ callback `request` ổn định qua các lần render của cùng phiên.
- Truyền hook auth chung qua `useAuth`. Giá trị feature đọc là `{ status, user }`, trong đó `status="loading"` khi đang khôi phục phiên và `user=null` khi chưa đăng nhập. Với người dùng đã xác thực, `user` có `id` và `role`. Role `customer` mới mount các màn và gửi API. Nếu core dùng tên trường khác, chuẩn hóa ở chỗ gọi factory. `signInPath` là path đăng nhập thật của core nếu đã có. Link gửi `location.state.from` để đăng nhập xong có thể quay lại URL trực tiếp.
- Đăng ký cả ba factory với cùng object tham số. Giữ BrowserRouter và dùng menu khách trỏ `/bookings`, `/account/reminders`. Payment đi theo `targetUrl` và `returnUrl` cùng origin của API. Sau gửi kết quả thử, thay entry test bằng entry result để Back quay lại bước trước. G7 đọc lại API khi vào trang, gồm mở trực tiếp và F5.
- Khi khởi tạo hoặc POST kết quả lỗi, giữ dữ liệu nhập, hiện lỗi cạnh trường và cho thử lại. `RESOURCE_CONFLICT` lấy lý do từ API và giữ phiên chờ. Nếu phiên đã chốt bởi lần gửi khác, mở trang kết quả để đọc trạng thái đã lưu. Booking chỉ hiển thị “Đã đặt lịch” từ GET booking. Sau lỗi hoặc hủy/thoát, links quay về booking nếu biết ID, hoặc về danh sách.

### Dữ kiện còn thiếu và xác minh G7

- `GET /api/bookings` và `GET /api/bookings/{bookingId}` đã có ở `bookingRoutes` của `ad1405a`, chưa vào checkout này. Mock M03 đã export routes cho payments và reminders. Cần `mock/server.mjs` M01 đăng ký cả M02/M03 cùng auth, state, mode, serializer và helper `confirmDeposit`. Frontend còn thiếu auth hook/API client chung và đăng ký route trong shell. Phần này chỉ bàn giao interface.
- Quy tắc HTML/CSS tĩnh qua `file://`, JS tùy chọn và đổi vai demo trong `AGENTS.md` áp dụng PA2. Khi Vinh cập nhật mục PA3, ghi React/Vite trong `client/`, React Router, auth hook/API client chung, API-first với contract → mock → frontend, routes chạy qua localhost và đổi tài khoản qua đăng xuất/đăng nhập. Lượt G7 áp dụng yêu cầu PA3 trực tiếp.
- `npm.cmd run build` ở `client/` pass cho shell. Kiểm riêng phần G7 bằng `npm.cmd run build -- --config .g7-verification-20261202/vite.config.js` rồi `node.exe .g7-verification-20261202/check.mjs` với Playwright có sẵn trong môi trường Codex. Harness tạm đã được gỡ sau kiểm tra. Edge headless chạy bản đó với request fixture gửi Bearer và điều phối HTTP qua handler M02 lấy nguyên từ `ad1405a` và handler M03 tại `bb00afe`. Tạo GS-1024 qua POST booking M02 từ proposal đã đặt ở trạng thái accepted trong fixture.
- Harness đạt list/detail, số tiền/giờ/Phòng B từ response, fail → vẫn Chờ cọc, success → recheck Đã đặt lịch, reminder của GS-1024, clash `409` và phiên hết điều kiện sau khi hủy GS-1030, recheck gallery sau phiên 70% trên GS-1031. Đạt mở trực tiếp, F5, Back, query giả, phiên thiếu, chặn sai role, `404` khác chủ, lỗi 400 theo trường giữ lựa chọn, chặn gửi đôi và loading/error–Retry/empty lồng. Năm route tại 360/768/1280 px đều có một h1, vừa viewport và vùng bấm đứng riêng ít nhất 44 × 44 px tại 360. Không ghi nhận lỗi JavaScript hoặc request ngoài origin trong lượt này.
- Kiểm DOM cục bộ của cả năm route với lxml đạt thứ tự heading, landmark, nhãn, tham chiếu ARIA, `button type`, `time datetime` có múi giờ và link nội bộ. **NOT RUN** W3C Nu trực tuyến vì auto-review chặn upload HTML fixture có dữ liệu booking/khách sang bên thứ ba. Kiểm DOM cục bộ có phạm vi giới hạn.
- `node.exe --test checks/pa3/tan/m03-mock.test.mjs` đạt 51/51. **NOT RUN** luồng tích hợp trên server chung normal và các mode, đăng nhập/khôi phục token thực, G1–G6 qua UI, checker HTTP chung. Lỗi và empty của UI ở trên được bơm vào harness để kiểm render và Retry.

### Rà soát trước commit Bước 3

- Nhánh `feature/pa3-m03-tan` có contract `003c0d1` trước mock `bb00afe`. Đã rà mã năm route G7, gồm list/chi tiết lịch, nhắc lịch, khởi tạo cọc 30%, thanh toán thử và đọc lại kết quả từ API.
- `npm.cmd ci` và `npm.cmd run build` tại `client/` thành công. Lần `ci` đầu gặp `EPERM` vì tiến trình Vite đang giữ executable esbuild và thư viện Rollup. Đã tạm dừng đúng hai server GradStudio, chạy lại thành công rồi mở lại dev và bản xem thử. Dev `localhost:5173` và preview fixture `127.0.0.1:5174/bookings` đều trả HTTP 200. Bundle preview import cả năm route G7 cũng build thành công.
- Luồng G7 qua HTTP/trình duyệt với mock chung **NOT RUN** tại mốc commit vì thiếu `mock/server.mjs`, auth/API client và đăng ký route chung. Kiểm HTTP 200 ở trên là kiểm khởi động. Kết quả luồng fixture ở lượt trước được ghi riêng.

## Frontend G8 · bàn giao cho Vinh

Import `createStaffJobRoutes` từ [staff-jobs/routes.jsx](../../client/src/features/staff-jobs/routes.jsx) và đăng ký hai `RouteObject` trả về trong BrowserRouter. Truyền `createStaffJobRoutes({ request, useAuth, signInPath, homePath })`. `homePath` mặc định là `/`; truyền đường dẫn trang chủ Staff nếu core có route riêng. Menu Staff trỏ đến `/staff/jobs`. Cấu hình phục vụ SPA cần trả app shell cho cả hai URL khi mở trực tiếp hoặc F5.

- `useAuth()` đọc `{ status, user }` từ core. Trong lúc `status === 'loading'`, G8 đợi phiên. Khi thiếu `user`, route chuyển đến `signInPath` của core và lưu `location.state.from`. Sign-in cần đọc giá trị này để quay lại URL đã mở. Với `user.role !== 'staff'`, G8 hiện thông báo và không gọi API công việc. Khi `user.id` đổi, màn hình bỏ dữ liệu và form từ tài khoản trước.
- `request(path, { method?, body?, signal? })` là callback ổn định theo phiên từ API client chung. Client gửi `Authorization: Bearer <token>`, trả body JSON đã parse và khi lỗi giữ `status` cùng `body.error` theo envelope M03. Serialize object PATCH thành JSON. Với `body instanceof FormData`, chuyển nguyên body cho `fetch` để trình duyệt đặt `Content-Type` kèm boundary. G8 truyền `AbortSignal` khi đọc, sửa và tải tệp.

| Route | Ai dùng và khi nào | Endpoint |
| --- | --- | --- |
| `/staff/jobs` | Staff, mở được từ menu hoặc URL trực tiếp. Liệt kê công việc của phiên hiện tại. | `GET /api/me/jobs` |
| `/staff/jobs/:jobId` | Staff được giao. Tuấn có thể mở `/staff/jobs/job-GS-1031-edit` từ seed. `job-GS-1024-makeup` của Mai và `job-GS-1024-shoot` của Tuấn xuất hiện sau khi G6 tạo booking và G7 cọc thành công. | `GET /api/jobs/{jobId}`, `PATCH /api/jobs/{jobId}`, `POST /api/jobs/{jobId}/previews` |

[staff-jobs/api.js](../../client/src/features/staff-jobs/api.js) dựng relative paths và gửi body theo [contract jobs](../api/08-jobs.md). [job-forms.jsx](../../client/src/features/staff-jobs/job-forms.jsx) xác thực bước tiến độ và ảnh trước gửi, giữ giá trị khi lỗi và khóa request đang chạy. [staff-jobs.css](../../client/src/features/staff-jobs/staff-jobs.css) chỉ áp dụng trong G8. List/detail dùng lại helper đọc dữ liệu, múi giờ và lỗi đã có từ G7.

G8 cập nhật giao diện từ chi tiết trả về sau PATCH. Job detail không có cờ riêng để biết khóa PATCH theo trạng thái booking hoặc thanh toán; UI chỉ đưa bước kế tiếp và hiển thị `409 JOB_NOT_EDITABLE` từ API khi vòng đời chặn. Form upload dùng `previewUpload.enabled`, MIME và giới hạn do GET detail cấp. File sai giữ lựa chọn mà trình duyệt còn giữ, lỗi API có hướng dẫn chọn lại khi ô trống. Khi upload trả `201`, ảnh đã nằm trong gallery booking chung. G9 đọc `GET /api/bookings/{bookingId}/gallery` dưới phiên chủ booking ở lần vào trang tiếp theo. G8 đọc ảnh khách đã chọn từ `selectedPhotos` của job edit.

### Điểm còn thiếu trong checkout G8

- Checkout đang ở `105150d`, có bốn endpoint G8 trong handler nhưng thiếu `mock/server.mjs` để đăng ký `m03Routes` cùng auth, state, serializer, mode và parser `multipart/form-data`. Chưa có thông tin đăng nhập demo của core, auth hook/API client chung hoặc đăng ký route G8 ở app entry. Mapping ID đã commit dùng `staff-mai`, `staff-tuan`, `customer-linh`.
- [Ảnh minh họa](../../client/public/demo/gs-1027-final.webp) dùng đúng blob M02 `ad1405a` ở `client/public/demo/` để Vite phục vụ URL `/demo/gs-1027-final.webp` do mock trả. Nguồn ảnh Feyza Tuğba và giấy phép có trong [PROTOTYPE.md](../../PROTOTYPE.md).
- `AGENTS.md` hiện ghi React/build/fetch bị cấm và nghiệm thu qua `file://` với JS tắt cho PA2. Đề nghị mục PA3 của Vinh ghi React/Vite trong `client/`, API-first theo commit contract → mock → React, React Router/auth/API client chung và nghiệm thu qua app chạy trên localhost với JS bật. Lượt G8 áp dụng chỉ dẫn PA3 trực tiếp.

### Kiểm tra G8 · 02/12/2026

- `node.exe --test checks/pa3/tan/m03-mock.test.mjs` tại gốc repo đạt 51/51 ca, gồm 40 ví dụ contract replay trực tiếp qua handler. `npm.cmd run build` tại `client/` thành công cho shell hiện tại. `npm.cmd run build -- --config .g8-verification/vite.config.js` thành công cho bundle import cả hai route G8 và chứa asset WebP trùng blob `ad1405a`.
- `node.exe .g8-verification/check.mjs` tại `client/` dùng Node v26.10.0, Edge headless và Playwright có sẵn. Harness tạm phục vụ bundle qua HTTP loopback với SPA fallback, tài khoản/Bearer và multipart wrapper thử. Nó nạp handler M03 đã commit và helper/seed M02 nguyên bản từ `ad1405a`, tạo GS-1024 qua handler booking và cọc qua handler payment. Cùng một tiến trình mock và một state RAM suốt lượt. Lần chạy trong sandbox bị `EACCES` khi kết nối loopback. Lần cuối ngoài sandbox hoàn thành 8 nhóm kiểm tra, exit 0. Đã gỡ harness tạm sau lượt kiểm.

| Kiểm tra trên harness | Kết quả thực tế |
| --- | --- |
| Phân quyền Mai/Tuấn | `GET /api/me/jobs` chỉ có việc của người gọi. GET chi tiết việc mình trả `200`. Cả GET, PATCH và POST preview cho việc người kia trả `404` theo hai chiều. Thiếu Bearer trả `401`, Linh gọi jobs trả `403`. UI của cả hai Staff mở URL việc của nhau hiện lỗi và không hiện form. |
| Tiến độ | Mai cập nhật việc makeup, Tuấn cập nhật việc chụp. Bỏ bước và upload trước khi chụp xong trả `409`. Form trống không gửi PATCH. `400` thử ở field `status` giữ lựa chọn và liên kết lỗi qua ARIA. Hai submit liên tiếp dưới phản hồi chậm chỉ gửi một PATCH. |
| Upload và gallery chung | Không gửi request khi thiếu tệp, sai MIME, 0 byte hoặc 5.242.881 byte. Đúng 5.242.880 byte đi qua kiểm client. `400` thử ở field `file` giữ tệp và hiện hướng dẫn chọn lại. Handler thật trả `400` với `error.fields.file` cho MIME hoặc kích thước sai. Double-click với PNG hợp lệ dưới phản hồi chậm gửi đúng một POST multipart chứa một field `file`. Sau khi Tuấn đăng xuất và Linh đăng nhập fixture, `GET /api/bookings/GS-1024/gallery` của Linh trả đúng một `preview-GS-1024-1`, ảnh WebP hiển thị trong màn gallery thử trên cùng mock chưa restart. |
| Điều hướng và trạng thái | URL trực tiếp, F5, Back, link trang chủ và danh sách, đưa phiên chưa đăng nhập tới sign-in rồi quay lại URL, chặn role khách trước request. Loading, lỗi GET và Retry, list rỗng, detail không có dữ liệu, `selectedPhotos` rỗng và lỗi ảnh có Retry đều đã chạy với phản hồi thử. |
| Responsive và DOM | List, detail shoot và detail edit ở 360/768/1280 px vừa viewport. Đo vùng bấm G8 đứng riêng ở 360 px đạt tối thiểu 44 × 44 px. Đã kiểm một `h1`, heading, label, link/button, `datetime`, thứ tự Tab và focus, reduced motion, chữ dài và zoom CSS 200%. Không ghi nhận lỗi JS hay request ngoài origin. |

**NOT RUN** app tích hợp với `mock/server.mjs`, đăng nhập và token thật của core, chế độ server chung, UI gallery G9 thật, checker HTTP toàn repo, W3C Nu và luồng thao tác bằng tay. Các mode, 400 theo field trên UI và màn gallery ở trên được kiểm bằng harness. Hai route G8 chỉ xuất hiện trong app chính sau khi Vinh đăng ký factory.

## Phạm vi contract và mock đã bàn giao

| File | Thay đổi |
| --- | --- |
| [06-payments.md](../api/06-payments.md) | Phiên thanh toán thử cho cọc và phần còn lại, đọc kết quả, thất bại, replay và recheck. |
| [07-reminders.md](../api/07-reminders.md) | Danh sách nhắc lịch theo chủ booking, thời điểm, kênh và trạng thái email. |
| [08-jobs.md](../api/08-jobs.md) | Công việc theo tài khoản Staff, chuyển trạng thái, upload và kiểm MIME/kích thước. |
| [09-gallery.md](../api/09-gallery.md) | Preview, quota, lựa chọn, điều kiện trả 70% và nhận link sau khi nhận ảnh. |
| [tan.md](tan.md) | Điểm nối tích hợp, thứ tự ví dụ và các dữ kiện còn thiếu trong checkout. |
| [brief.md](../../brief.md) | Lưu prompt thật đã gửi cho lượt này. |
| [AI-LOG.md](../../AI-LOG.md) | Ghi thay đổi và kiểm tra của lượt contract. |

`AGENTS.md`, `README.md`, `DESIGN.md` và `PROTOTYPE.md` hiện mô tả PA2 với HTML/CSS tĩnh qua `file://`, JS tắt, dữ liệu tách theo trang và lối chuyển vai trò demo. Áp dụng yêu cầu PA3 cho M03 với React/Vite trong `client/`, router/auth/API chung, đăng xuất rồi đăng nhập để đổi vai trò và trình tự commit contract → mock → React. Ghi các quy tắc này vào mục PA3 của `AGENTS.md` khi tích hợp quy tắc chung.

## Routes trình duyệt và hàng endpoint cho index

Các path dưới đây dùng BrowserRouter. Năm path G7 và hai path G8 đã có export React. Gallery chờ frontend G9. Mock đã xuất registry M03.

| Browser path | Role | Bước | Method và endpoint |
| --- | --- | --- | --- |
| `/bookings` | Khách | G7 | `GET /api/bookings` (M02) |
| `/bookings/:bookingId` | Khách sở hữu | G7 | `GET /api/bookings/{bookingId}` (M02), `POST /api/bookings/{bookingId}/payments` ([06](../api/06-payments.md)). |
| `/account/reminders` | Khách | G7 | `GET /api/me/reminders` ([07](../api/07-reminders.md)) |
| `/payments/test/:paymentId` | Khách sở hữu | G7, G9 | `GET /api/payments/{paymentId}`, `POST /api/payments/{paymentId}/test-result` ([06](../api/06-payments.md)). Chỉ có phiên sau initiation. |
| `/payments/result/:paymentId` | Khách sở hữu | G7, G9 | `GET /api/payments/{paymentId}` rồi `GET /api/bookings/{bookingId}` cho cọc hoặc `GET /api/bookings/{bookingId}/gallery` cho 70%. Mở sau khi có phiên. |
| `/staff/jobs` | Staff | G8 | `GET /api/me/jobs` ([08](../api/08-jobs.md)) |
| `/staff/jobs/:jobId` | Staff được giao | G8 | `GET /api/jobs/{jobId}`, `PATCH /api/jobs/{jobId}`, `POST /api/jobs/{jobId}/previews` ([08](../api/08-jobs.md)) |
| `/bookings/:bookingId/gallery` | Khách sở hữu | G9 | `GET /api/bookings/{bookingId}/gallery`, `PUT /api/bookings/{bookingId}/gallery/selection`, `POST /api/bookings/{bookingId}/receive` ([09](../api/09-gallery.md)), `POST /api/bookings/{bookingId}/payments` ([06](../api/06-payments.md)). |

Admin lưu link bằng `PATCH /api/bookings/{bookingId}/final-link` của M02 G10. Chi tiết GS-1024 và gallery của nó tồn tại sau G6. Job makeup/chụp của GS-1024 tồn tại sau cọc G7, job chỉnh sau khi khách lưu lựa chọn có ảnh. Các route chi tiết cần ghi fixture có sẵn hoặc bước trước tương ứng trong FRONTEND. ID chưa tồn tại cần hiện thông báo từ API.

Các URL mở trực tiếp khi core đã đăng ký và khách đã đăng nhập gồm `/bookings`, `/account/reminders` và `/bookings/GS-1030` (seed Linh, thử clash). `/bookings/GS-1024` cần bước G6 tạo booking. Hai route có `:paymentId` chỉ có dữ liệu sau khi API khởi tạo phiên. Dùng ID và URL thực trả về, kể cả với fixture GS-1030 hoặc GS-1031.

| Method | Path | Role | Export handler | Contract |
| --- | --- | --- | --- | --- |
| POST | `/api/bookings/{bookingId}/payments` | customer sở hữu | `paymentRoutes` | [06](../api/06-payments.md) |
| GET | `/api/payments/{paymentId}` | customer sở hữu | `paymentRoutes` | [06](../api/06-payments.md) |
| POST | `/api/payments/{paymentId}/test-result` | customer sở hữu | `paymentRoutes` | [06](../api/06-payments.md) |
| GET | `/api/me/reminders` | customer | `reminderRoutes` | [07](../api/07-reminders.md) |
| GET | `/api/me/jobs` | staff | `jobRoutes` | [08](../api/08-jobs.md) |
| GET | `/api/jobs/{jobId}` | staff được giao | `jobRoutes` | [08](../api/08-jobs.md) |
| PATCH | `/api/jobs/{jobId}` | staff được giao | `jobRoutes` | [08](../api/08-jobs.md) |
| POST | `/api/jobs/{jobId}/previews` | staff được giao việc chụp hoặc chỉnh | `jobRoutes` | [08](../api/08-jobs.md) |
| GET | `/api/bookings/{bookingId}/gallery` | customer sở hữu | `galleryRoutes` | [09](../api/09-gallery.md) |
| PUT | `/api/bookings/{bookingId}/gallery/selection` | customer sở hữu | `galleryRoutes` | [09](../api/09-gallery.md) |
| POST | `/api/bookings/{bookingId}/receive` | customer sở hữu | `galleryRoutes` | [09](../api/09-gallery.md) |

Giữ ba route M02 từ `bookingRoutes` trong registry chung. `POST /api/bookings` tạo GS-1024 từ proposal đã đồng ý trước chuỗi M03. Các ví dụ M03 cũng gọi `GET /api/bookings/{bookingId}` để đọc lại trạng thái và `PATCH /api/bookings/{bookingId}/final-link` để kiểm giao ảnh qua G10. Bộ replay đã gọi trực tiếp cả ba route M02.

## Điểm nối tích hợp

| File và chủ sở hữu | Interface và mapping |
| --- | --- |
| `mock/lib/m02-routes.mjs` (Nguyên), `mock/lib/m03-routes.mjs` (Tân), `mock/server.mjs` (Vinh) | Core ghép `[...m02Routes, ...m03Routes]` theo descriptor `{ method, path, roles, handle }`. Gọi `handle({ state, user, params, query, body, planBookingWork, bookingTransitions })` và nhận `{ status, body }`. Truyền `bookingTransitions: { confirmDeposit, receiveFinalFiles }` lấy từ M02. Với upload, core parse multipart và đặt `body = { file: { mimeType, size } }`, trong đó `size` là số byte đọc được. Core chặn multipart sai hoặc vượt 5 MiB trong lúc đọc, trả `400` tại field `file`. |
| `mock/lib/booking-transitions.mjs`, `mock/handlers/bookings.mjs` (Nguyên), `mock/lib/m03-booking-work.mjs` (Tân) | `mock/lib/m03-routes.mjs` cũng export callback đồng bộ `planBookingWork({ state, previous, next, reminderAt })`, trả đủ `{ jobs, reminders }` và giữ bản ghi của booking khác. Handler M03 truyền callback khi gọi `confirmDeposit`. Core truyền cùng callback cho route đổi/hủy M02. |
| `mock/lib/m03-request.mjs` (Tân), serializer của core (Vinh) | Đọc `status`, `code`, `message` và hai trường tùy chọn `fieldErrors`, `conflicts` trên `M03Error`. Serialize thành envelope bên dưới. Roles lấy từ auth chung. Handler trả bản sao response để wrapper empty có thể làm rỗng danh sách lồng mà giữ nguyên state. |
| Booking và catalogue chung (Nguyên, Vinh), handlers G8–G9 (Tân) | Chủ sở hữu lấy từ `booking.customer.id`. Makeup và chụp lấy nhân sự/mốc từ `schedule.makeup` và `schedule.shoot`, phòng chụp từ `resourceLabels.room`. Edit lấy `assigneeId` từ `schedule.shoot.staffId`. Gallery tra `booking.package.id` → `state.catalogue.packages[].photoQuota`. Payment ghi `payment.balanceStatus`, job chỉnh hoàn thành ghi `photosReady`, G10 ghi `finalFileUrl`, G9 gọi `receiveFinalFiles(state, bookingId, customerId)`. |
| Auth/API client/React Router trong `client/` (Vinh), consumer G7–G9 (Tân) | Client dùng đường dẫn tương đối `/api`, Bearer từ auth chung, `FormData` với boundary do trình duyệt đặt. Token demo lấy qua login của core và còn dùng được sau restart. Router dùng `/payments/test/:paymentId` và `/payments/result/:paymentId` theo BrowserRouter khi chưa có router chung. Cả hai route lấy ID từ URL và gọi GET phiên. |
| `docs/api/README.md`, `FRONTEND.md` (Vinh) | Dùng bảng 11 endpoint phía trên, thêm login example và bảng Demo accounts. Mapping `linh → customer-linh`, `mai → staff-mai`, `tuan → staff-tuan`. Ref M02 có demo fixture `thao → admin-thao` và `superadmin → user-superadmin` trong `checks/pa3/nguyen/m02-test-fixture.mjs`. Giữ các ID seed auth chung theo vai trò khi nối vào, dùng các ID fixture M02 đang có cho hai tài khoản đó khi core dùng cùng seed. |

### Envelope lỗi

Dùng schema của core khi đã có. Trong checkout này chưa có serializer chung, nên contract M03 dùng `{ error: { code, message, fields?, conflicts? } }`. `code` và `message` là string. Chỉ trả hai trường tùy chọn khi áp dụng. Map `M02Error.fieldErrors` vào `error.fields`, một map tên trường → thông báo string, và giữ `M02Error.conflicts` trong `error.conflicts`. Mỗi conflict có `resourceType`, `resourceId`, `startsAt`, `endsAt` và `reason` từ helper G5.

| HTTP | Code mặc định hoặc nghiệp vụ | Ví dụ |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | `{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu chưa hợp lệ.","fields":{"file":"Ảnh vượt quá 5 MiB."}}}` |
| 401 | `UNAUTHENTICATED` | Thiếu Bearer hoặc token không hợp lệ. |
| 403 | `FORBIDDEN` | Tài khoản hợp lệ gọi endpoint của role khác. |
| 404 | `NOT_FOUND` | Không có bản ghi, hoặc job, booking hay phiên thuộc tài khoản khác. |
| 409 | Mã nghiệp vụ theo resource | `RESOURCE_CONFLICT` kèm `conflicts` hoặc `PAYMENT_ALREADY_FINALIZED`, xem cặp HTTP trong [06](../api/06-payments.md). |
| 500 | `INTERNAL_ERROR` | Mock ở mode lỗi. |
| 503 | `BOOKING_WORK_UNAVAILABLE` | `{"error":{"code":"BOOKING_WORK_UNAVAILABLE","message":"Chưa kết nối phần phân công và nhắc lịch."}}` |

### Dữ kiện còn thiếu trong checkout

Chưa có core M01, serializer, user store, catalogue, `docs/api/README.md`, `FRONTEND.md` hoặc entry router/auth chung trong checkout. Helper và asset M02 vẫn nằm ở ref `ad1405a`. Các dữ kiện này giới hạn kiểm thử tích hợp.

Callback M02 ở `ad1405a` chỉ nhận bản sao booking và trả hai mảng. Nó không cập nhật `booking.photosReady` khi đổi lịch. M03 vì vậy đối chiếu tiến độ job chỉnh hiện tại trước khi báo ảnh sẵn sàng hoặc gọi helper nhận ảnh, kể cả khi cờ cũ vẫn còn trong aggregate.

## Thứ tự ví dụ và fixture

Checker đọc README trước. `01-auth` cần login example; `03-chat` và `04-schedule` cung cấp dữ liệu cho `05-bookings` tạo GS-1024. `06-payments` cọc cho story và dùng fixture riêng cho clash/trả 70%. `07-reminders` đọc với offset 24 giờ. `08-jobs` đưa việc chụp từ chờ đến xong rồi thêm preview. `09-gallery` kiểm đọc preview, lưu lựa chọn, chỉnh ảnh, link và nhận ảnh. `11-settings` mới thay offset. Dùng cùng mock normal mới từ đầu chuỗi.

| Booking | Điều kiện trước | Thao tác và kết quả kỳ vọng trong ví dụ |
| --- | --- | --- |
| GS-1024 | M02 tạo qua G6 sau agreement. Không seed sẵn. Cùng khách Linh, Mai, Tuấn, Phòng B và giá trong brief. | `06` thất bại → giữ Chờ cọc, tạo phiên mới → cọc thành công, replay. `07` chỉ đọc nhắc lịch. `08` cập nhật job chụp và thêm preview số 1. `09` từ chối nhận sớm/lựa chọn trùng, lưu một ảnh và đọc lại. |
| GS-1026, GS-1027 | Seed thuộc M02. | `05` đổi/hủy hoặc lưu link. Dành riêng cho M02. |
| GS-1030 | Seed Linh, gói Premium, `pending_deposit`, khoản cọc chờ, chưa có job/nhắc. Đề xuất makeup Mai 08:00–09:00 và chụp 09:00–11:00 ngày 24/10, dùng khoảng Mai đã bận 08:00–12:00 từ seed M02. | `06` tạo phiên cọc, recheck `409 RESOURCE_CONFLICT`, đọc lại phiên và booking vẫn chờ. Không tạo slot/job/nhắc cho fixture. |
| GS-1031 | Seed Linh, gói Premium, `booked`, đã cọc, job chụp hoàn thành, ít nhất một preview đã chọn hợp lệ, `balanceStatus=pending`, có job `job-GS-1031-edit` của Tuấn ở `pending`, chưa sẵn sàng và chưa có link. | `06` tạo và hoàn tất phiên 70%. `09` bắt đầu rồi hoàn thành job chỉnh và dùng G10 lưu link. |
| GS-1032 | Seed Linh, `booked`, đã cọc và trả 70%, job chụp và chỉnh đã hoàn thành, `photosReady=true`, `finalFileUrl=/demo/gs-1027-final.webp`. | `09` nhận ảnh → `completed`, mở lại gallery vẫn đọc được link. |
| GS-1033 | Seed Linh, gói Premium quota 30, `booked`, đã cọc, job chụp hoàn thành, 70% còn chờ, 31 preview ID từ `preview-GS-1033-1` đến `preview-GS-1033-31`, chưa chọn. | `09` chặn 31 ảnh, lưu 30 ảnh rồi xóa lựa chọn. |

Đề xuất đặt giờ chụp 14:00–16:00 (UTC+7) ở Phòng B cho GS-1031 ngày 27/10/2026, GS-1032 ngày 28/10 và GS-1033 ngày 29/10. Các fixture dùng Tuấn, tách khỏi slot ngày 23–25/10 của M02 và story. Ví dụ upload dùng PNG có sẵn trong repo làm dữ liệu gửi. URL preview do mock cấp, cần asset cục bộ có nguồn rõ ở bản tích hợp. URL giao cuối trong ví dụ trỏ tới ảnh đã xác minh có tại ref M02.

## Kiểm tra lúc soạn contract

- Đã đọc rubric, brief, kế hoạch M03, hướng dẫn checker và điểm nối booking/schedule/settings trong source M02.
- Kiểm tra tĩnh bằng Python đã đọc 40 cặp ví dụ, phủ đủ 11 endpoint M03 và 2 endpoint M02 được gọi lại. Script đối chiếu JSON, wildcard response, curl upload, token placeholder, hai route thanh toán trong response, chênh lệch 24 giờ của lời nhắc, thứ tự fixture và số lượng ID duy nhất ở biên 30/31. PNG upload có chữ ký PNG và nhỏ hơn 5 MiB. Đã đối chiếu ID demo trong fixture M02 và nguyên văn prompt trong `brief.md`. `git diff --check` không báo lỗi.
- **NOT RUN** checker HTTP, tích hợp state, bốn mock mode, T01–T22, build, trình duyệt, 360/768/1280 và W3C. Thiếu mock M03 và app chung để chạy các phép thử đó.
- Mốc kế tiếp là review diff và commit contract bằng GitHub Desktop. Sau đó mới viết mock. Frontend cần commit mock trước lượt consumer.

## Kiểm tra trước commit contract · 01/12/2026

**BLOCKED.** `feature/pa3-m03-tan` vẫn ở `cc6b027`. `git ls-tree -r --name-only HEAD -- docs/api mock` không liệt kê file nào, và `git status --short -- docs/api` cho thấy bốn contract M03 ở trạng thái untracked. Lượt này dừng trước handler và seed theo yêu cầu contract đã commit trước mock.

Điểm nối đã đọc lại từ `ad1405a` là `confirmDeposit(state, bookingId, planBookingWork)`, `receiveFinalFiles(state, bookingId, customerId)` và registry `m02Routes`. Để chạy mock trên checkout M03, cần nhận core M01 và các file M02 dùng chung, đăng ký `m03Routes` và truyền `planBookingWork` qua core cho đổi/hủy. Core cần auth, parser multipart, serializer, wrapper mode, catalogue có `photoQuota`, API index và bảng tài khoản kiểm thử trong `FRONTEND.md`. Các export M03 trong phần Điểm nối tích hợp là tên dự kiến. Chưa có file triển khai để import.

### Ca kiểm thử chuẩn bị cho lượt triển khai

| Ca | Thao tác | Kết quả cần kiểm |
| --- | --- | --- |
| Cọc và replay · GS-1024 | Tạo booking bằng G6. Thử cọc thất bại, mở phiên mới, thử thành công rồi gửi lại cùng kết quả và kết quả ngược. | Fail giữ Chờ cọc và chưa có slot/job/nhắc. Success tạo đúng một bộ job/nhắc. Replay trả cùng kết quả. Kết quả ngược trả `409 PAYMENT_ALREADY_FINALIZED`. |
| Clash · GS-1030 | Tạo phiên rồi gửi success khi Mai đang bận. Đọc lại phiên, booking và dữ liệu công việc. | `409 RESOURCE_CONFLICT` có chi tiết tài nguyên. Phiên và cọc còn pending. Slot/job/nhắc giữ nguyên. |
| Đổi và hủy · booking đã cọc | Đổi lịch sang slot trùng rồi thử một slot hợp lệ. So sánh job có năm trường giữ nguyên với job đổi giờ hoặc đổi người. Hủy một booking thử riêng. | Clash giữ nguyên booking/job/nhắc. Đổi thành công giữ tiến độ ở job không đổi, reset job bị đổi và tính lại nhắc. Hủy chặn cập nhật job và đặt nhắc `cancelled`. |
| Quyền và upload · GS-1024 | Mai mở job chụp của Tuấn. Tuấn hoàn thành job rồi gửi ảnh vượt giới hạn, sau đó gửi PNG hợp lệ. Linh đọc gallery và tài khoản khách khác gọi detail. | Sai chủ sở hữu/job trả 404. File quá lớn trả lỗi field `file`. PNG hợp lệ xuất hiện đúng một lần trong gallery của Linh. Khách khác nhận 404. |
| Quota · GS-1033 | Chọn 31 ID hợp lệ, chọn 30, đọc lại gallery rồi gửi `[]`. | 31 trả 400 và giữ lựa chọn cũ. 30 lưu và đọc lại đúng. `[]` xóa lựa chọn, chặn trả 70%. |
| Trả 70% và nhận giao ảnh · GS-1031, GS-1032 | GS-1031 thử thành công 70% rồi đọc booking. Hoàn thành job edit và lưu link từ G10. GS-1032 gọi Nhận ảnh hai lần và đọc lại gallery. | Khoản còn lại chỉ ghi một lần. Job edit đặt `photosReady`. Nhận ảnh đổi booking thành `completed`, lặp trả trạng thái cũ và chủ booking tiếp tục đọc được link. |
| Bốn mode và restart | Dùng cùng token trước và sau restart. Mở list và detail trong normal/slow/error/empty. | RAM trở về seed sau restart, token vẫn hợp lệ, mode empty làm rỗng cả mảng lồng mà vẫn trả object detail, mode error dùng envelope chung. |

**Đã chạy:** `git status`, `git log --all --oneline -- <bốn file contract>`, `git ls-tree` và kiểm cú pháp checker bằng `git show ad1405a:docs/pa3/requirements/contract-check.mjs | node --input-type=module --check` với Node v24.22.3, exit 0. **NOT RUN:** các ca hành vi ở trên, toàn bộ HTTP examples, bốn mock mode và kiểm tra coverage từ checker. Cú pháp checker không xác nhận response của server.

## Mock triển khai sau commit · 02/12/2026

| File | Nội dung |
| --- | --- |
| `mock/handlers/payments.mjs` | Export `paymentRoutes`. Phiên trong RAM, cọc qua helper M02, recheck 70%, replay, thất bại và clash. |
| `mock/handlers/reminders.mjs` | Export `reminderRoutes`. Lập nội dung theo mốc booking và chỉ trả nhắc lịch của khách. |
| `mock/handlers/jobs.mjs` | Export `jobRoutes`. Quyền theo assignee, tiến độ và upload preview. |
| `mock/handlers/gallery.mjs` | Export `galleryRoutes`. Quota theo catalogue, lựa chọn trong RAM và link sau khi nhận ảnh. |
| `mock/lib/m03-booking-work.mjs` | Callback tạo, đổi và hủy job/nhắc qua transition chung. |
| `mock/lib/m03-request.mjs`, `mock/lib/m03-routes.mjs` | Kiểm quyền và lỗi có mã. Export `m03Routes` và `planBookingWork` để core nối. |
| `mock/data/m03.json` | Fixture GS-1030–GS-1033. GS-1024 do G6 tạo. |
| `checks/pa3/tan/m03-mock.test.mjs` | Kiểm thử qua route descriptors. Test đọc helper và seed gốc từ `ad1405a` vào thư mục tạm. |

Khi khởi động, core nối `m03.json.bookings` vào booking seed chính theo ID, giữ GS-1026/GS-1027 của M02. Nạp `jobs`, `galleries`, `payments` và `reminders` vào state chung bằng bản sao RAM. Áp `packagePhotoQuotas` theo ID gói lên catalogue chung để gói `graduation-premium` có `photoQuota=30`. Core phục vụ `/demo/gs-1027-final.webp` từ asset có nguồn trong M02. Mock dùng cùng file đó làm ảnh minh họa cho preview và chỉ nhận metadata MIME/kích thước ảnh upload.

Từ gốc repo, `node --test checks/pa3/tan/m03-mock.test.mjs` với Node v24.22.3 và ref `ad1405a` trả **10 pass, 0 fail**. Lần đầu, kỳ vọng UTC của ca đổi lịch lệch 7 giờ. Đã sửa kỳ vọng và chạy lại cả bộ. Đối chiếu tĩnh 40 ví dụ xác nhận phủ cả 11 route M03, bốn fixture và 31 ID preview duy nhất trong ca vượt quota. `node --check` cho 8 module, `git diff --check` và `git diff --exit-code HEAD -- docs/api` đều trả mã 0.

**NOT RUN** checker HTTP toàn repo, normal/slow/error/empty qua HTTP, multipart parser và xác thực Bearer qua HTTP. Khi core đã ghép routes, khởi động mock normal từ seed mới rồi chạy checker gốc trước khi thao tác trên UI.

## Rà lỗi checker trên checkout M03 · 02/12/2026

- Checkout ở `003c0d1`. Danh sách nhánh công khai vẫn có `main` và `Vinh_issue` ở `cc6b027`, M02 ở `ad1405a`. Checkout và các ref đã kiểm chưa có `mock/server.mjs`, handler/contract đăng nhập M01, user seed kèm mật khẩu demo, `FRONTEND.md` hoặc `docs/api/README.md`. Thiếu cả chỗ nối registry và middleware auth/error/mode/multipart. Thông tin Linh/Thảo trong fixture M02 và ID Mai/Tuấn trong seed tài nguyên dùng để kiểm logic handler, chưa chứng minh tài khoản đăng nhập thật.
- Checker gốc có blob hash giống bản `ad1405a`. Chạy lệnh `node docs/pa3/requirements/contract-check.mjs --base http://localhost:3001` ngoài sandbox xác nhận cổng 3001 có 0 listener. Trong 40 ví dụ, 39 bị dừng ở bước thay token vì thiếu Demo accounts và ví dụ sign-in. Ví dụ GET nhắc lịch không có Bearer thử kết nối, nhận `ECONNREFUSED` trước khi gửi HTTP. Checker báo 0/40, 41 dòng FAIL gồm dòng API index thiếu, exit 1. Lần chạy trong sandbox báo `EACCES` ở kết nối đó. Cả hai lần đều có 0 phản hồi HTTP, nên chưa đo được API lệch contract qua HTTP.
- `node --test checks/pa3/tan/m03-mock.test.mjs` replay 40 ví dụ đã commit trên cùng state theo thứ tự file. Test tạo GS-1024 bằng route M02 sau khi chuẩn bị proposal đã đồng ý, dùng user fixture trực tiếp, và gọi cả hai endpoint M02 mà ví dụ M03 tham chiếu. Cả 40 status/body khớp phần tài liệu mô tả. Bộ test báo 51 pass gồm 10 ca hành vi, 40 ca ví dụ và nhóm replay. Kiểm này diễn ra ở handler, gồm metadata upload và lỗi handler; chưa đi qua auth, serializer hoặc parser của server chung.
- **NOT RUN** checker trên mock tích hợp normal, đăng nhập với thông tin demo thật, bốn mock mode và kiểm coverage của index qua HTTP. Khi nhận core, dùng đúng login path và credentials từ user seed để điền Demo accounts, thêm ví dụ HTTP đăng nhập và bảng index. Giữ tên placeholder `linh`, `mai`, `tuan`, `thao`.

## Review trước commit mock · 02/12/2026

- **PASS ở handler:** Chạy lại `node --test checks/pa3/tan/m03-mock.test.mjs` đạt 51 pass, gồm 40 ví dụ replay chung state và 10 ca hành vi. Các ID test dùng thật là `customer-linh`, `staff-mai`, `staff-tuan` và `admin-thao`. Tên trong ví dụ vẫn lấy token từ auth chung khi có core.
- **NOT RUN qua HTTP tích hợp:** Lần chẩn đoán không có listener báo 0 phản hồi HTTP. Sau khi ghép core, bật `MOCK_MODE=normal` với state mới, xác nhận cổng 3001 đang lắng nghe, rồi chạy `node docs/pa3/requirements/contract-check.mjs --base http://localhost:3001`. Lưu số ví dụ nhận được status/body và các lệch contract riêng với lỗi kết nối/đăng nhập. Checker thực hiện mutation. Restart mock hoặc nạp seed mới trước khi kiểm browser để giữ hai lượt tách biệt.
