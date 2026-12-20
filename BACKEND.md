# Back end (PA#4)

Phần của Tân (#35). Các phần khác do người phụ trách thêm vào.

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
