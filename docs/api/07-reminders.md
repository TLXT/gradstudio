# API nhắc lịch · M03 G7

Contract M03. `GET /api/me/reminders` yêu cầu Bearer role Khách, không có path/query parameters hoặc body. Trả `200` với mảng các lời nhắc thuộc booking của tài khoản hiện tại, sắp theo `scheduledAt` tăng dần rồi theo `id`. Không có mục nào thì trả `[]`.

| Trường | Kiểu |
| --- | --- |
| `id`, `bookingId` | String. `bookingId` tham chiếu cùng booking với M02. |
| `scheduledAt` | String ISO 8601 có múi giờ, thời điểm dự kiến gửi nhắc. |
| `milestoneAt` | String ISO 8601 có múi giờ, thời điểm bắt đầu mốc sớm nhất của booking. |
| `channels` | Mảng enum `account`, `email`. Mode empty có thể trả mảng rỗng ở mọi cấp. |
| `emailStatus` | `pending` (Chờ gửi), `sent` (Đã gửi), `failed` (Gửi lỗi) hoặc `cancelled` (Đã hủy). |
| `message` | String tiếng Việt do API trả, tóm tắt lời nhắc cho booking. Nội dung phản ánh lịch mới sau khi đổi. |

Tạo một lời nhắc sau khi booking được cọc và recheck thành công. `milestoneAt` là mốc sớm nhất, gồm makeup nếu có. `scheduledAt` là `milestoneAt` trừ `settings.reminderOffsetHours`, mặc định 24 giờ theo [settings](11-settings.md). Helper M02 chọn makeup nếu có, phù hợp với lịch M02 đặt makeup trước khi chụp. Mock dùng trạng thái email từ state. Lời nhắc mới ở `pending`, kể cả khi ngày mẫu đã qua trên đồng hồ máy. Đổi lịch thành công tính lại hai thời điểm, đặt `pending` cho lịch mới và giữ lời nhắc của booking khác. Hủy booking đánh dấu `cancelled` và vẫn trả mục đó để khách thấy lịch nhắc đã hủy. Thay settings giữ lịch nhắc đã lập tới lần đổi lịch tiếp theo.

Tân cung cấp callback đồng bộ `planBookingWork({ state, previous, next, reminderAt })` trả hai mảng đầy đủ `{ jobs, reminders }`, giữ bản ghi của booking khác. Tân truyền callback khi gọi `confirmDeposit`. Vinh cần nối callback qua core cho đổi/hủy M02. Với booking hủy, helper truyền `reminderAt: null`.

Lỗi `401` nếu thiếu/sai token, `403` nếu role khác Khách, `500` ở mode lỗi chung. Dùng [envelope lỗi chung](README.md#định-dạng-lỗi).

## Ví dụ cho checker

Chạy sau cọc GS-1024 thành công qua [payment](06-payments.md). Makeup bắt đầu 13:00 ngày 24/10/2026, nhắc trước 24 giờ.

```http
GET /api/me/reminders
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

[{"id":"…","bookingId":"GS-1024","scheduledAt":"2026-10-23T06:00:00.000Z","milestoneAt":"2026-10-24T13:00:00+07:00","channels":["account","email"],"emailStatus":"pending","message":"…"},…]
```

```http
GET /api/me/reminders
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHENTICATED","message":"…","fieldErrors":{}}}
```

```http
GET /api/me/reminders
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fieldErrors":{}}}
```

## Changes

| Ngày | Thay đổi |
| --- | --- |
| 01/12/2026 | Soạn API đọc nhắc lịch, kênh và trạng thái email theo vòng đời booking. |
| 01/12/2026 | Chuyển sang /api/me/reminders. Thêm hai mốc thời gian, nội dung, trạng thái email và callback tích hợp. |
| 01/12/2026 | Áp dụng envelope lỗi M03 và giữ lời nhắc đã hủy trong danh sách khách. |

- 02/12/2026 · Lượt sửa sau audit PA3. Dùng error.fieldErrors bắt buộc trong ví dụ lỗi và áp dụng index API chung.

- 18/12/2026 · Tân — PA4/#35. Chốt bảng `reminders` để Nguyên làm R9 đọc/ghi `emailStatus`: `id` (text, khóa), `booking_id` (text), `scheduled_at` (timestamptz), `milestone_at` (timestamptz), `channels` (text[], `account`/`email`), `email_status` (text: `pending`, `sent`, `failed`, `cancelled`, mặc định `pending`), `message` (text), `sent_at` (timestamptz, null đến khi gửi), `created_at` (timestamptz). Nguyên chỉ cập nhật `email_status` và `sent_at`. `scheduled_at` = `milestone_at` trừ `getReminderOffsetHours()` giờ. Không đổi endpoint hay body.
