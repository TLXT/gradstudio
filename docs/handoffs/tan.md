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

## Frontend G9 · bàn giao cho Vinh

Import `createCustomerGalleryRoutes({ request, useAuth, signInPath })` và `customerGalleryPath(bookingId)` từ [customer-gallery/routes.jsx](../../client/src/features/customer-gallery/routes.jsx). Đăng ký route phía khách với cùng tham số của `createPaymentRoutes`. Từ chi tiết G7, nối `<Link to={customerGalleryPath(booking.id)}>Thư viện ảnh</Link>`. BrowserRouter cần SPA fallback khi mở trực tiếp/F5. Hai route thanh toán đã có, đăng ký factory của payments một lần cho cả cọc và 70%.

| Route | Role, bước và điều kiện | Endpoint |
| --- | --- | --- |
| `/bookings/:bookingId/gallery` | Khách sở hữu booking · G9. URL từ seed `/bookings/GS-1033/gallery` có 31 preview, `/bookings/GS-1032/gallery` đã đủ điều kiện nhận. `/bookings/GS-1024/gallery` chỉ có sau G6 và có preview sau G8. | `GET /api/bookings/{bookingId}/gallery`, `PUT /api/bookings/{bookingId}/gallery/selection`, `POST /api/bookings/{bookingId}/receive`, `POST /api/bookings/{bookingId}/payments` body `{ "kind": "balance" }`. |
| `/payments/test/:paymentId` | Khách sở hữu phiên · G7/G9. URL lấy từ `targetUrl` sau initiation. | `GET /api/payments/{paymentId}`, `POST /api/payments/{paymentId}/test-result`. |
| `/payments/result/:paymentId` | Khách sở hữu phiên · G7/G9. URL lấy từ `returnUrl` sau initiation. | `GET /api/payments/{paymentId}`, sau đó GET gallery cho 70% hoặc GET booking cho cọc. |

- `request(path, { method?, body?, signal? })` từ API client chung nhận đường dẫn tương đối `/api`, dùng Bearer theo phiên, serialize body object, trả JSON đã parse và giữ status/envelope khi lỗi. Giữ callback ổn định theo phiên. Hook `useAuth()` trả `{ status, user }` với `status="loading"` khi khôi phục, `user=null` khi đăng xuất hoặc user có `id` và `role`. Truyền `signInPath` thực và để màn đăng nhập đọc `location.state.from` khi quay lại. Gallery và payment rời route bảo vệ trước khi gọi API nếu chưa đăng nhập, và chặn role ngoài `customer`. API tiếp tục kiểm chủ booking/phiên.
- [api.js](../../client/src/features/customer-gallery/api.js) giữ paths và request G9. [gallery-page.jsx](../../client/src/features/customer-gallery/gallery-page.jsx) hiển thị snapshot API, khoản còn lại và điều kiện nhận. [selection-form.jsx](../../client/src/features/customer-gallery/selection-form.jsx) quản lý điều khiển chọn ảnh, quota, lỗi `photoIds` và trạng thái rỗng. [gallery.css](../../client/src/features/customer-gallery/gallery.css) dùng token của G7. [payment-start.jsx](../../client/src/features/payments/payment-start.jsx) và [payments/routes.jsx](../../client/src/features/payments/routes.jsx) dùng chung phiên thử. Thanh toán 70% có lối về gallery, cọc vẫn về lịch chụp.
- Quota và số tiền lấy từ API. Lưu ảnh thay toàn bộ danh sách, gồm `[]`; GET sau F5 lấy lựa chọn đã lưu. Khi có bản nháp, yêu cầu lưu hoặc khôi phục trước khi mở thanh toán. Kết quả phiên lấy từ GET, trạng thái khoản còn lại lấy từ GET gallery. PA3 dùng cùng cổng thử cho hai khoản.
- Đối chiếu M02 `ad1405a`: payment thành công ghi `booking.payment.balanceStatus`; G8 hoàn thành việc chỉnh đặt `booking.photosReady`. Gallery còn kiểm tiến độ job chỉnh hiện tại. G10 ghi `booking.finalFileUrl` sau khi đã trả đủ và chuẩn bị ảnh. Gallery dựa vào `canReceive` và `blockingReasons.receive`. Helper `receiveFinalFiles(state, bookingId, customerId)` trả aggregate đã chuyển `completed`, có thể gọi lại. `finalFileUrl` vẫn rỗng trong response khách trước khi nhận, kể cả ngay sau khi Admin lưu link. Sau POST nhận, UI dùng `bookingStatus` và link từ response. Dùng `/demo/gs-1027-final.webp` tại [client/public/demo](../../client/public/demo/gs-1027-final.webp) khi kiểm G10. G9 chỉ mở URL HTTP(S) cùng origin và hiển thị thông báo nếu không có đích cục bộ. Nguồn và giấy phép ở [PROTOTYPE.md](../../PROTOTYPE.md).

### Checkout và việc tích hợp còn thiếu · 02/12/2026

- Lúc bắt đầu, nhánh `feature/pa3-m03-tan` tại `6f79443`, ahead 1 commit so với remote tracking. Có sẵn hai mục untracked `PA3_M03_Tan_Ke_hoach_tu_chot.md` và `docs/pa3/requirements/contract-check.mjs`. Contract `003c0d1` là tổ tiên của mock `bb00afe`, cả hai có trước lượt frontend. Đã đọc rubric và final project brief từ hai PDF trong `ad1405a:docs/pa3/requirements/`, [issue #27](https://github.com/TLXT/gradstudio/issues/27), [PR #28](https://github.com/TLXT/gradstudio/pull/28), [Discussion #29](https://github.com/TLXT/gradstudio/discussions/29) và [bình luận của Tân](https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601).
- `AGENTS.md` vẫn yêu cầu HTML/CSS tĩnh, cấm React/build/fetch và nghiệm thu `file://` khi tắt JS cho PA2. Nội dung chuyển Vinh để bổ sung mục PA3 gồm React/Vite với JS bật qua localhost, React Router và auth/API client chung, request tương đối có Bearer và thứ tự commit contract → mock → React. Lượt G9 theo chỉ dẫn PA3 hiện hành.
- Tất cả endpoint G9 có handler M03 đã commit. App chính hiện chỉ đăng ký trang chủ và Not Found. Thiếu auth hook, API client chung, đăng nhập demo, `mock/server.mjs`, registry M02/M03, mapping state/catalogue, auth/Bearer, error serializer và wrapper mode của core. `05-bookings.md`, `m02Routes`, helper `receiveFinalFiles` và frontend Admin G10 hiện ở `ad1405a`. `docs/api/README.md` và `FRONTEND.md` còn chờ core. File demo đã có ở checkout.

### Kiểm tra G9 · 02/12/2026

- `npm.cmd run build` tại `client/` exit 0 cho shell. `node.exe --test checks/pa3/tan/m03-mock.test.mjs` tại gốc repo exit 0, **51/51** (40 ví dụ contract, 10 ca hành vi và nhóm replay). `git diff --check` và diff giới hạn tới contract/mock/lockfile/core exit 0.
- `node.exe tmp/g9-check/check.mjs` tại gốc repo dùng Node v26.10.0, Vite v7.3.8, Playwright có sẵn và Edge headless. Harness tạm build entry gắn G7/G8/G9, payment và màn G10 nguyên bản từ `ad1405a`. HTTP loopback gọi handlers M03 đã commit và M02 từ `ad1405a`, dùng Bearer fixture, parser multipart thử và một state RAM cho cả ba vai trò. Harness đặt proposal ở accepted, gọi handler G6 tạo GS-1024 rồi xác nhận cọc qua API trước lúc mở G8. Lượt cuối exit 0. Các lần trước sửa phần khai báo import M02 của harness, selector/request match của G8 và đổi phép kiểm focus từ gọi `focus()` sau click sang nhấn Tab. Edge trong sandbox dừng ở khởi động Crashpad, lượt cuối chạy ngoài sandbox. Harness và ảnh thử được dọn sau kiểm tra.

| Kiểm tra | Kết quả thực tế trên harness |
| --- | --- |
| G8, quota và selection | Tuấn hoàn tất job chụp và upload PNG đầu bằng UI G8. 30 POST multipart tiếp theo qua handler G8 trả 201. GET gallery GS-1024 trả 31 ID duy nhất và quota 30. Mock cấp cùng WebP minh họa cho các ID. Linh dùng Tab/Space, chặn ảnh 31 và giữ 30. API thật trả 400 với `error.fields.photoIds` khi gửi 31 ID. Ca 400 tiêm riêng vào form giữ 30 dấu chọn, hiện lỗi gắn ARIA. Hai submit chỉ gửi một PUT. F5 đọc lại 30; thử bỏ/chọn lại và khôi phục, lưu `[]` thành công, UI ẩn nút trả 70% và API initiation trả 409. |
| Thanh toán 70% | Trên GS-1024, phiên thất bại giữ M02 `balanceStatus=pending` dù URL có `?success=true`. Mở phiên mới, chọn thành công và đọc GET session + gallery, M02 trả `paid` và gallery khóa chọn. Kiểm URL phiên thiếu, mở trực tiếp, F5 ở test/result, Back về gallery và đăng nhập fixture quay về route kết quả. |
| Nhận ảnh, G8 và G10 | Trước khi trả đủ, trước khi ảnh xong và sau khi chỉnh xong nhưng chưa có link, UI chặn và POST nhận trả 409. Tuấn hoàn thành chỉnh trên G8. Thảo lưu link cục bộ trên UI G10 của cùng GS-1024, PATCH trả 200. Linh kiểm tra lại thư viện, Nhận ảnh đổi booking sang `completed` từ response. Click đôi chỉ gửi một POST, nút nhận biến mất, replay HTTP trả cùng gallery và giữ `updatedAt`. M02 cũng đọc `completed`. F5 vẫn có link. Mở link tab mới khi Playwright chặn request ngoài origin, ảnh giải mã được, HTTP 200 `image/webp` và bytes trùng file M02. |
| Điều hướng, quyền và mode | Mở thẳng gallery, đăng nhập fixture quay lại URL trực tiếp, Staff bị chặn trước GET, khách khác nhận 404. Thiếu Bearer nhận 401, Admin gọi gallery nhận 403. Wrapper slow hiển thị loading và chỉ một GET, error có Retry khôi phục, empty rỗng mảng lồng và có nút kiểm tra ảnh mới. |
| Responsive và DOM | Gallery GS-1033 đang chọn, GS-1024 đã nhận, payment test/result đều qua 360/768/1280 px. Không tràn ngang, một `h1`, heading đúng cấp, một `main`, nút/link và label hợp lệ ở phép kiểm DOM. Vùng bấm nhỏ nhất đo 44 px. Kiểm Tab/Space và focus, cỡ chữ gốc 200% tại 360 px, reduced motion, không lỗi JS bất ngờ hoặc request ngoài origin. Bốn cặp tương phản tính từ màu thực của nhãn mã, count, nhãn ảnh và nút phụ lần lượt 5,80:1, 8,42:1, 14,05:1, 9,33:1. |

**BLOCKED / NOT RUN** app chính sau tích hợp router/auth/API client/core và UI Admin trên nhánh hiện tại, demo sign-in/token thật, checker HTTP toàn repo, các mode trên server chung, luồng G1–G11 từ đầu qua UI và W3C Nu. Ca G8/G9/G10 ở trên dùng cùng booking trong harness, với UI Admin và helper nguyên bản M02.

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

Các path dưới đây dùng BrowserRouter. Năm path G7, hai path G8 và một path gallery G9 đã có export React. Mock đã xuất registry M03.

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

## Bàn giao tích hợp Bước 7 · 02/12/2026

Worktree `test/pa3-integration` bắt đầu ở `be64f48`. Bản preview dùng router,
auth, API client và mock chung khi các file đó còn ở working tree. Build lại
vào thư mục tạm cho cùng SHA-256 với cả 7 file của bản đang phục vụ, gồm
`assets/index-DDLUu2-m.js`. Lịch sử G7 `105150d`, G8 `6f79443` và G9 `0396564`
đã nằm trong lịch sử nhánh tích hợp.

### Kết quả theo cách kiểm

| Cách kiểm | Kết quả | Quan sát |
| --- | --- | --- |
| Handler M03 | **PASS 51/51** | `node --test checks/pa3/tan/m03-mock.test.mjs`. Có 40 ví dụ chạy trực tiếp trên handler, không qua HTTP. |
| Checker HTTP toàn repo | **FAIL** | `contract-check.mjs` gửi trọn 81 ví dụ từ 12 file và nhận 81 phản hồi. Kết quả 43/81, 38 dòng FAIL, exit 1. Có 36 ví dụ chỉ thiếu hàng endpoint M03 trong `docs/api/README.md`; 2 ví dụ catalogue nhận 404. |
| Trình duyệt Bước 6 | **PASS** các mốc M03 đã nêu | GS-1024 được tạo trong lượt kiểm. Quan sát Chờ cọc → thất bại vẫn Chờ cọc → thành công có nhắc lịch, job Mai/Tuấn, Tuấn hoàn thành và upload `201`, Linh thấy bản ghi `preview-GS-1024-1`. |
| Phản hồi đề xuất qua UI khách | **FAIL** | Menu khách thiếu lối vào hội thoại. Linh đồng ý qua API (`200`), Thảo đọc lại rồi tạo GS-1024 từ UI (`201`). |
| Phạm vi chưa chạy qua UI tích hợp | **NOT RUN** | Luồng đầy đủ G1–G11, chọn ảnh và thanh toán 70% đến Nhận ảnh trên GS-1024, W3C Nu. Mock trả ảnh WebP minh họa cho bản ghi preview mới; không có ca đối chiếu byte ảnh gốc. |

Checker được chạy trên bản sao mock `normal` với seed mới và cổng loopback
riêng. Bản sao chỉ đổi địa chỉ và cổng lắng nghe để cách ly các ví dụ ghi dữ
liệu. Mock phục vụ preview giữ nguyên tiến trình và state Bước 6.

[Hướng dẫn chạy và tài khoản demo](../../FRONTEND.md) ·
[Biên bản Bước 6, route và HTTP](../../checks/pa3/tan/step6-integration.md) ·
[12 ảnh trình duyệt](../../checks/pa3/tan/screens/)

- Cọc: [Chờ cọc](../../checks/pa3/tan/screens/step6-01-gs-1024-cho-coc.jpg), [thất bại](../../checks/pa3/tan/screens/step6-02-coc-that-bai-van-cho-coc.jpg), [thành công](../../checks/pa3/tan/screens/step6-03a-coc-thanh-cong-da-dat-lich.jpg), [nhắc lịch](../../checks/pa3/tan/screens/step6-03b-nhac-lich-gs-1024.jpg).
- Nhân sự: [Makeup của Mai](../../checks/pa3/tan/screens/step6-04a-mai-viec-makeup.jpg), [việc chụp của Tuấn](../../checks/pa3/tan/screens/step6-04b-tuan-viec-chup.jpg), [hoàn tất và upload](../../checks/pa3/tan/screens/step6-05-tuan-hoan-tat-va-upload.jpg).
- Gallery Linh: [trước upload](../../checks/pa3/tan/screens/step6-06a-gallery-truoc-upload.jpg) và [sau upload](../../checks/pa3/tan/screens/step6-06b-linh-thay-preview-moi.jpg).

Trước khi merge cần hoàn tất G1 catalogue, UI Customer G3/G6 và bổ sung
các endpoint M03 vào index. Sau đó chạy lại checker trên mock mới và luồng
trình duyệt từ Customer đến lúc nhận ảnh.

## PA#4 · #35 · 21/12/2026

Nhánh `tan/pa4-t-payments-step1`, PR #40 (chưa merge). Server Node/Express/PostgreSQL thay mock:
`server/src/modules/payments`, `jobs`, `gallery`, `reminders` và lớp tạm `bookings` (chờ #34 của Nguyên thay).
Quyết định thay cho phần Nguyên chưa chốt: `docs/plans/pa4-t-decisions.md`. Cổng VNPay: `docs/plans/pa4-t-gateway.md`.

| Cách kiểm | Kết quả |
| --- | --- |
| `npm test` trên nhánh | 67/67 pass (PGlite) |
| Ghép thử với `origin/Vinh_issues` trên bản sao tạm | 95/95 pass sau commit `3478eb4` (S1: câu SQL cố định; S2: bỏ giá trị mặc định của `VNP_HASH_SECRET`) |
| Thanh toán VNPay sandbox thật qua UI | Thành công, GS-1024 sang Đã đặt lịch, có job Tuấn và lời nhắc |
| Màn nhân viên 640 px và 360 px | Không tràn ngang, 1 h1, ô nhập có nhãn |
| W3C Nu trên 7 màn đã render | NOT RUN qua script (Cloudflare chặn); file chờ tải lên ở `checks/pa4/tan/w3c-pages/` |

Khi ghép với `Vinh_issues`: `server/src/routes.js` xung đột, giữ cả router `catalogue` và 5 router M03.
Chi tiết: [biên bản kiểm 21/12](../../checks/pa4/tan/pa4-t-checks-2026-12-21.md).

Not done: PostgreSQL thật, zoom 200%, W3C (chờ Tân tải lên), `client/dist` build lại sau khi merge.

### T52 · 22/12/2026 · M03 Trần Lê Xuân Tân 24120136 · Refs #35

Mốc trước khi sửa `01faaec`, nhánh `tan/pa4-t-payments-step1`. T53 yêu cầu commit cục bộ phần T52. Chưa tạo PR.
[Prompt T52](../../brief.md) · [AI log](../../AI-LOG.md) · [Kịch bản và ảnh](../../checks/pa4/tan/t52-journal/report.md).

- Customer G7, G9 ở `/bookings` và `/bookings/:bookingId`. GET `/api/bookings`, chi tiết theo ID, `/api/bookings/:bookingId/gallery`, ảnh preview theo URL cục bộ và `/api/catalogue`. Xem [05](../api/05-bookings.md), [06](../api/06-payments.md), [09](../api/09-gallery.md). Giữ luồng thanh toán hiện có. Nút chọn ảnh theo `canSelect`, thanh toán 70% qua thư viện theo `canPayBalance`.
- Trong `client/src/features/customer-bookings/`, sửa `AppointmentNotebookPage.jsx`, `DateFilm.jsx`, `routes.jsx`, `g7-state.js`. Thêm `Notebook.jsx` (Notebook, useBook), `personal.js` (khóa theo tài khoản và mã), `journal.css`. `DetailJournal` dùng cùng sổ với danh sách. Query `day`, `booking`, `status` giữ lựa chọn. Hook đọc resource bỏ qua đường dẫn null khi chưa có lịch đã cọc. Header nhỏ chỉ áp dụng ở trang danh sách và khi có chi tiết phiếu.
- Sửa `payments/payment-start.jsx` thêm prop tùy chọn `label`. Sửa `studio-photos/{PhotoStudio.jsx,useOwnFrames.js,mountStudio.js,photo-studio.css}`. PhotoStudio nhận userId, sourceId và resource gallery dùng chung với trang. Nếu phiếu chưa cọc thì dùng thư viện của một phiếu đã cọc và ghi mã nguồn. Không có ảnh thì dùng minh họa. Lỗi thư viện có Thử lại. Bố cục tách theo tài khoản và nguồn, lưu metadata và lời nhắn trên trình duyệt, không lưu file hay token vào sổ.
- Bổ sung brief, AI log và checks. Không xóa file, không đổi API, mock, server, dependency hoặc dist. Bản build thử nằm ngoài repo. Đóng góp FRONTEND và tự đánh giá là các đường dẫn, điều kiện và kết quả thực đo trong biên bản, chưa chấm điểm.
- Cần M01/M02 xác nhận nguồn địa chỉ chính thức nếu muốn tự điền. Hiện sổ nhận địa chỉ do khách nhập. Trang phong cách và bảng ghim phụ thuộc catalogue của Vinh khi ghép PA04. Các trạng thái kiểm thử bằng fixture không xác nhận kết quả tích hợp backend.

### Thử trả 70% trên sandbox VNPay · 23/12/2026 · Refs #35

| Cách kiểm | Kết quả |
| --- | --- |
| GS-1031 trả 1.260.000đ qua UI, thẻ test NCB (PGlite, seed mới) | Thành công, `pay-GS-1031-balance-1`, khoản còn lại "Đã thanh toán", thư viện khóa chọn |
| Nhận ảnh sau khi trả | Chưa mở: chưa có ảnh chỉnh và link giao (đúng với seed GS-1031) |

Cọc 30% đã thử ngày 21/12, nên cả cọc và 70% đều đã chạy trên sandbox.

Not done: PostgreSQL thật, hủy giao dịch và thẻ lỗi trên sandbox. [AI log](../../AI-LOG.md).
