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

**Cảnh báo:** `npm run seed` và `npm test` xóa toàn bộ dữ liệu trong database ở `DATABASE_URL`. Chỉ trỏ tới database local, tên kết thúc bằng `_test` khi chạy test.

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

## Rules and checks: S1–S3

| ID | Thực thi ở | Test (`server/test/`) |
| --- | --- | --- |
| S1 | Mọi truy vấn dùng tham số; `middleware/validate.js` chỉ nhận field và giá trị trong danh sách | `s1-sql-injection.test.js`: `S1 sign-in: ...`, `S1 scan: ...` |
| S2 | `config/env.js` (không có giá trị dự phòng), `.gitignore` | `boot.test.js`: `S2 server refuses to start without JWT_SECRET...`; `s2-secrets.test.js` |
| S3 | `middleware/cors.js` | `s3-cors.test.js` |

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

```sh
curl -i -H "Origin: http://attacker.example" http://localhost:3001/api/catalogue
```

Trả `200`, không có header `Access-Control-Allow-Origin`.

---

Phần của Tân (#35), từ đây đến mục "Chưa xong". Phần của Nguyên (#34) ở sau đó.

## Payments and reminders

Cổng: VNPay sandbox. Server dựng URL đã ký (`vnp_Amount` lấy từ booking), khách trả trên trang sandbox, VNPay đưa trình duyệt về `VNP_RETURN_URL/{paymentId}` kèm chữ ký. Client gửi nguyên các tham số `vnp_*` lên `POST /api/payments/{paymentId}/gateway-result`. Server chỉ đổi trạng thái khi chữ ký HMAC-SHA512, mã phiên, số tiền và mã merchant đều đúng. Không dùng webhook.

Biến môi trường: `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL`, `VNP_RETURN_URL` (mẫu ở `server/.env.example`).

Thẻ test sandbox: NCB `9704198526191432198`, `NGUYEN VAN A`, `07/15`, OTP `123456`.

Cọc thành công tạo job trang điểm (nếu có), job chụp và một lời nhắc trước mốc sớm nhất 24 giờ. Khách đọc ở `GET /api/me/reminders`.

## Uploads

`POST /api/jobs/{jobId}/previews`: một trường `file`, JPEG hoặc PNG, 1 byte đến 5 MiB. Loại file lấy từ byte đầu, không tin tên hay `Content-Type`. File bị từ chối không được ghi. Tên do server đặt ngẫu nhiên, lưu ở `UPLOAD_DIR`. Đọc lại qua `GET /api/previews/{previewId}/file` (cần Bearer: khách của booking, staff có job trên booking, hoặc admin), trả `image/*` với `nosniff`. Thư viện đọc multipart: `multer`.

## Data model

| Bảng | Nội dung |
| --- | --- |
| `payments` | Phiên thanh toán. Index duy nhất: mỗi booking và khoản chỉ một phiên chờ, một phiên thành công. |
| `jobs` | Công việc của staff; mỗi booking một job còn hiệu lực cho mỗi loại. |
| `previews` | Ảnh xem trước; `storage_key` là tên file trong `UPLOAD_DIR`. |
| `gallery_selections` | Ảnh khách đã chọn, theo thứ tự. |
| `reminders` | Lời nhắc; R9 chỉ cập nhật `email_status`, `sent_at`. |
| `bookings`, `resource_busy` | **Tạm**, đến khi #34 thay. |

## Rules and checks

| Rule | Thực thi ở | Test (`server/test/`) | Request minh họa |
| --- | --- | --- | --- |
| R4 | `modules/payments/routes.js`, `modules/jobs/work.js` | `r4-deposit.test.js`: `R4 ...` | `POST /api/payments/pay-GS-1030-deposit-1/gateway-result` → `409 RESOURCE_CONFLICT` |
| R5 | `modules/gallery/routes.js` | `r5-gallery.test.js`: `R5 ...` | `PUT /api/bookings/GS-1033/gallery/selection` với 31 ảnh → `400` |
| R6 | `modules/jobs/routes.js`, `modules/gallery/routes.js` | `r6-jobs.test.js`: `R6 ...` | `PATCH /api/jobs/job-GS-1024-shoot` `{"status":"completed"}` khi đang `pending` → `409` |
| R8 | `modules/payments/routes.js`, `vnpay.js` | `r8-payments.test.js`, `vnpay.test.js` | `gateway-result` sai chữ ký → `400 INVALID_GATEWAY_RESULT` |
| S4 | route jobs, gallery, payments, previews | `s4-jobs-photos.test.js` | `customer2` `GET /api/bookings/GS-1024/gallery` → `404` |
| S5 | `modules/jobs/uploads.js` | `s5-upload.test.js`, `uploads.test.js` | Upload file HTML đặt tên `.png` → `400` |

## Chưa xong

- Chưa thử với sandbox VNPay thật và PostgreSQL thật (test chạy trên PGlite).
- Bookings, lịch bận và số giờ nhắc đang là bản tạm của #35.
- Màn hình `client/` chưa nối với các endpoint này.

# GradStudio PA4 — Backend đang phát triển

Phần bàn giao hiện tại của Nguyễn Đặng Khôi Nguyên (24120394), issue #34. Ngày 22/12/2026. Tài liệu này mô tả source và kiểm tra hiện có; chưa chứng nhận toàn backend, tích hợp hoặc bài nộp đã hoàn thành. Các phần của Vinh/Tân cần owner bổ sung và review.

## How to run và môi trường

Backend trong `server/`, Node >=22, Express/CommonJS và PostgreSQL qua node-postgres. Dependency hiện có cài bằng `npm ci --ignore-scripts` trong server. `.env` là cấu hình local bị Git ignore; tên biến nằm trong [env example](server/.env.example). Không đưa giá trị thực, password hoặc token vào tài liệu/commit.

`npm start` trong server khởi động API, không có nghĩa React đã được chuyển khỏi mock. `npm run seed` ghi schema/dữ liệu mẫu vào DATABASE_URL đang chọn; chỉ thực hiện trên DB dev đã được nhóm xác định. Supabase hiện mới kiểm tra kết nối đọc với TLS; chưa thực hiện seed/migration hoặc kiểm giao diện cloud trong phần Nguyên.

### Chạy test

Mọi máy chạy theo cùng một cách, không cần đặt biến môi trường bằng tay:

1. Tạo database `gradstudio_test` trên PostgreSQL của máy mình (chỉ làm một lần; thay `USER` bằng role của bạn).

   PostgreSQL trên Windows, cổng 5432:

   ```powershell
   createdb -h localhost -p 5432 -U postgres -O USER gradstudio_test
   ```

   PostgreSQL trong WSL, ví dụ cổng 5433 (`pg_lsclusters` trong WSL cho biết cổng thật):

   ```powershell
   wsl -- sudo -u postgres createdb -p 5433 -O USER gradstudio_test
   ```

2. Copy `server/.env.example` thành `server/.env`, điền user, mật khẩu và cổng trong `DATABASE_URL`.
3. Trong `server/`, chạy `npm ci` rồi `npm test`.

**Cảnh báo:** `npm test` xóa toàn bộ dữ liệu trong database ở `DATABASE_URL`. `npm start` và `npm run seed` cũng dùng biến này, nên sau khi test hãy chạy `npm run seed` nếu muốn có lại dữ liệu mẫu. Test chỉ chạy khi host là `localhost`, `127.0.0.1` hoặc `[::1]` và tên database kết thúc bằng `_test` (chốt `assertDisposableDb` trong `server/test/helpers.js`).

Ngoài `npm test`, có thể dùng [runner PostgreSQL tạm](checks/pa4/nguyen/run-isolated-baseline.py), không dùng `.env` cloud để chạy resetDb. Runner tự tạo DB local, inject env cho process con và dừng instance sau chạy. Thư mục cluster ở tmp/ bị ignore. Có thể chọn file và `--no-evidence` để chỉ xem console:

```powershell
python checks/pa4/nguyen/run-isolated-baseline.py --test-file n5-superadmin.test.js --no-evidence
```

Để chạy toàn bộ phần hiện có, truyền các file auth, boot, errors, helpers, seed, r1-schedule, n3-chat-booking, n5-superadmin và `--check-file verify-n2-helpers.cjs`. Danh sách test có thể thay đổi ở các mốc sau; không lấy kết quả cũ cho code mới. Không trỏ `DATABASE_URL` tới Supabase khi chạy test.

## Data model và ownership

| Bảng | Owner | Nội dung hiện tại |
| --- | --- | --- |
| users | Vinh; Nguyên thêm Admin qua API | Danh tính/role/hash bcrypt dùng chung; không có admins store thứ hai |
| conversations, messages, proposals | Nguyên | Hội thoại theo customer; tin có ordinal identity; một proposal hiệu lực/hội thoại |
| studio_resources, resource_busy | Nguyên | Nhân sự/phòng và lịch bận cố định |
| bookings | Nguyên | Booking aggregate, FK hội thoại/proposal/tài nguyên/users; snapshots tiền/quota và payment flags dùng chung với Tân |
| studio_settings | Nguyên | Một row studio: giờ mở cửa, offset 1–168 và Asia/Ho_Chi_Minh |
| catalogue | Vinh; Nguyên đọc qua bookings/catalogue.js | Query giá/quota đã có theo schema owner; module production/FK catalogue chưa tích hợp |
| payments/jobs/gallery/reminders | Tân | Có công việc riêng ở nhánh Tân; chưa merge hoặc nghiệm thu liên gói ở phần này |

Thứ tự seed theo core Vinh: users → catalogue → chat → schedule → bookings → settings → payments → jobs → gallery → reminders. Không tạo FK vòng từ chat tới bảng bookings chưa tồn tại. Messages thêm ordinal bằng ALTER ADD COLUMN IF NOT EXISTS để hỗ trợ cả schema N2 đã có. RLS bật trên các bảng mới của Nguyên; kiểm DB local không thay nghiệm thu quyền Data API toàn project Supabase hoặc bảng users của Vinh.

## API phần Nguyên hiện có

| Endpoint | Role | Phạm vi |
| --- | --- | --- |
| GET /api/schedule/resources, POST /api/schedule/check | admin | R1 đọc DB, không giữ slot |
| GET /api/conversations | admin/customer | Filter status, chỉ hội thoại thuộc scope |
| POST /api/conversations | customer | Văn bản có/không gói và booking_request; kiểm ID catalogue, ngày/giờ/extraIds trước ghi, lưu DB trong cùng transaction |
| GET /api/conversations/:id, POST .../messages | admin/customer sở hữu | Đọc/gửi tin theo hội thoại |
| POST /api/conversations/:id/proposals | admin | Kiểm catalogue/R1, thay proposal hiệu lực và thêm message cùng transaction; không giữ slot |
| POST /api/conversations/:id/proposals/:pid/decision | customer sở hữu | Accept/decline, idempotency và stale check |
| POST /api/bookings | admin | Kiểm agreement, đọc giá/quota catalogue DB, tạo snapshot pending; cần module catalogue production |
| GET /api/bookings, GET /api/bookings/:id | admin/customer sở hữu | Snapshot DB; finalFileUrl chỉ trong detail Admin |
| GET/POST /api/admins | superadmin | List/create tài khoản admin trong users |
| GET/PUT /api/settings | superadmin | Lưu atomic giờ mở cửa/offset |

Contract: [chat](docs/api/03-chat.md), [schedule](docs/api/04-schedule.md), [bookings](docs/api/05-bookings.md), [admins](docs/api/10-admins.md), [settings](docs/api/11-settings.md). JWT/auth/error/validate dùng nền #33, không viết core thứ hai. Sai ownership đọc entity trả 404, sai role 403, không token 401. SQL dùng placeholder; không nối input vào truy vấn.

## Rules and checks — phạm vi đã chứng minh

| Rule/resource | Source | Test và giới hạn |
| --- | --- | --- |
| R1 | schedule/service.js, routes.js; bookings/service.js | r1-schedule.test.js: roster/free/clash/alternatives, interval/offset, validation, booked/pending, DB busy, opening hours, read-only |
| Booking helper | bookings/service.js | verify-n2-helpers.cjs kiểm transaction rollback/concurrency/gates; verification sau code, không thay R4 HTTP payment |
| R2 | chat/service.js/routes.js; bookings/service.js/routes.js | r2-r3-create-booking.test.js kiểm proposal/agreement/decline/stale decision/create repeat/concurrency; chưa nghiệm thu production/UI |
| R3 | bookings/catalogue.js và service.js | Schema/seed catalogue thật của Vinh trong DB test; đổi giá/quota trước create chứng minh đọc DB, snapshot tồn tại sau đổi giá/restart; production module/FK còn chờ tích hợp |
| R7 backend | bookings/routes.js, service.js, work-sync.js | Booked/pending reschedule/cancel, atomic jobs/reminders, clash/fault rollback, concurrency; gallery receive và peer integration còn chờ |
| R9 Reminders một phần | reminders/email.js; src/send-reminders.js | r9-reminders.test.js: SMTP TCP cục bộ, due/owner/time/location, repeat, failed/retry, cancelled/future/account-only, concurrency; chưa tích hợp API Tân/SMTP bên ngoài |
| S4 một phần | Các router phần Nguyên | R1/N3/N5 có request thành công cùng ca chặn; phần mutation booking/jobs/gallery chờ gói liên quan |
| G11 | admins/routes.js; settings/routes.js, service.js | n5-superadmin.test.js kiểm role, validation, duplicate/concurrency, login Admin mới và settings persistence/atomic |

N2: 48/48 gồm nền và verification; N3: 60/60 sau thêm 12 test N3; các lượt có thời điểm và phạm vi trong AI log/handoff. Lịch sử RED của endpoint mới ban đầu là 404 hạ tầng, không coi là RED nghiệp vụ hợp lệ. Không tạo lại lịch sử để nhận đã đạt tiêu chí đó.

N5 ngày 22/12/2026: riêng 6 test Superadmin/settings đạt 6/6; hồi quy đầy đủ 66/66, 0 fail/skip, duration 55679.4398 ms. Test N5 ở commit f7ccf4a trước implementation, giữ nguyên sau code. Runner chạy `--no-evidence` trên cluster tạm rồi dừng, kết quả ở console và AI log, không có TAP/JSON mới cho lượt này. Chưa kiểm G11 trên React build hoặc DB cloud.

N4 phase 1: test mục tiêu 6/6, hồi quy 72/72 (50093.0873 ms), chưa bao gồm kiểm code SMTP config thêm sau. Người dùng cho phép Nodemailer 10.6.10, đã pin dependency và cài --ignore-scripts; config.smtp là nguồn SMTP duy nhất, gồm host/port/secure/user/pass/from. Config validation và 2 boot test đạt sau thay đổi; worker SMTP và email **chưa được triển khai**, không lấy dependency load thay bằng chứng gửi thư.

Hồi quy tiếp sau khi SMTP config/dependency đã thay đổi: 72/72 pass, 0 fail/skip, 58712.4974 ms. Không có SMTP connection hoặc Supabase mutation trong lượt hồi quy này; test sử dụng PostgreSQL tạm và instance đã dừng.

## Settings và điểm nối công việc

### Chạy email worker R9

Sau khi tích hợp schema/seed reminders của Tân vào DB dùng để chạy ứng dụng, cấu hình SMTP qua các biến trong `server/.env.example`, rồi chạy trong `server/`:

```sh
npm run reminders
```

Lệnh chạy một lượt rồi thoát, không cài scheduler. Chọn pending/failed đến hạn theo config.now(); mỗi mục thử tối đa một lần trong một lượt. Nội dung đọc owner/booking/phòng hiện hành, dùng múi giờ Asia/Ho_Chi_Minh. Không gửi mục account-only hoặc booking không còn booked. Thiếu bảng reminders là lỗi; worker không tự tạo bảng hoặc trả thành công giả. SMTP_USER/PASS phải cùng có hoặc cùng trống. Host ngoài loopback phải dùng implicit TLS hoặc STARTTLS với kiểm chứng certificate.

Worker khóa booking trước reminder và recheck trước gửi, tương thích thứ tự khóa dự kiến của booked mutation. Chỉ cập nhật email_status và sent_at; không dời scheduled_at khi đổi settings. Output chỉ là số sent/failed/skipped, exit 1 nếu có lỗi, không log credential hay nội dung SMTP. Tiến trình chết hoặc DB commit lỗi sau khi SMTP đã nhận thư vẫn có thể dẫn tới gửi trùng ở lần chạy sau; SMTP không cung cấp atomic commit với PostgreSQL. Không cam kết exactly-once hoặc tự retry ngay trong cùng lượt.

Test consumer commit d56b8fd được giữ nguyên. Lượt mục tiêu 7/7 pass, 5978.6332 ms trên PostgreSQL mới + SMTP TCP thu thư loopback; có xác nhận recipient, nội dung, trạng thái DB, lỗi 451/retry và concurrency. Đây là bằng chứng local SMTP, không phải thư gửi qua nhà cung cấp thật hoặc nghiệm thu GET /api/me/reminders. Tái hiện an toàn từ root:

```sh
python checks/pa4/nguyen/run-isolated-baseline.py --test-file r9-reminders.test.js --no-evidence
```

Không chạy test resetDb trên DATABASE_URL Supabase. Runner trên tạo và dừng PostgreSQL test riêng, không chạm DB đã có.

Hồi quy sau worker: 79/79 pass, 0 fail/skip, 69177.6892 ms, gồm 34 test nền, R1 9, N3 12, N4 6, N5 6, R9 7 và 5 verification helper. PostgreSQL test dừng thành công; không ghi Supabase hoặc gửi thư bên ngoài. Các test giữ nguyên từ commit trước implementation tương ứng. Không lưu TAP/JSON mới vì chạy --no-evidence; console và AI log ghi phạm vi thực tế.

PUT settings chỉ ghi studio_settings, không dời nhắc đã lập. Offset được đọc bằng `getReminderOffsetHours(client)` khi caller lập/đổi lịch. Chưa kiểm lifecycle nhắc lịch thật sau thay settings vì module reminders Tân chưa tích hợp; không tạo bảng/adapter giả để tick hoàn thành.

Helper CommonJS export từ bookings/service.js: checkClash, applyBookingTransition, getReminderOffsetHours, lockBookingResources. Caller dùng cùng `db.tx` client và lấy studio advisory lock trước booking row lock; transition recheck trước booked. Caller chịu trách nhiệm xác nhận gateway và ghi payment/jobs/reminders atomic. [Handoff chi tiết](docs/handoffs/nguyen.md).

## Not done và điều kiện hoàn thành

Cập nhật bàn giao cá nhân: browser G4/G5/G10 đã được kiểm trên dist + real API/DB tạm, [evidence](checks/pa4/nguyen/n7-admin-browser-2026-12-22.md). [Audit cuối](docs/handoffs/nguyen-completion-audit.md) phân biệt phần đã kiểm với integration/review chung bên dưới. Theo điều kiện mới của người dùng, không đợi peer acceptance để chốt goal cá nhân; không đồng nghĩa chứng nhận toàn rubric hoặc đóng issue.

- Tích hợp catalogue DB production/FK và kiểm UI mở chat/proposal/create booking trên bản tích hợp.
- Tích hợp/review adapter đổi/hủy với module Tân và kiểm payment/gallery/receive end-to-end. Adapter phía booking đã có, không còn chờ Tân viết adapter thay.
- Tích hợp worker R9 với schema/API production của Tân; kiểm reschedule/cancel liên gói và SMTP bên ngoài theo rubric.
- Tích hợp React build với server thật, responsive/accessibility/HTML và toàn luồng theo vai trò.
- Rubric PA4 gốc chưa có trong repo đã kiểm tra; chưa kết luận đạt từng tiêu chí hoặc tự chấm điểm.
- Review đồng đội, PR/integration, kiểm bản sạch, evidence cuối và ZIP chung do nhóm điều phối.

Không đánh dấu issue #34 hoàn thành khi những mục trên chưa có bằng chứng phù hợp. [Plan](docs/plans/pa4-nguyen-plan.md) và [checklist](docs/plans/pa4-nguyen-checklist.md) giữ phạm vi công việc đầy đủ.

## Kiểm tích hợp client hiện có — 22/12/2026

Worker R9 đã được người dùng commit tại 455fc3e. Client cài đúng lockfile bằng npm ci --ignore-scripts --no-audit --no-fund (24 packages), rồi npm run build đạt, 133 modules; cảnh báo JavaScript chunk 524.50 kB. Lần build đầu thiếu node_modules nên báo vite không tìm thấy; không sửa/nâng dependency để vượt lỗi. Nội dung dist sau build trùng bản tracked; không đưa thay đổi chỉ do line ending vào bàn giao.

`checks/pa4/nguyen/verify-superadmin-client.cjs` là verification sau implementation, dùng chính createApiClient và createSuperadminApi của client với fetch HTTP thật tới Express và PostgreSQL tạm. Hai ca đạt: tạo Admin/refetch/login/duplicate field error; đọc/lưu settings/nested field error/giữ dữ liệu/role. Lệnh tái hiện từ root:

```sh
python checks/pa4/nguyen/run-isolated-baseline.py --check-file verify-superadmin-client.cjs --no-evidence
```

Kết quả 2/2 pass, 0 fail/skip, 3359.4457 ms; cluster đã dừng. Không gộp thành kết quả suite hồi quy mới hoặc dùng thay bằng chứng DOM/browser, direct route/F5, responsive, bàn phím, validator hay tích hợp nhắc liên gói. Các mục này vẫn chưa kiểm.

Kiểm browser G11 tiếp theo: [bằng chứng và cách tái hiện](checks/pa4/nguyen/n7-superadmin-browser-2026-12-22.md). Chrome native trên Vite preview/API thật/DB tạm đã quan sát direct route qua sign-in và quay lại trang, lưu settings offset 36 rồi F5 vẫn 36, list Thảo từ API, Back về settings và logout. Fixture chỉ bind loopback; kết thúc đã đóng API/Vite/PostgreSQL. Không dùng cấu hình Supabase. Chưa có bằng chứng responsive/validator hoặc kiểm đầy đủ form lỗi, role và các màn khác trong browser.

Kiểm API consumers M02 hiện có: `python checks/pa4/nguyen/run-isolated-baseline.py --check-file verify-m02-clients.cjs --no-evidence` đạt 3/3, 1861.264 ms, PostgreSQL test dừng thành công. Dùng createChatApi/createConversationApi/createSchedulingApi/createBookingApi thật với shared client qua HTTP: thread hai phía, roster/free/clash/field errors và pending mutations/final-link/ownership. Không render React, không thay catalogue hoặc adapters còn thiếu bằng stub, không kiểm create proposal/booking hay booked work-sync.

## PR và phụ thuộc còn chờ

Theo yêu cầu người dùng, [Draft PR #41](https://github.com/TLXT/gradstudio/pull/41) đã mở vào main với 13 commit/60 file, head 6f11dd7, Refs #34. Chưa merge hoặc đóng issue. Browser fixture/report và verification M02 đang ở working tree khi tạo PR, chưa có trong head này; không nhận là file đã publish.

Catalogue backend đã được tìm thấy trên nhánh Vinh_issues tại 50e3be9adac6d369666af0856401dc825e797d11, gồm schema/seed/routes/data và bảng catalogue_packages có price_vnd, photo_quota, price_unit/is_starting_price. Main hiện chưa chứa module đó. Cần review/tích hợp module Vinh trước khi hoàn tất R2/R3; không lấy giá seed booking làm nguồn giá catalogue. R7 vẫn cần adapter đổi/hủy jobs/reminders của Tân; planBookingWork tại 29157bf chỉ insert khi tạo. Nội dung và giới hạn PR ở [bản body đã gửi](docs/plans/pa4-nguyen-pr-draft.md).

Chuẩn bị test R2/R3 tiếp sau: `server/test/r2-r3-create-booking.test.js` đọc schema/seed/data catalogue nguyên của Vinh, snapshot test-only có nguồn và SHA-256 tại `checks/pa4/nguyen/fixtures/vinh-catalogue/README.md`. Không copy routes hay cài module catalogue production. Test dự kiến agreement/decline/stale/idempotency, proposal clash rollback, create concurrency, DB pricing/quota/snapshot qua restart, chèn tiền/owner/package, binding package và quyền. Lượt `--test-file r2-r3-create-booking.test.js --no-evidence`: 8 ca, 1 prerequisite catalogue pass, 7 fail do endpoint proposal 404, 10196.8853 ms; cluster dừng exit 0. Chưa phải RED nghiệp vụ, chưa chứng minh rule qua; test mới cần commit trước implementation. Không nhận suite hiện tại toàn bộ xanh dựa trên kết quả 79 ca cũ.

## R2/R3 implementation sau test commit 564aabf

Cập nhật R7: adapter phía booking đã đồng bộ jobs/reminders khi đổi/hủy booked; 17/17 mục tiêu/helper + 22/22 hồi quy liên quan đạt. [Contract](docs/api/05-bookings.md) và [evidence](checks/pa4/nguyen/r7-booked-2026-12-22.md) ghi policy, lỗi test prerequisite được sửa và giới hạn integration. Các ghi chú cũ nói chưa có adapter là lịch sử trước lượt này.

Cập nhật G3 sau test commit 98ca45a: mở chat từ gói và booking_request đã triển khai, 4/4 test mục tiêu đạt. Hồi quy theo ba nhóm đạt tổng 96/96, có [báo cáo và TAP/JSON](checks/pa4/nguyen/n3-opening-2026-12-22.md); bản full bị ngắt không được tính pass. Tích hợp production/UI vẫn mở; các đoạn chuẩn bị G3 bên dưới là lịch sử trước implementation.

Admin gửi proposal kiểm R1 và tồn tại gói, khóa conversation, thay active proposal, ghi message và cập nhật trạng thái trong cùng transaction. Create booking lấy studio lock → conversation → proposal, kiểm accepted/is_active/package và một booking mỗi hội thoại. Giá/quota/nhãn đọc từ catalogue_packages với row share lock, cọc Math.round(total*30/100), snapshot không bị đổi theo giá catalogue về sau. ID mới dùng GS-UUID, không chiếm mã GS-1024 đã seed. Không tạo payment/jobs/reminders hoặc giữ slot ở pending.

Read adapter nằm trong module booking của Nguyên, không nhân bản catalogue production. Thiếu bảng trả 503 CATALOGUE_UNAVAILABLE; gói không tồn tại hoặc chưa có giá cố định theo booking/quota hợp lệ không được tự tính theo giá tham khảo. Catalogue của Vinh vẫn cần tích hợp/review và package FK chưa thêm. Không tự copy module owner hoặc nhận toàn N3 đã xong.

8/8 test R2/R3 giữ nguyên từ 564aabf đạt, 10174.9229 ms. Hồi quy cùng 11 file test và 3 verification đạt 92/92, 0 fail/skip, 65663.0059 ms, exit 0; PostgreSQL tạm dừng exit 0. Chưa có build/UI create end-to-end hoặc Supabase mutation trong lượt này.

Test mới n3-opening-requests.test.js chuẩn bị tiếp trước implementation G3: 4 ca, 1 pass/3 fail HTTP 503, 5971.511 ms, exit 1, cluster đã dừng. Text-create control trả 201 và bảng catalogue thật có Premium; lỗi xuất phát từ handler chưa hỗ trợ selected package/booking_request, không phải thiếu endpoint/DB. Ca thiếu catalogue giữ text chat hoạt động và trả 503 không ghi dở đạt. Chưa chạy các nhánh invalid form nằm sau control G3 bị chặn. 92/92 hồi quy trước đó không bao gồm file mới này; cần commit test trước khi mở rộng handler.
