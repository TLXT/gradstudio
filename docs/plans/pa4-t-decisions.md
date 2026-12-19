# PA4 · Quyết định tạm cho phần giao giữa #35 (Tân) và #34 (Nguyên)

Ngày 19/12/2026. Người quyết: Tân. **Nguyên chưa xác nhận.** Các mục dưới đây được quyết để việc của #35 không bị chặn. Nếu code #34 của Nguyên đã làm khác, theo bên Nguyên và sửa file này.

## 1. Hàm dùng chung

Đặt ở `server/src/modules/bookings/service.js` (CommonJS, `async`). `client` là client của transaction đang mở (`db.tx`), để cọc, booking, job và nhắc lịch ghi cùng một transaction.

| Hàm | Quyết định |
| --- | --- |
| `checkClash(client, { bookingId, excludeBookingId = bookingId })` | Không ghi gì. Trả `[]` nếu người và phòng còn trống, ngược lại mảng `{ resourceType: 'staff' \| 'room' \| 'studio', resourceId, startsAt, endsAt, reason }` theo `docs/api/04-schedule.md`. |
| `applyBookingTransition(bookingId, to, client)` | Chữ ký theo #35. Khóa dòng (`select ... for update`). Cho phép `pending_deposit → booked`, `booked → completed`, `pending_deposit/booked → cancelled`; bước khác ném `AppError(409, 'CONFLICT', ...)`. Trả dòng booking sau khi đổi. |
| `getReminderOffsetHours(client)` | Số nguyên giờ từ settings, mặc định 24. |

## 2. Bảng `bookings` mà #35 đọc

| Cột | Kiểu |
| --- | --- |
| `id` | text, khóa (vd. `GS-1024`) |
| `customer_id` | text, tham chiếu `users.id` |
| `status` | `pending_deposit`, `booked`, `completed`, `cancelled` |
| `package_id`, `photo_quota` | text, integer (Premium: 30) |
| `total_amount`, `deposit_amount`, `balance_amount` | integer VND |
| `deposit_status`, `balance_status` | `pending`, `paid` |
| `photographer_id`, `makeup_id`, `room_id` | text; `makeup_id` null nếu không makeup |
| `shoot_starts_at`, `shoot_ends_at`, `makeup_starts_at`, `makeup_ends_at` | timestamptz; hai cột makeup null nếu không makeup |
| `final_file_url`, `photos_ready` | text null, boolean mặc định false |
| `created_at`, `updated_at` | timestamptz |

## 3. Ai ghi gì

- Nguyên sở hữu bảng `bookings` và `status`. #35 đổi `status` chỉ qua `applyBookingTransition`.
- Tân ghi `deposit_status`, `balance_status`, `photos_ready` trong transaction của mình.
- Sau khi cổng xác nhận cọc: `checkClash`. Trống thì `applyBookingTransition(id, 'booked', client)`, tạo job và lời nhắc. Trùng thì trả `409 RESOURCE_CONFLICT` kèm `conflicts`, phiên giữ `pending`, booking giữ Chờ cọc.
- Phân công: lấy đúng `photographer_id` và `makeup_id` đã lưu trên booking, #35 không tự chọn người khác. Job `edit` giao cho photographer.
- Lời nhắc: `scheduled_at` = `makeup_starts_at` (nếu có) hoặc `shoot_starts_at`, trừ `getReminderOffsetHours()` giờ. Bảng `reminders` theo `docs/api/07-reminders.md`; Nguyên chỉ cập nhật `email_status`, `sent_at`.

## 4. Seed cần có (theo `docs/handoffs/tan.md`)

Tất cả của `customer-linh`, gói Premium.

| ID | Trạng thái |
| --- | --- |
| `GS-1024` | `pending_deposit`, cọc 540000, còn lại 1260000, ngày 24/10/2026, Mai makeup, Tuấn chụp, Phòng B, lịch còn trống |
| `GS-1030` | `pending_deposit`, makeup Mai 08:00–09:00 và chụp 09:00–11:00 ngày 24/10, trùng khoảng Mai bận 08:00–12:00 |
| `GS-1031` | `booked`, đã cọc, job chụp xong, có ảnh đã chọn, chưa trả 70%, job `job-GS-1031-edit` đang `pending`; 27/10 14:00–16:00 |
| `GS-1032` | `booked`, đã trả đủ, `photos_ready=true`, `final_file_url=/demo/gs-1027-final.webp`; 28/10 14:00–16:00 |
| `GS-1033` | `booked`, đã cọc, job chụp xong, 31 preview `preview-GS-1033-1..31`, chưa chọn; 29/10 14:00–16:00 |

Nguyên seed booking và lịch bận; Tân seed payments, jobs, previews của các booking này.

## 5. Chưa quyết được ở đây

- Máy chấm không có internet thì không mở được trang thanh toán VNPay sandbox. Cần hỏi nhóm hoặc giảng viên.
- `VNP_TMN_CODE`, `VNP_HASH_SECRET` cần đăng ký tài khoản sandbox; giá trị thật chỉ để trong `marking.env`.
