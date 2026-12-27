# API công việc nhân viên · M03 G8

Contract M03. Tất cả yêu cầu Bearer role Staff, chỉ thấy việc được giao cho chính tài khoản. Dùng `jobId` do API cấp, chuỗi không rỗng, tối đa 128 ký tự. Các endpoint không có query API. Dùng [envelope lỗi chung](README.md#định-dạng-lỗi).

| Method và path | Body | Thành công |
| --- | --- | --- |
| `GET /api/me/jobs` | Không có. | `200` mảng công việc, `[]` khi trống. |
| `GET /api/jobs/{jobId}` | Không có. | `200` chi tiết công việc, có cấu hình upload cho việc chụp hoặc chỉnh ảnh. |
| `PATCH /api/jobs/{jobId}` | `status` bắt buộc, string `in_progress` hoặc `completed`. | `200` chi tiết đã lưu. |
| `POST /api/jobs/{jobId}/previews` | `multipart/form-data`, một trường `file` bắt buộc, file ảnh JPEG hoặc PNG. | `201` metadata ảnh preview đã thêm. |

Công việc có `id`, `bookingId`, `assigneeId` (string ID của Staff trong auth chung), `title` (string mô tả việc từ API), `taskType` (`makeup`, `shoot`, `edit`), `status` (`pending`, `in_progress`, `completed`, `cancelled`), `startsAt`, `endsAt` (ISO 8601 có múi giờ hoặc null cho việc chỉnh ảnh chưa có giờ cụ thể) và `location` (string, lấy nhãn tài nguyên khi có, hoặc mô tả địa điểm từ seed). Danh sách sắp theo thời điểm bắt đầu, null cuối danh sách, rồi theo ID. Chi tiết thêm `previewUpload` (`null` cho makeup, hoặc object `{ allowedMimeTypes: string[], maxBytes: integer, enabled: boolean }`) và `selectedPhotos` (mảng đối tượng preview theo G9, chỉ có mục ở việc chỉnh ảnh). Danh sách lồng nhau có thể rỗng.

## Vòng đời và validation

- Cọc thành công mới tạo `makeup` nếu có makeup, và `shoot`. Mốc và phòng lấy từ booking/resource. G9 tạo một job `edit` giao cho photographer của booking khi lưu lựa chọn có ảnh lần đầu. Job đọc danh sách ảnh theo lựa chọn đã lưu. Có thể bắt đầu chỉnh sau khi chụp xong và đã lưu lựa chọn, chỉ hoàn tất khi lựa chọn còn hợp lệ và hai khoản đã trả. Trạng thái giữ theo API, độc lập với ngày giờ máy.
- `pending → in_progress → completed`. Gửi lặp trạng thái hiện tại trả dữ liệu đã lưu khi booking còn `booked`. Cập nhật sau hủy, bỏ bước hoặc khi booking đã Hoàn thành trả `409`. Hoàn tất job chỉnh ảnh cập nhật cùng lượt `booking.photosReady=true`.
- Khi đổi lịch thành công, `planBookingWork` giữ tiến độ của job nếu cả năm trường `taskType`, `assigneeId`, `startsAt`, `endsAt`, `location` giữ nguyên. Job có trường thay đổi hoặc mới phát sinh ở `pending`. Việc makeup bị bỏ khỏi lịch được hủy. Đổi lịch thất bại giữ nguyên toàn bộ job và lời nhắc. Khi booking bị hủy, job chưa xong thành `cancelled`, job đã xong giữ lịch sử và mọi job của booking đều chỉ đọc. Lời nhắc thành `cancelled`.
- Staff được giao job `shoot` hoặc `edit` có thể upload khi job chụp đã hoàn thành, job hiện tại chưa hủy, booking `booked` và khoản 70% còn chờ. `previewUpload.enabled` phản ánh các điều kiện này. Giới hạn M03 là một ảnh JPEG hoặc PNG (`image/jpeg`, `image/png`) mỗi request, từ 1 byte đến 5 MiB (5.242.880 byte), không nhận trường multipart thừa. UI đọc giới hạn từ API, kiểm trước rồi gửi `FormData`. API kiểm MIME và kích thước, giới hạn đọc để tránh nhận file vượt ngưỡng vào bộ nhớ. PA3 có thể gắn preview minh họa cục bộ thay file gốc theo rubric. API trả đối tượng preview `{ id, url, alt }`, ba string, với đường dẫn cùng origin do API cấp. G9 thấy ảnh mới ở lần đọc gallery tiếp theo.

| HTTP | Áp dụng |
| --- | --- |
| `400` | PATCH sai body, thiếu/sai enum ở `status` hoặc trường thừa. Upload thiếu/sai MIME, vượt giới hạn, sai multipart hoặc có nhiều file, trả field error `file`. |
| `401`, `403` | Thiếu/sai token hoặc role khác Staff. |
| `404` | Job ngoài quyền sở hữu hoặc không tồn tại, ở các endpoint theo ID. |
| `409` | `JOB_NOT_EDITABLE` khi PATCH bị chặn theo vòng đời, `PREVIEW_UPLOAD_NOT_ALLOWED` khi job/booking chưa đủ điều kiện upload. |
| `500` | Mode lỗi chung. |

## Ví dụ cho checker

Chạy trên seed mới. Admin dời lịch `GS-1031` muộn hơn một giờ để công việc chụp về trạng thái chờ thực hiện (lưu lại đúng lịch cũ thì tiến độ được giữ).

### Chuẩn bị công việc

```http
PATCH /api/bookings/GS-1031/schedule
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"schedule": {"makeup": {"staffId": "staff-mai", "startsAt": "2026-10-27T14:00:00+07:00", "endsAt": "2026-10-27T15:00:00+07:00"}, "shoot": {"staffId": "staff-tuan", "roomId": "room-b", "startsAt": "2026-10-27T15:00:00+07:00", "endsAt": "2026-10-27T17:00:00+07:00"}}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1031","status":"booked",…}
```

### Staff đọc việc của mình

```http
GET /api/me/jobs
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

[{"id":"…","bookingId":"…","assigneeId":"staff-tuan","taskType":"…","status":"…",…},…]
```

### Đọc công việc chụp

```http
GET /api/jobs/job-GS-1031-shoot
Authorization: Bearer {{token:tuan}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"job-GS-1031-shoot","bookingId":"GS-1031","status":"pending",…}
```

### Staff khác không thấy

```http
GET /api/jobs/job-GS-1031-shoot
Authorization: Bearer {{token:mai}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

### Bắt đầu

```http
PATCH /api/jobs/job-GS-1031-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "in_progress"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"job-GS-1031-shoot","status":"in_progress",…}
```

### Hoàn thành

```http
PATCH /api/jobs/job-GS-1031-shoot
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "completed"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"job-GS-1031-shoot","status":"completed",…}
```

### File quá lớn

```sh
curl -i http://localhost:3001/api/jobs/job-GS-1031-shoot/previews -H "Authorization: Bearer {{token:tuan}}" -F "file=@{{file:too-big.png:6MB}};type=image/png"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fieldErrors":{"file":"…"}}}
```

### Tải ảnh xem trước

```sh
curl -i http://localhost:3001/api/jobs/job-GS-1031-shoot/previews -H "Authorization: Bearer {{token:tuan}}" -F "file=@screenshots/my-appointments-360.png;type=image/png"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"preview-GS-1031-3","url":"…","alt":"…"}
```

## Changes

| Ngày | Thay đổi |
| --- | --- |
| 01/12/2026 | Soạn contract việc Staff, tiến độ, phân quyền và upload preview. |
| 01/12/2026 | Chốt tên nháp /api/me/jobs, taskType/assigneeId, tiến độ pending và điều kiện upload JPEG/PNG. |
| 01/12/2026 | Chốt giao edit cho photographer, so sánh năm trường khi đổi lịch, xử lý job khi hủy và giới hạn upload M03. |

- 02/12/2026 · Lượt sửa sau audit PA3. Dùng error.fieldErrors bắt buộc trong ví dụ lỗi và áp dụng index API chung. Dùng wildcard cho ID, booking và trạng thái của job đứng đầu danh sách có fixture tích hợp.

- 18/12/2026 · Tân — PA4/#35. Upload preview (S5): server kiểm 8 byte đầu (JPEG `FF D8 FF`, PNG `89 50 4E 47 0D 0A 1A 0A`), không tin tên hoặc `Content-Type` khai báo. File sai nội dung trả `400` với field error `file` và không được lưu. File lưu trong `UPLOAD_DIR` (ngoài `server/src/`) với tên do server đặt. URL `previews[].url` là `/api/previews/{previewId}/file`, đọc cần Bearer của staff được giao, khách sở hữu booking hoặc admin, trả `Content-Type` `image/jpeg` hoặc `image/png` cùng `X-Content-Type-Options: nosniff`, không bao giờ HTML. Người khác hoặc không token: `401`/`404`. Giới hạn giữ 1 byte đến 5 MiB, `image/jpeg`, `image/png`. Staff không được giao job trả `404` ở GET/PATCH/upload.

- 23/12/2026 · Tân — PA#4/R6. Ví dụ dùng `GS-1031` và tự đưa công việc chụp về `pending` qua API, vì `GS-1024` chưa cọc nên không có công việc.

- 25/12/2026 · Tân — PA#5/#55. Quy tắc giữ tiến độ không đổi. Ví dụ chuẩn bị trước đây lưu lại đúng lịch cũ và dựa vào lỗi luôn đưa việc về `pending`; nay dời lịch một giờ. Năm trường được so giữa lịch trước và lịch mới của booking, vì việc trong seed chưa có `startsAt`, `endsAt`.
