# API thanh toán thử · M03 G7, G9

Contract M03. Cả ba endpoint yêu cầu `Authorization: Bearer <token>` của Khách sở hữu booking. Dùng đường dẫn tương đối `/api` và [envelope lỗi chung](README.md#định-dạng-lỗi). Body JSON từ chối trường ngoài đặc tả. Không có query API. `bookingId` là mã booking theo API M02. `paymentId` là ID phiên do API cấp, chuỗi không rỗng, tối đa 128 ký tự, phân biệt hoa thường. `amount` là số nguyên VND, `currency` là `VND`, lấy từ booking.

| Method và path | Body | Thành công |
| --- | --- | --- |
| `POST /api/bookings/{bookingId}/payments` | `kind` bắt buộc, string `deposit` hoặc `balance`. | `201` phiên mới; `200` trả phiên đang chờ của cùng booking và khoản tiền. |
| `GET /api/payments/{paymentId}` | Không có. | `200` phiên hiện tại, dùng được sau tải lại. |
| `POST /api/payments/{paymentId}/test-result` | `outcome` bắt buộc, string `success` hoặc `failure`. | `200` phiên đã xử lý, gồm cả kết quả thất bại từ cổng thử. |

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

Chạy sau G6 ở M02, khi Linh đã có GS-1024 Chờ cọc. Mock cấp ID minh họa theo booking, loại khoản và số lần tạo phiên của khoản đó. Consumer đọc ID và URL từ response. Ca cọc thất bại rồi thành công trên GS-1024 tạo dữ liệu cho G7–G9. Fixture GS-1030 và GS-1031 thuộc Linh, có sẵn trong mock tích hợp, theo [bảng seed](../handoffs/tan.md#thứ-tự-ví-dụ-và-fixture).

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind":"deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","bookingId":"GS-1024","kind":"deposit","amount":540000,"currency":"VND","status":"pending","targetUrl":"/payments/test/pay-GS-1024-deposit-1","returnUrl":"/payments/result/pay-GS-1024-deposit-1","failureCode":null}
```

```http
GET /api/payments/pay-GS-1024-deposit-1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","bookingId":"GS-1024","kind":"deposit","amount":540000,"currency":"VND","status":"pending","targetUrl":"/payments/test/pay-GS-1024-deposit-1","returnUrl":"/payments/result/pay-GS-1024-deposit-1","failureCode":null}
```

```http
POST /api/payments/pay-GS-1024-deposit-1/test-result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome":"failure"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"pay-GS-1024-deposit-1","bookingId":"GS-1024","kind":"deposit","amount":540000,"currency":"VND","status":"failed","targetUrl":"/payments/test/pay-GS-1024-deposit-1","returnUrl":"/payments/result/pay-GS-1024-deposit-1","failureCode":"gateway_declined"}
```

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1024","status":"pending_deposit","payment":{"depositStatus":"pending",…},…}
```

```http
POST /api/bookings/GS-1024/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind":"deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1024-deposit-2","bookingId":"GS-1024","kind":"deposit","amount":540000,"currency":"VND","status":"pending","targetUrl":"/payments/test/pay-GS-1024-deposit-2","returnUrl":"/payments/result/pay-GS-1024-deposit-2","failureCode":null}
```

```http
POST /api/payments/pay-GS-1024-deposit-2/test-result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome":"success"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"pay-GS-1024-deposit-2","bookingId":"GS-1024","kind":"deposit","amount":540000,"currency":"VND","status":"succeeded","targetUrl":"/payments/test/pay-GS-1024-deposit-2","returnUrl":"/payments/result/pay-GS-1024-deposit-2","failureCode":null}
```

### Gửi lại kết quả cọc

```http
POST /api/payments/pay-GS-1024-deposit-2/test-result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome":"success"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"pay-GS-1024-deposit-2","bookingId":"GS-1024","kind":"deposit","amount":540000,"currency":"VND","status":"succeeded","targetUrl":"/payments/test/pay-GS-1024-deposit-2","returnUrl":"/payments/result/pay-GS-1024-deposit-2","failureCode":null}
```


```http
POST /api/payments/pay-GS-1024-deposit-2/test-result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome":"failure"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"PAYMENT_ALREADY_FINALIZED","message":"…","fieldErrors":{}}}
```


### Recheck gặp xung đột trên GS-1030

Khởi tạo phiên khi GS-1030 Chờ cọc. Ca recheck trùng lịch giữ phiên và booking ở trạng thái chờ. Fixture không dùng slot của GS-1024.

```http
POST /api/bookings/GS-1030/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind":"deposit"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1030-deposit-1","bookingId":"GS-1030","kind":"deposit","amount":540000,"currency":"VND","status":"pending","targetUrl":"/payments/test/pay-GS-1030-deposit-1","returnUrl":"/payments/result/pay-GS-1030-deposit-1","failureCode":null}
```


```http
POST /api/payments/pay-GS-1030-deposit-1/test-result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome":"success"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"RESOURCE_CONFLICT","message":"…","conflicts":[{"resourceId":"staff-mai","resourceType":"…","startsAt":"…","endsAt":"…","reason":"…"}],"fieldErrors":{}}}
```


```http
GET /api/payments/pay-GS-1030-deposit-1
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"pay-GS-1030-deposit-1","bookingId":"GS-1030","kind":"deposit","amount":540000,"currency":"VND","status":"pending","targetUrl":"/payments/test/pay-GS-1030-deposit-1","returnUrl":"/payments/result/pay-GS-1030-deposit-1","failureCode":null}
```


```http
GET /api/bookings/GS-1030
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1030","status":"pending_deposit","payment":{"depositStatus":"pending",…},…}
```


### Trả 70% trên GS-1031 đã chụp và lưu lựa chọn

GS-1031 đã cọc, có job chụp hoàn thành và có ít nhất một preview đã chọn ngay từ seed. Ca này cập nhật khoản còn lại trên chính booking GS-1031.

```http
POST /api/bookings/GS-1031/payments
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"kind":"balance"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"pay-GS-1031-balance-1","bookingId":"GS-1031","kind":"balance","amount":1260000,"currency":"VND","status":"pending","targetUrl":"/payments/test/pay-GS-1031-balance-1","returnUrl":"/payments/result/pay-GS-1031-balance-1","failureCode":null}
```


```http
POST /api/payments/pay-GS-1031-balance-1/test-result
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"outcome":"success"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"pay-GS-1031-balance-1","bookingId":"GS-1031","kind":"balance","amount":1260000,"currency":"VND","status":"succeeded","targetUrl":"/payments/test/pay-GS-1031-balance-1","returnUrl":"/payments/result/pay-GS-1031-balance-1","failureCode":null}
```


```http
GET /api/bookings/GS-1031
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":"GS-1031","status":"booked","payment":{"depositStatus":"paid","balanceStatus":"paid",…},…}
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
