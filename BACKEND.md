# Back end (PA#4)

## Team

| Họ và tên | MSSV |
| --- | --- |
| Lê Thái Vinh | 24120157 |
| Nguyễn Đặng Khôi Nguyên | 24120394 |
| Trần Lê Xuân Tân | 24120136 |

## How to run it

PostgreSQL 17 (đã thử trên máy nhóm với 18.7) và Node 22 trở lên. Trong `server/`:

```sh
npm ci --ignore-scripts
cp .env.example .env    # điền DATABASE_URL và JWT_SECRET
npm run seed
npm start
npm test
```

**Cảnh báo:** `npm run seed` và `npm test` xóa toàn bộ dữ liệu trong database ở `DATABASE_URL`. Khi chạy test, dùng database local tên kết thúc bằng `_test`. Với database khác, `npm test` chỉ chạy nếu nó đang rỗng (như database máy chấm cấp) và đánh dấu nó là database bỏ được (schema `gradstudio_disposable`), nên các lượt sau cũng xóa nó; database có sẵn dữ liệu và database cloud bị từ chối. Máy không có `git` thì hai test S2 về file được theo dõi và lịch sử không quét gì.

Biến trong [server/.env.example](server/.env.example):

| Biến | Ý nghĩa |
| --- | --- |
| `PORT` | Cổng API, mặc định 3001 |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL, cách duy nhất server tìm database |
| `JWT_SECRET` | Khóa ký token; thiếu hoặc rỗng thì server không khởi động |
| `APP_NOW` | "Hôm nay" của câu chuyện, dùng cho lời nhắc đến hạn |
| `UPLOAD_DIR` | Thư mục lưu ảnh tải lên, ngoài `server/src/` |
| `CORS_ORIGIN` | Các origin được phép, cách nhau bằng dấu phẩy |
| `SMTP_HOST` | Máy chủ gửi thư |
| `SMTP_PORT` | Cổng SMTP |
| `SMTP_SECURE` | `true` cho TLS ngầm định, `false` cho STARTTLS hoặc mail catcher |
| `SMTP_USER` | Tài khoản SMTP, để trống nếu không cần |
| `SMTP_PASS` | Mật khẩu SMTP, để trống nếu không cần |
| `MAIL_FROM` | Địa chỉ người gửi |
| `VNP_TMN_CODE` | Mã merchant VNPay sandbox |
| `VNP_HASH_SECRET` | Khóa ký VNPay sandbox, chỉ để trong `.env` hoặc `marking.env` |
| `VNP_URL` | Trang thanh toán VNPay sandbox |
| `VNP_RETURN_URL` | Trang client nhận kết quả thanh toán |

## Demo accounts

Do `npm run seed` tạo. Giá trị chỉ dùng để chạy local.

| Name in examples | Role | E-mail | Password |
| --- | --- | --- | --- |
| linh | customer | linh@gradstudio.test | linh-demo |
| customer2 | customer | customer2@gradstudio.test | customer2-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| staff3 | staff | staff3@gradstudio.test | staff3-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

## Sign-in

`POST /api/auth/login` trả JWT HS256 ký bằng `JWT_SECRET`, hết hạn sau 8 giờ. Vai trò lấy từ token, không lấy từ body. Mật khẩu lưu dạng bcrypt.

Client giữ token trong `localStorage` (khóa `gradstudio.pa3.token`) để phiên còn sau khi tải lại trang và sau khi quay về từ cổng thanh toán. Token gửi bằng header `Authorization: Bearer`, không dùng cookie, nên request từ trang khác không tự mang theo (không bị CSRF). Đổi lại, script chèn được vào trang (XSS) sẽ đọc được token. Đăng xuất hoặc gặp `401` thì client xóa token.

## Data model: tài khoản và danh mục

| Bảng | Nội dung và liên kết |
| --- | --- |
| `users` | `id`, `name`, `email` (duy nhất), `password_hash`, `role`, `created_at`; các bảng khác trỏ về `users.id` |
| `catalogue_services` | Dịch vụ; trỏ `catalogue_shoot_types` |
| `catalogue_packages` | Gói, giá, số ảnh; trỏ `catalogue_services` |
| `catalogue_extras`, `catalogue_package_extras` | Dịch vụ thêm và gói nào gồm gì |
| `catalogue_photos`, `catalogue_albums`, `catalogue_slides`, `catalogue_style_frames`, `catalogue_hero_video` | Ảnh tham khảo, album, video |
| `catalogue_studio`, `catalogue_process_steps`, `catalogue_reviews` | Giới thiệu studio, quy trình, đánh giá mẫu |

## Data model: lịch, booking, thanh toán

| Bảng | Nội dung và liên kết |
| --- | --- |
| `conversations`, `messages`, `proposals` | Hội thoại của khách, tin nhắn, đề xuất lịch; một đề xuất hiệu lực mỗi hội thoại |
| `studio_resources`, `resource_busy` | Nhân sự, phòng và lịch bận; `studio_resources.user_id` trỏ `users.id` |
| `bookings` | Booking; trỏ hội thoại, đề xuất, khách, tài nguyên; giữ giá, cọc, trạng thái |
| `studio_settings` | Giờ mở cửa, số giờ nhắc trước |
| `payments` | Phiên thanh toán; mỗi booking và khoản chỉ một phiên chờ, một phiên thành công |
| `jobs` | Công việc của staff theo booking |
| `previews`, `gallery_selections` | Ảnh xem trước và ảnh khách chọn |
| `reminders` | Lời nhắc theo booking |

Schema nằm ở `server/src/modules/*/schema.sql`.

## Uploads

`POST /api/jobs/{jobId}/previews`: một trường `file`, JPEG hoặc PNG, 1 byte đến 5 MiB. Loại file lấy từ byte đầu, không tin tên hay `Content-Type`. File bị từ chối không được ghi. Tên do server đặt ngẫu nhiên, lưu ở `UPLOAD_DIR`. Đọc lại qua `GET /api/previews/{previewId}/file` (cần Bearer: khách của booking, staff có job trên booking, hoặc admin), trả `image/*` với `nosniff`. Thư viện đọc multipart: `multer`.

## Rules and checks

Mỗi mục chạy được trên seed mới (`npm run seed`). `{{token:<tên>}}` là token của tài khoản trong bảng Demo accounts.

| ID | Thực thi ở (`server/src/`) | Test (`server/test/`) |
| --- | --- | --- |
| R1 | `modules/schedule/service.js` | `r1-schedule.test.js`: `R1 ...` |
| R2 | `modules/bookings/service.js`, `modules/chat/service.js` | `r2-r3-create-booking.test.js`: `R2 ...` |
| R3 | `modules/bookings/service.js`, `modules/payments/routes.js` | `r2-r3-create-booking.test.js`, `r8-payments.test.js`: `R3 ...` |
| R4 | `modules/payments/routes.js`, `modules/jobs/work.js` | `r4-deposit.test.js`: `R4 ...` |
| R5 | `modules/gallery/routes.js` | `r5-gallery.test.js`: `R5 ...` |
| R6 | `modules/jobs/routes.js`, `modules/gallery/`, `modules/payments/routes.js` | `r6-jobs.test.js`: `R6 ...` |
| R7 | `modules/bookings/service.js`, `work-sync.js` | `n4-booking-mutations.test.js`, `r7-booked-work.test.js`: `R7 ...` |
| R8 | `modules/payments/routes.js`, `vnpay.js` | `r8-payments.test.js`, `vnpay.test.js`: `R8 ...` |
| R9 | `modules/reminders/email.js` | `r9-reminders.test.js`: `R9 ...` |
| S1 | mọi truy vấn dùng tham số; `middleware/validate.js` | `s1-sql-injection.test.js`: `S1 ...` |
| S2 | `config/env.js`, `.gitignore` | `boot.test.js`, `s2-secrets.test.js`: `S2 ...` |
| S3 | `middleware/cors.js` | `s3-cors.test.js`: `S3 ...` |
| S4 | `middleware/auth.js`, kiểm chủ sở hữu trong từng module | `s4-jobs-photos.test.js` và các test `S4 ...` |
| S5 | `modules/jobs/uploads.js` | `s5-upload.test.js`, `uploads.test.js`: `S5 ...` |

### R1

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-24T09:00:00+07:00", "endsAt": "2026-10-24T10:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-24T10:00:00+07:00", "endsAt": "2026-10-24T12:00:00+07:00"}}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available":false,"conflicts":[{"resourceType":"staff","resourceId":"staff-mai","startsAt":"…","endsAt":"…","reason":"Mai bận makeup từ 08:00 đến 12:00."}],"alternatives":[…]}
```

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-24T13:00:00+07:00", "endsAt": "2026-10-24T14:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-24T14:00:00+07:00", "endsAt": "2026-10-24T16:00:00+07:00"}}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available":true,"conflicts":[],"alternatives":[]}
```

### R2

```http
POST /api/conversations/conv-linh-create-pa4/proposals
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-24T13:00:00+07:00", "endsAt": "2026-10-24T14:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-24T14:00:00+07:00", "endsAt": "2026-10-24T16:00:00+07:00"}}}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"proposal-01","status":"pending",…}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "conv-linh-create-pa4", "proposalId": "proposal-01"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"…","fieldErrors":{}}}
```

```http
POST /api/conversations/conv-linh-create-pa4/proposals/proposal-01/decision
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"decision": "accept"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"proposal-01","status":"accepted",…}
```

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"conversationId": "conv-linh-create-pa4", "proposalId": "proposal-01"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"…","conversationId":"conv-linh-create-pa4","status":"pending_deposit",…}
```

### R3

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit", "amount": 1}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fieldErrors":{"amount":"…"}}}
```

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","amount":540000,"currency":"VND",…}
```

```http
POST /api/bookings/GS-1031/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "balance"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1031-balance-1","amount":1260000,…}
```

### R4

Cọc thành công cần chữ ký của cổng, nên request dưới đây cho thấy booking không đổi khi chưa có kết quả hợp lệ. Đường thành công và đường trùng lịch (`409 RESOURCE_CONFLICT`, vẫn chờ cọc) nằm trong `r4-deposit.test.js`, ký bằng khóa test.

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","status":"pending",…}
```

```http
POST /api/payments/pay-GS-1024-deposit-1/gateway-result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"vnp_TxnRef": "pay-GS-1024-deposit-1", "vnp_Amount": "54000000", "vnp_ResponseCode": "00"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"INVALID_GATEWAY_RESULT","message":"…","fieldErrors":{}}}
```

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1024","status":"pending_deposit",…}
```

### R5

```http
PUT /api/bookings/GS-1033/gallery/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["preview-GS-1033-1", "preview-GS-1033-2", "preview-GS-1033-3", "preview-GS-1033-4", "preview-GS-1033-5", "preview-GS-1033-6", "preview-GS-1033-7", "preview-GS-1033-8", "preview-GS-1033-9", "preview-GS-1033-10", "preview-GS-1033-11", "preview-GS-1033-12", "preview-GS-1033-13", "preview-GS-1033-14", "preview-GS-1033-15", "preview-GS-1033-16", "preview-GS-1033-17", "preview-GS-1033-18", "preview-GS-1033-19", "preview-GS-1033-20", "preview-GS-1033-21", "preview-GS-1033-22", "preview-GS-1033-23", "preview-GS-1033-24", "preview-GS-1033-25", "preview-GS-1033-26", "preview-GS-1033-27", "preview-GS-1033-28", "preview-GS-1033-29", "preview-GS-1033-30", "preview-GS-1033-31"]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fieldErrors":{"photoIds":"…"}}}
```

```http
PUT /api/bookings/GS-1033/gallery/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["preview-GS-1031-1"]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fieldErrors":{"photoIds":"…"}}}
```

```http
PUT /api/bookings/GS-1033/gallery/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": ["preview-GS-1033-1"]}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

```http
PUT /api/bookings/GS-1033/gallery/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["preview-GS-1033-1", "preview-GS-1033-2", "preview-GS-1033-3", "preview-GS-1033-4", "preview-GS-1033-5", "preview-GS-1033-6", "preview-GS-1033-7", "preview-GS-1033-8", "preview-GS-1033-9", "preview-GS-1033-10", "preview-GS-1033-11", "preview-GS-1033-12", "preview-GS-1033-13", "preview-GS-1033-14", "preview-GS-1033-15", "preview-GS-1033-16", "preview-GS-1033-17", "preview-GS-1033-18", "preview-GS-1033-19", "preview-GS-1033-20", "preview-GS-1033-21", "preview-GS-1033-22", "preview-GS-1033-23", "preview-GS-1033-24", "preview-GS-1033-25", "preview-GS-1033-26", "preview-GS-1033-27", "preview-GS-1033-28", "preview-GS-1033-29", "preview-GS-1033-30"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1033","selectionLimit":30,…}
```

### R6

Đổi lịch trước để công việc chụp của GS-1031 về `pending`.

```http
PATCH /api/bookings/GS-1031/schedule
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-27T13:00:00+07:00", "endsAt": "2026-10-27T14:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-27T14:00:00+07:00", "endsAt": "2026-10-27T16:00:00+07:00"}}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1031","status":"booked",…}
```

```http
PATCH /api/jobs/job-GS-1031-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "completed"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"JOB_NOT_EDITABLE","message":"…","fieldErrors":{}}}
```

```http
POST /api/bookings/GS-1031/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "balance"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"PAYMENT_NOT_ELIGIBLE","message":"…","fieldErrors":{}}}
```

```http
POST /api/bookings/GS-1031/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"DELIVERY_NOT_READY","message":"…","fieldErrors":{}}}
```

### R7

```http
PATCH /api/bookings/GS-1031/schedule
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-24T09:00:00+07:00", "endsAt": "2026-10-24T10:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-24T10:00:00+07:00", "endsAt": "2026-10-24T12:00:00+07:00"}}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"RESOURCE_CONFLICT","message":"…","fieldErrors":{},"conflicts":[{"resourceType":"staff","resourceId":"staff-mai","startsAt":"…","endsAt":"…","reason":"Mai bận makeup từ 08:00 đến 12:00."}]}}
```

```http
PATCH /api/bookings/GS-1031/schedule
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-24T13:00:00+07:00", "endsAt": "2026-10-24T14:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-24T14:00:00+07:00", "endsAt": "2026-10-24T16:00:00+07:00"}}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1031","status":"booked",…}
```

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-24T13:00:00+07:00", "endsAt": "2026-10-24T14:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-24T14:00:00+07:00", "endsAt": "2026-10-24T16:00:00+07:00"}}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available":false,"conflicts":[…],"alternatives":[…]}
```

```http
POST /api/bookings/GS-1031/cancel
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1031","status":"cancelled",…}
```

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-24T13:00:00+07:00", "endsAt": "2026-10-24T14:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-24T14:00:00+07:00", "endsAt": "2026-10-24T16:00:00+07:00"}}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"available":true,"conflicts":[],"alternatives":[]}
```

### R8

Kết quả đúng chữ ký gửi hai lần chỉ áp một lần: `r8-payments.test.js`. Gọi thử từ ngoài cho thấy các lần bị từ chối.

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","status":"pending",…}
```

```http
POST /api/payments/pay-GS-1024-deposit-1/gateway-result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"vnp_TxnRef": "pay-GS-1024-deposit-1", "vnp_Amount": "54000000", "vnp_ResponseCode": "00"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"INVALID_GATEWAY_RESULT","message":"…","fieldErrors":{}}}
```

```http
POST /api/payments/pay-GS-1024-deposit-1/gateway-result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"vnp_TxnRef": "pay-GS-1024-deposit-1", "vnp_Amount": "54000000", "vnp_ResponseCode": "00", "vnp_SecureHash": "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"INVALID_GATEWAY_RESULT","message":"…","fieldErrors":{}}}
```

```http
GET /api/payments/pay-GS-1024-deposit-1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","status":"pending",…}
```

### R9

Admin đổi GS-1031 sang 24/10 để mốc nhắc đã đến hạn so với `APP_NOW`.

```http
PATCH /api/bookings/GS-1031/schedule
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-24T13:00:00+07:00", "endsAt": "2026-10-24T14:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-24T14:00:00+07:00", "endsAt": "2026-10-24T16:00:00+07:00"}}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1031","status":"booked",…}
```

Chạy hai lần trong `server/`: lần đầu in `"sent":1`, lần sau `"sent":0`. Thư nằm ở mail catcher.

```sh
npm run reminders
npm run reminders
```

```http
GET /api/me/reminders
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

[{"id":"…","bookingId":"GS-1031","scheduledAt":"…","milestoneAt":"…","channels":["account","email"],"emailStatus":"…","message":"…"}]
```

Booking đã hủy không được gửi: gọi `POST /api/bookings/GS-1031/cancel` rồi chạy lại lệnh, không có thư mới (`r9-reminders.test.js`).

### S1

```http
POST /api/auth/login
Content-Type: application/json

{"email": "linh@gradstudio.test", "password": "' OR '1'='1"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"INVALID_CREDENTIALS","message":"Email hoặc mật khẩu không đúng.","fieldErrors":{}}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email": "' OR '1'='1", "password": "x"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu không hợp lệ.","fieldErrors":{"email":"Email không hợp lệ."}}}
```

### S2

Chạy trong `server/`, không nạp `.env` và không đặt `JWT_SECRET`. Server dừng, mã thoát 1, in `Configuration error: JWT_SECRET is not set...`:

```sh
node src/server.js
```

Tìm trong lịch sử mọi nhánh. Lệnh đầu không in gì; lệnh sau chỉ in giá trị giữ chỗ (`USER:PASSWORD`, `nobody@127.0.0.1:1`):

```sh
git log --all --name-only --pretty=format: | grep -E '(^|/)\.env$|marking\.env'
git log --all -p | grep -E 'postgres(ql)?://[^:/@ ]+:[^@ ]+@'
```

### S3

```http
GET /api/catalogue
Origin: http://attacker.example
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"studio":…,"services":…,"shootTypes":…,"extras":…,"photos":…,"reviews":…,"presentation":…}
```

Câu trả lời không có header `Access-Control-Allow-Origin` (xem bằng `curl -i`).

### S4

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

```http
PUT /api/bookings/GS-1024/gallery/selection
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"photoIds": []}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

```http
GET /api/conversations/conv-seed-GS-1024
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

```http
PATCH /api/jobs/job-GS-1031-shoot
Authorization: Bearer {{token:staff3}}
Content-Type: application/json

{"status": "in_progress"}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

```sh
curl -i http://localhost:3001/api/jobs/job-GS-1033-shoot/previews -H "Authorization: Bearer {{token:staff3}}" -F "file=@screenshots/my-appointments-360.png;type=image/png"
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

```http
POST /api/bookings
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"conversationId": "conv-linh-create-pa4", "proposalId": "proposal-01"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fieldErrors":{}}}
```

```http
PATCH /api/bookings/GS-1031/schedule
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-24T13:00:00+07:00", "endsAt": "2026-10-24T14:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-24T14:00:00+07:00", "endsAt": "2026-10-24T16:00:00+07:00"}}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fieldErrors":{}}}
```

```http
POST /api/bookings/GS-1031/cancel
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fieldErrors":{}}}
```

```http
PATCH /api/bookings/GS-1032/final-link
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"finalFileUrl": "/demo/gs-1027-final.webp"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fieldErrors":{}}}
```

```http
POST /api/admins
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"name": "X", "email": "x@gradstudio.test", "password": "abcdefgh1"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fieldErrors":{}}}
```

```http
PUT /api/settings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"openingHours": {"opensAt": "08:00", "closesAt": "19:00"}, "reminderOffsetHours": 24}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fieldErrors":{}}}
```

```http
GET /api/previews/preview-GS-1031-1/file
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHENTICATED","message":"…","fieldErrors":{}}}
```

```http
GET /api/previews/preview-GS-1031-1/file
Authorization: Bearer {{token:customer2}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

### S5

Chạy từ thư mục gốc repo. Với `curl` thật, tạo trước file lớn hơn 5 MiB một byte; `{{file:...}}` là cú pháp của contract-check.

```sh
curl -i http://localhost:3001/api/jobs/job-GS-1033-shoot/previews -H "Authorization: Bearer {{token:tuan}}" -F "file=@{{file:too-big.png:5242881B}};type=image/png"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fieldErrors":{"file":"…"}}}
```

```sh
curl -i http://localhost:3001/api/jobs/job-GS-1033-shoot/previews -H "Authorization: Bearer {{token:tuan}}" -F "file=@index.html;filename=photo.jpg;type=image/jpeg"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fieldErrors":{"file":"…"}}}
```

```sh
curl -i http://localhost:3001/api/jobs/job-GS-1033-shoot/previews -H "Authorization: Bearer {{token:tuan}}" -F "file=@screenshots/my-appointments-360.png;filename=../../index.js;type=image/jpeg"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"preview-GS-1033-32","url":"…","alt":"…"}
```

## Payments and reminders

Cổng: VNPay sandbox (`sandbox.vnpaytest.vn`). Server dựng URL đã ký (`vnp_Amount` lấy từ booking), khách trả trên trang sandbox, VNPay đưa trình duyệt về `VNP_RETURN_URL/{paymentId}` kèm chữ ký. Client gửi nguyên các tham số `vnp_*` lên `POST /api/payments/{paymentId}/gateway-result`. Server chỉ đổi trạng thái khi chữ ký HMAC-SHA512, mã phiên, số tiền và mã merchant đều đúng. Không dùng webhook. `vnp_TxnRef` là mã phiên cộng đuôi ngẫu nhiên, vì VNPay từ chối mã đã trả và mã phiên lặp lại sau mỗi lần seed.

Thẻ test sandbox: NCB `9704198526191432198`, `NGUYEN VAN A`, `07/15`, OTP `123456`.

Cọc thành công tạo job trang điểm (nếu có), job chụp và một lời nhắc trước mốc sớm nhất, mặc định 24 giờ (Superadmin đổi được). Khách đọc ở `GET /api/me/reminders`.

Gửi thư nhắc bằng lệnh `npm run reminders` trong `server/`: chạy một lượt rồi thoát, gửi các lời nhắc đến hạn theo `APP_NOW`, không gửi lại thư đã gửi, không gửi cho booking đã hủy.

## Product owner decisions

Chưa dựa vào quyết định bổ sung nào của product owner. Bản làm theo rubric và [final project brief](docs/pa3/requirements/GradStudio-final-project-brief.pdf).

## Not done

- Giao dịch thành công thật trên sandbox VNPay: cọc đã thử ngày 21/12, khoản 70% ngày 23/12 (xem AI-LOG.md), cả hai trên nhánh của Tân; chưa thử lại trên bản nộp. Ngày 23/12 trên bản tích hợp đã thử hủy giao dịch: kết quả có chữ ký được nhận, booking vẫn chờ cọc.
- Chưa chạy trên `node:22-slim` và `postgres:17`; đã chạy trên Node 24 và PostgreSQL 18.
- Booking tạo từ chat có mã dạng `GS-<uuid>`, không phải `GS-1024` (booking `GS-1024` có sẵn trong seed).
- Chưa chạy lại W3C validator.
