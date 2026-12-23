# API thanh toán thử · M03 G7, G9

Contract M03. Cả ba endpoint yêu cầu `Authorization: Bearer <token>` của Khách sở hữu booking. Dùng đường dẫn tương đối `/api` và [envelope lỗi chung](README.md#định-dạng-lỗi). Body JSON từ chối trường ngoài đặc tả. Không có query API. `bookingId` là mã booking theo API M02. `paymentId` là ID phiên do API cấp, chuỗi không rỗng, tối đa 128 ký tự, phân biệt hoa thường. `amount` là số nguyên VND, `currency` là `VND`, lấy từ booking.

| Method và path | Body | Thành công |
| --- | --- | --- |
| `POST /api/bookings/{bookingId}/payments` | `kind` bắt buộc, string `deposit` hoặc `balance`. | `201` phiên mới; `200` trả phiên đang chờ của cùng booking và khoản tiền. |
| `GET /api/payments/{paymentId}` | Không có. | `200` phiên hiện tại, dùng được sau tải lại. |
| `POST /api/payments/{paymentId}/gateway-result` | Object phẳng các tham số `vnp_*` VNPay trả về. | `200` phiên đã xử lý. Sai hoặc thiếu chữ ký: `400 INVALID_GATEWAY_RESULT`. |

Phiên trả đúng shape sau.

| Trường | Kiểu và ý nghĩa |
| --- | --- |
| `id`, `bookingId` | String. |
| `kind` | `deposit` hoặc `balance`. |
| `amount`, `currency` | Integer và string, lấy từ booking. |
| `status` | `pending`, `succeeded` hoặc `failed`. |
| `targetUrl`, `returnUrl` | String. Hai URL cùng origin trong PA3, do API cấp theo router chung. Với BrowserRouter, `targetUrl=/payments/test/{paymentId}` và `returnUrl=/payments/result/{paymentId}` cho cả cọc và 70%. |
| `failureCode` | `null` hoặc `gateway_declined`. Clash được báo trong lỗi `409`, phiên còn `pending`. |

## Chuyển trạng thái

- UI mở `targetUrl` có nhãn **Thanh toán thử**. Route đọc phiên theo ID và cho thử thành công hoặc thất bại khi còn `pending`. Sau khi cổng thử trả kết quả hoặc khi mở lại một phiên đã kết thúc, khách có thể mở `returnUrl`. Trang kết quả lấy `paymentId` từ route, gọi GET phiên để đọc `status`, rồi đọc booking nếu `kind=deposit` hoặc gallery nếu `kind=balance` qua `bookingId` của API. Trang hỗ trợ tải lại trực tiếp và hiển thị `pending` nếu phiên còn chờ. Query không quyết định khoản tiền đã trả.
- Cọc chỉ bắt đầu khi booking `pending_deposit`, khoản cọc `pending`. Bắt đầu hoặc rời cổng thử khi phiên còn chờ giữ nguyên booking, slot, job và nhắc lịch. Hệ thống gọi `confirmDeposit(state, bookingId, planBookingWork)` khi có kết quả thử thành công. Helper recheck tài nguyên trước khi cập nhật booking, cọc, công việc và nhắc lịch. Chỉ sau khi helper thành công mới lưu phiên `succeeded`.
- Cổng thử báo thất bại thì lưu `failed/gateway_declined` và giữ nguyên booking. Khi recheck của cọc có clash, trả HTTP `409 RESOURCE_CONFLICT`, giữ phiên `pending`, booking Chờ cọc và dữ liệu công việc/nhắc lịch như trước. UI hiển thị lý do clash và cho thử lại cùng phiên sau khi studio xử lý. Lỗi hệ thống trong lúc cập nhật cũng giữ phiên `pending`. Xác nhận và cập nhật dùng cùng lượt ghi đồng bộ trong mock.
- Thanh toán còn lại yêu cầu booking `booked`, đã cọc, job chụp đã xong, đã lưu ít nhất một ảnh chọn hợp lệ và `balanceStatus=pending`. Kiểm lại khi xử lý kết quả. Thành công lưu `payment.balanceStatus=paid` trong booking chung và khóa sửa lựa chọn ảnh. Trạng thái booking vẫn `booked`. Giao ảnh giữ điều kiện ở [gallery](09-gallery.md). Khi cần trả lại trạng thái tiền sau lỗi hoặc tải lại, đọc GET booking hoặc gallery.
- Cùng phiên đã kết thúc, gửi lại cùng `outcome` trả `200` với kết quả đã lưu. Gửi outcome khác trả `409 PAYMENT_ALREADY_FINALIZED`. Tạo lại sau thất bại cấp phiên mới nếu booking còn đủ điều kiện. Mỗi booking và khoản chỉ có một phiên chờ, và chỉ ghi một lần khi thành công. Booking hủy chặn bắt đầu hoặc xử lý phiên đang chờ với `409`. Hoàn tiền nằm ngoài hợp đồng M03 hiện tại.

| HTTP | Áp dụng |
| --- | --- |
| `400` | POST body sai hoặc thiếu. Lỗi trường `kind`, `outcome`, trường thừa, hoặc body khi JSON sai. |
| `401`, `403` | Thiếu/sai token hoặc role khác Khách, ở cả ba endpoint. |
| `404` | Booking/phiên không tồn tại hoặc thuộc khách khác, ở cả ba endpoint. |
| `409` | `PAYMENT_NOT_ELIGIBLE` khi POST sai vòng đời, `PAYMENT_ALREADY_FINALIZED` khi đổi kết quả một phiên đã kết thúc, hoặc `RESOURCE_CONFLICT` khi recheck cọc bị clash. Giữ chi tiết `conflicts` từ M02 trong lỗi clash. |
| `500`, `503` | `500` theo mode lỗi chung. `503 BOOKING_WORK_UNAVAILABLE` khi xác nhận cọc thiếu callback công việc/nhắc lịch. Phiên vẫn `pending`. |

## Ví dụ cho checker

Chạy trên seed mới. Kết quả thanh toán thành công cần chữ ký của VNPay nên các ví dụ chỉ cho thấy các lần bị từ chối; cách trả thử bằng thẻ test ở `BACKEND.md`. Cần các biến `VNP_*`.

### Tạo phiên cọc

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","bookingId":"GS-1024","kind":"deposit","amount":540000,"currency":"VND","status":"pending","targetUrl":"…","gatewayUrl":"…","returnUrl":"/payments/result/pay-GS-1024-deposit-1","failureCode":null}
```

### Đọc phiên

```http
GET /api/payments/pay-GS-1024-deposit-1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","bookingId":"GS-1024","kind":"deposit","amount":540000,"currency":"VND","status":"pending","targetUrl":"…","gatewayUrl":"…","returnUrl":"/payments/result/pay-GS-1024-deposit-1","failureCode":null}
```

### Kết quả thiếu chữ ký bị từ chối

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

### Chữ ký sai bị từ chối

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

### Khách khác không thấy phiên

```http
POST /api/payments/pay-GS-1024-deposit-1/gateway-result
Authorization: Bearer {{token:customer2}}
Content-Type: application/json

{"vnp_TxnRef": "pay-GS-1024-deposit-1", "vnp_Amount": "54000000", "vnp_ResponseCode": "00"}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fieldErrors":{}}}
```

### Booking vẫn chờ cọc

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1024","status":"pending_deposit",…}
```

### Gọi lại trả phiên đang chờ

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "deposit"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","bookingId":"GS-1024","kind":"deposit","amount":540000,"currency":"VND","status":"pending","targetUrl":"…","gatewayUrl":"…","returnUrl":"/payments/result/pay-GS-1024-deposit-1","failureCode":null}
```

### Số tiền do client gửi bị từ chối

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

### Tạo phiên trả 70% trên GS-1031

```http
POST /api/bookings/GS-1031/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind": "balance"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1031-balance-1","bookingId":"GS-1031","kind":"balance","amount":1260000,"currency":"VND","status":"pending","targetUrl":"…","gatewayUrl":"…","returnUrl":"/payments/result/pay-GS-1031-balance-1","failureCode":null}
```

## Changes

| Ngày | Thay đổi |
| --- | --- |
| 01/12/2026 | Soạn contract phiên thanh toán thử, recheck cọc, kết quả thất bại và điều kiện trả 70%. |
| 01/12/2026 | Đổi targetUrl theo yêu cầu M03. Bổ sung replay, mã lỗi clash và fixture trả 70% chạy trong 06. |
| 01/12/2026 | Chốt trang kết quả riêng theo ID phiên và mã 503 khi thiếu callback công việc/nhắc lịch. |

- 02/12/2026 · Lượt sửa sau audit PA3. Dùng error.fieldErrors bắt buộc trong ví dụ lỗi và áp dụng index API chung.

- 18/12/2026 · Tân — PA4/#35. Chuyển từ cổng thử giả lập sang cổng sandbox thật **VNPay** (HMAC-SHA512). Máy chấm không có internet, nên kết quả được xác nhận bằng chữ ký trong URL trình duyệt trả về, không dùng IPN/webhook.
  - `POST /api/bookings/{bookingId}/payments`: phiên có thêm `gatewayUrl` (URL sandbox đã ký: `vnp_Amount` = `amount` × 100, `vnp_TxnRef` = `id` phiên, `vnp_ReturnUrl` = `VNP_RETURN_URL/{paymentId}`, `vnp_SecureHash`). `targetUrl` bằng `gatewayUrl`. `amount` lấy từ booking ở server (R3), body không nhận số tiền.
  - Endpoint nhận kết quả mới thay `POST /api/payments/{paymentId}/test-result` (gỡ, trả `404`): `POST /api/payments/{paymentId}/gateway-result`, Bearer Khách sở hữu phiên, body là object phẳng các tham số `vnp_*` mà VNPay gắn vào `VNP_RETURN_URL` (trang `/payments/result/{paymentId}` chuyển nguyên văn lên API).
  - R8. Server tự tính lại `vnp_SecureHash`, so `vnp_TxnRef` với phiên, `vnp_Amount` với `amount` × 100. Thiếu/sai chữ ký, sai phiên hoặc sai số tiền trả `400 INVALID_GATEWAY_RESULT`, không đổi phiên, booking, job, nhắc lịch. Chữ ký đúng và `vnp_ResponseCode=00` mới là `succeeded`. Mã khác (gồm khách hủy `24`) lưu `failed/gateway_declined`, không đổi gì khác. Gửi lại cùng kết quả đã lưu trả `200` phiên hiện tại, không ghi lại lần hai. Gửi kết quả khác sau khi đã kết thúc trả `409 PAYMENT_ALREADY_FINALIZED`. Không bao giờ trả `500` vì gửi lặp.
  - R4. Cọc thành công mới recheck người và phòng bằng `checkClash`. Còn trống: booking sang `booked` (Đã lịch), gán nhân viên, tạo job, tạo lời nhắc ở [07-reminders](07-reminders.md). Bị chiếm: `409 RESOURCE_CONFLICT` kèm `conflicts`, phiên `pending`, booking giữ Chờ cọc 30%.
  - Biến môi trường (`server/.env.example`): `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL`, `VNP_RETURN_URL`. Giá trị thật chỉ ở `marking.env`, không commit.
  - 20/12/2026 · Thiếu `VNP_TMN_CODE`, `VNP_HASH_SECRET` hoặc `VNP_RETURN_URL` thì tạo phiên trả `503 PAYMENT_GATEWAY_UNAVAILABLE`, không tạo phiên. Lý do: không gửi khách sang cổng khi chưa ký được.

- 21/12/2026 · Tân — #35. Host cổng sandbox đổi sang `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` theo email cấp tài khoản của VNPay (21/12). Client chỉ mở trang thanh toán trên host sandbox của VNPay.

- 23/12/2026 · Tân — PA#4/R8. Thay ví dụ `test-result` đã gỡ bằng `gateway-result`; thêm `gatewayUrl`. Chỉ minh họa được các lần từ chối vì kết quả thành công cần chữ ký cổng.

- 23/12/2026 · Tân — PA#4/R8. `vnp_TxnRef` không còn bằng `id` phiên mà là `id` phiên + `-` + 12 ký tự hex ngẫu nhiên. Lý do: VNPay từ chối (`code=01`) một mã đã trả, nên trên database vừa seed lại, `pay-GS-1024-deposit-1` không mở được trang thanh toán.
  - `id` phiên, đường dẫn và shape trả về không đổi. Trường `vnp_TxnRef` chỉ nằm trong `gatewayUrl`.
  - Gọi lại khi phiên còn chờ: link còn hạn thì giữ nguyên `vnp_TxnRef`, để một phiên không trả được hai lần. Link đã hết hạn thì cấp `vnp_TxnRef` mới.
  - `gateway-result` nhận `vnp_TxnRef` có đuôi đúng dạng trên của chính phiên đó, hoặc bằng `id` phiên (link phát trước thay đổi này). Mã của phiên khác vẫn trả `400 INVALID_GATEWAY_RESULT`. Chữ ký, số tiền và merchant kiểm như cũ.
  - Test đổi theo contract: ba assertion `vnp_TxnRef` bằng `id` phiên trong `r8-payments.test.js` (R3, R8) và `vnpay.test.js`.
