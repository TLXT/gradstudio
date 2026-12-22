# API gallery và nhận ảnh · M03 G9

Contract M03. Các endpoint yêu cầu Bearer của Khách sở hữu booking. `bookingId` theo M02. Không có query API. ID ảnh do API cấp, chuỗi không rỗng, tối đa 128 ký tự, phân biệt hoa thường. Dùng [envelope lỗi chung](README.md#định-dạng-lỗi).

| Method và path | Body | Thành công |
| --- | --- | --- |
| `GET /api/bookings/{bookingId}/gallery` | Không có. | `200` gallery, kể cả khi chưa có ảnh. |
| `PUT /api/bookings/{bookingId}/gallery/selection` | Object có `photoIds` bắt buộc, mảng ID ảnh thuộc booking, duy nhất, tối đa `selectionLimit`. Mảng rỗng bỏ toàn bộ lựa chọn. | `200` gallery sau khi thay toàn bộ lựa chọn. |
| `POST /api/bookings/{bookingId}/receive` | Không có. | `200` gallery với booking `completed`, kèm link cuối. |

| Trường gallery | Kiểu và ý nghĩa |
| --- | --- |
| `bookingId`, `bookingStatus` | String và enum booking chung. |
| `selectionLimit` | Integer dương, đọc từ `state.catalogue.packages[].photoQuota` theo `booking.package.id`. Catalogue của gói `graduation-premium` lưu 30. |
| `photos` | Mảng preview theo thứ tự upload, mỗi mục gồm `id`, `url`, `alt` là string. URL cục bộ theo cùng origin, có ảnh tương ứng trên bản build. |
| `selectedPhotoIds` | Mảng string ID đã lưu, theo thứ tự của request thành công gần nhất. GET đọc lại từ API cả sau F5. |
| `payment` | Dữ liệu giá, tiền và trạng thái khoản thanh toán cùng booking, theo object của M02. |
| `photosReady` | Boolean từ `booking.photosReady` và tiến độ job chỉnh hiện tại. Nếu đổi lịch đặt lại job chỉnh về `pending`, gallery báo `false` cho đến khi job đó hoàn tất lại. |
| `canSelect`, `canPayBalance`, `canReceive` | Boolean do API xác định theo vòng đời. |
| `blockingReasons` | Object có `select`, `payBalance`, `receive`, mỗi trường là mảng `{ code: string, message: string }` theo thứ tự kiểm tra. Mảng rỗng khi hành động khả dụng. Mode empty có thể trả các mảng rỗng dù cờ còn false. |
| `finalFileUrl` | String hoặc null. Khách nhận được link sau Nhận ảnh, gồm các lần GET tiếp theo. |

- Chỉ được chọn ảnh khi booking `booked`, đã cọc, chụp xong, có preview và khoản còn lại đang chờ. Lưu lựa chọn thay mảng cũ. Tạo job chỉnh `pending` ở lần đầu lưu lựa chọn có ảnh, hoặc cập nhật danh sách ảnh của job hiện có trong cùng lượt ghi. Xóa toàn bộ lựa chọn giữ tiến độ job, xóa danh sách ảnh của job và chặn thanh toán hoặc hoàn tất chỉnh ảnh. Khi không có preview, `photos` và `selectedPhotoIds` rỗng.
- Có lựa chọn hợp lệ đã lưu mới được tạo phiên [trả 70%](06-payments.md). Khi trả thành công, khóa lựa chọn. Staff chỉ hoàn tất chỉnh sau khi đã trả đủ. Kết quả thanh toán được đọc từ API sau khi quay lại, booking vẫn `booked`.
- Admin lưu link qua API M02 khi booking có `photosReady=true` và hai khoản đã trả. Gallery cho `canReceive=true` khi booking `booked`, hai khoản đã trả, ảnh vẫn sẵn sàng theo job hiện tại và có link. POST nhận ảnh kiểm cùng điều kiện rồi gọi `receiveFinalFiles(state, bookingId, customerId)`, trả gallery đã cập nhật. Gửi lặp sau hoàn thành trả lại gallery hiện tại. Sau khi nhận, chủ booking đọc lại được link từ GET gallery. API chỉ trả link cho chủ booking đã nhận. Quyền tải file tại đích link do cơ chế cung cấp file quản lý.
- Mã `blockingReasons` gồm `BOOKING_NOT_BOOKED`, `DEPOSIT_UNPAID`, `SHOOT_NOT_COMPLETED`, `NO_PREVIEWS`, `SELECTION_REQUIRED`, `BALANCE_UNPAID`, `BALANCE_PAID`, `PHOTOS_NOT_READY`, `FINAL_LINK_MISSING` và `ALREADY_RECEIVED`. Chỉ trả mã áp dụng cho hành động tương ứng, kèm nội dung tiếng Việt để khách biết bước còn thiếu.

| HTTP | Áp dụng |
| --- | --- |
| `400` | PUT sai body hoặc thiếu `photoIds`, mảng có ID trùng, sai kiểu, vượt quota hoặc có ID ngoài gallery. Lỗi cạnh trường `photoIds`; trường thừa trả lỗi theo tên. |
| `401`, `403` | Thiếu/sai token, role khác Khách. |
| `404` | Booking không tồn tại hoặc thuộc khách khác. |
| `409` | `SELECTION_NOT_ALLOWED` khi PUT bị khóa theo vòng đời, `DELIVERY_NOT_READY` khi POST chưa đủ điều kiện nhận. |
| `500` | Mode lỗi chung. |

## Ví dụ cho checker

Chạy trên seed mới. `GS-1031` đã cọc, đã chụp, có hai ảnh và đã chọn một; `GS-1032` đủ điều kiện nhận ảnh; `GS-1033` có 31 ảnh, quota 30.

### Đọc thư viện

```http
GET /api/bookings/GS-1031/gallery
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1031","bookingStatus":"booked","selectionLimit":30,"photos":[{"id":"…","url":"…","alt":"…"},…],"selectedPhotoIds":["preview-GS-1031-1"],"payment":{…},"photosReady":false,"canSelect":true,"canPayBalance":true,"canReceive":false,"blockingReasons":{…},"finalFileUrl":null}
```

### Chưa đủ điều kiện nhận ảnh

```http
POST /api/bookings/GS-1031/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"DELIVERY_NOT_READY","message":"…","fieldErrors":{}}}
```

### Chọn trùng ảnh bị từ chối

```http
PUT /api/bookings/GS-1031/gallery/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["preview-GS-1031-1", "preview-GS-1031-1"]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"…","fieldErrors":{"photoIds":"…"}}}
```

### Lưu lựa chọn

```http
PUT /api/bookings/GS-1031/gallery/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds": ["preview-GS-1031-2"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1031","selectedPhotoIds":["preview-GS-1031-2"],"canPayBalance":true,…}
```

### Đọc lại lựa chọn

```http
GET /api/bookings/GS-1031/gallery
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1031","bookingStatus":"booked","selectionLimit":30,"photos":[{"id":"…","url":"…","alt":"…"},…],"selectedPhotoIds":["preview-GS-1031-2"],"payment":{…},"photosReady":false,"canSelect":true,"canPayBalance":true,"canReceive":false,"blockingReasons":{…},"finalFileUrl":null}
```

### Staff bắt đầu chỉnh ảnh

```http
PATCH /api/jobs/job-GS-1031-edit
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "in_progress"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"job-GS-1031-edit","status":"in_progress",…}
```

### Chưa trả đủ thì chưa hoàn thành được

```http
PATCH /api/jobs/job-GS-1031-edit
Authorization: Bearer {{token:tuan}}
Content-Type: application/json

{"status": "completed"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"JOB_NOT_EDITABLE","message":"…","fieldErrors":{}}}
```

### Chưa trả đủ thì chưa lưu được link

```http
PATCH /api/bookings/GS-1031/final-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{"finalFileUrl": "/demo/gs-1027-final.webp"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"DELIVERY_NOT_READY","message":"…","fieldErrors":{}}}
```

### Nhận ảnh từ GS-1032 và đọc lại sau khi hoàn thành

```http
GET /api/bookings/GS-1032/gallery
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1032","bookingStatus":"booked","canReceive":true,"finalFileUrl":null,…}
```

```http
POST /api/bookings/GS-1032/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1032","bookingStatus":"completed","finalFileUrl":"/demo/gs-1027-final.webp","canReceive":false,…}
```

```http
POST /api/bookings/GS-1032/receive
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1032","bookingStatus":"completed","finalFileUrl":"/demo/gs-1027-final.webp","canReceive":false,…}
```

```http
GET /api/bookings/GS-1032/gallery
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1032","bookingStatus":"completed","finalFileUrl":"/demo/gs-1027-final.webp",…}
```

### Biên quota 30/31 và xóa lựa chọn trên GS-1033

Cả 31 ID dưới đây đều thuộc gallery. Lần đầu phải bị từ chối vì vượt quota. Lần hai lưu đúng 30 ảnh. Lần cuối bỏ chọn hết.

```http
PUT /api/bookings/GS-1033/gallery/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds":["preview-GS-1033-1","preview-GS-1033-2","preview-GS-1033-3","preview-GS-1033-4","preview-GS-1033-5","preview-GS-1033-6","preview-GS-1033-7","preview-GS-1033-8","preview-GS-1033-9","preview-GS-1033-10","preview-GS-1033-11","preview-GS-1033-12","preview-GS-1033-13","preview-GS-1033-14","preview-GS-1033-15","preview-GS-1033-16","preview-GS-1033-17","preview-GS-1033-18","preview-GS-1033-19","preview-GS-1033-20","preview-GS-1033-21","preview-GS-1033-22","preview-GS-1033-23","preview-GS-1033-24","preview-GS-1033-25","preview-GS-1033-26","preview-GS-1033-27","preview-GS-1033-28","preview-GS-1033-29","preview-GS-1033-30","preview-GS-1033-31"]}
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

{"photoIds":["preview-GS-1033-1","preview-GS-1033-2","preview-GS-1033-3","preview-GS-1033-4","preview-GS-1033-5","preview-GS-1033-6","preview-GS-1033-7","preview-GS-1033-8","preview-GS-1033-9","preview-GS-1033-10","preview-GS-1033-11","preview-GS-1033-12","preview-GS-1033-13","preview-GS-1033-14","preview-GS-1033-15","preview-GS-1033-16","preview-GS-1033-17","preview-GS-1033-18","preview-GS-1033-19","preview-GS-1033-20","preview-GS-1033-21","preview-GS-1033-22","preview-GS-1033-23","preview-GS-1033-24","preview-GS-1033-25","preview-GS-1033-26","preview-GS-1033-27","preview-GS-1033-28","preview-GS-1033-29","preview-GS-1033-30"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1033","selectionLimit":30,"selectedPhotoIds":["preview-GS-1033-1","preview-GS-1033-2","preview-GS-1033-3","preview-GS-1033-4","preview-GS-1033-5","preview-GS-1033-6","preview-GS-1033-7","preview-GS-1033-8","preview-GS-1033-9","preview-GS-1033-10","preview-GS-1033-11","preview-GS-1033-12","preview-GS-1033-13","preview-GS-1033-14","preview-GS-1033-15","preview-GS-1033-16","preview-GS-1033-17","preview-GS-1033-18","preview-GS-1033-19","preview-GS-1033-20","preview-GS-1033-21","preview-GS-1033-22","preview-GS-1033-23","preview-GS-1033-24","preview-GS-1033-25","preview-GS-1033-26","preview-GS-1033-27","preview-GS-1033-28","preview-GS-1033-29","preview-GS-1033-30"],"canPayBalance":true,…}
```


```http
PUT /api/bookings/GS-1033/gallery/selection
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"photoIds":[]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"bookingId":"GS-1033","selectedPhotoIds":[],"canPayBalance":false,…}
```

### File ảnh xem trước chỉ mở cho người được phép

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

## Changes

| Ngày | Thay đổi |
| --- | --- |
| 01/12/2026 | Soạn contract gallery, quota, lưu lựa chọn, thanh toán phần còn lại và nhận ảnh qua transition chung. |
| 01/12/2026 | Chuyển receive về booking. Thêm lý do khóa thao tác, fixture nhận ảnh và ví dụ biên quota. |
| 01/12/2026 | Chốt quota từ catalogue theo booking.package.id, xử lý trạng thái job chỉnh bị đặt lại và mã lỗi cho lựa chọn/nhận ảnh. |

- 02/12/2026 · Lượt sửa sau audit PA3. Dùng error.fieldErrors bắt buộc trong ví dụ lỗi và áp dụng index API chung.

- 18/12/2026 · Tân — PA4/#35. `photos[].url` là `/api/previews/{previewId}/file` (xem [08-jobs](08-jobs.md)), cần Bearer. Khách khác (vd. customer2 với GS-1024) nhận `404` ở gallery, selection, receive và file. PUT selection chỉ nhận ID thuộc preview của chính booking, tối đa `selectionLimit` (30), ngoài đó `400` field error `photoIds`.
- 20/12/2026 · Tân — #35. Preview của booking seed (GS-1031 đến GS-1033) không có file tải lên, `/api/previews/{id}/file` trả ảnh PNG minh họa dựng sẵn trên server.

- 23/12/2026 · Tân — PA#4/R5, R6. Phần đầu ví dụ dùng `GS-1031` thay `GS-1024` (chưa cọc trên seed mới).

- 23/12/2026 · Tân — PA#4/S4. Thêm ví dụ cho `GET /api/previews/{previewId}/file`: thành công trả ảnh `image/*` với `nosniff`, thiếu token `401`, người khác `404`.
