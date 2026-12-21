# API booking — PA3 M02

**Trạng thái: bản nháp để review.** Phạm vi gồm tạo booking từ đề xuất đã đồng ý (G6), xem danh sách/chi tiết, đổi lịch, hủy và lưu link ảnh cuối (G10). G7 của Tân dùng cùng dữ liệu để hiển thị lịch chụp. Payment, công việc và gallery có contract riêng và dùng state booking chung. Các method, trường và giá trị enum dưới đây là đề xuất chờ đối chiếu rubric và API chung. [M02 · Issue #26](https://github.com/TLXT/gradstudio/issues/26) · [M03 · Issue #27](https://github.com/TLXT/gradstudio/issues/27)

## Endpoint và quyền

Dùng đường dẫn tương đối `/api` và `Authorization: Bearer <token>`. Admin xử lý booking qua các endpoint ghi bên dưới. Khách chỉ đọc booking của chính mình. Nhân viên dùng API công việc được giao của G8.

| Method và path dự kiến | Quyền | Request | Kết quả thành công |
| --- | --- | --- | --- |
| `GET /api/bookings` | Admin, Khách | Query `status` tùy chọn theo enum booking. | `200` và danh sách trong phạm vi quyền. Mỗi mục có mã booking, khách/gói, lịch, nhãn tài nguyên, trạng thái booking và thanh toán. |
| `GET /api/bookings/{bookingId}` | Admin, Khách sở hữu | Mã booking. | `200` và chi tiết booking. Admin có thêm `finalFileUrl`; Khách lấy link theo điều kiện gallery. |
| `POST /api/bookings` | Admin | `{ "conversationId": "...", "proposalId": "..." }`. | `201` và booking mới ở trạng thái **Chờ cọc 30%**. |
| `PATCH /api/bookings/{bookingId}/schedule` | Admin | `{ "schedule": { ... } }` theo [contract kiểm tra tài nguyên](04-schedule.md). | `200` và booking sau khi đổi lịch thành công. |
| `POST /api/bookings/{bookingId}/cancel` | Admin | Mã booking, body rỗng. | `200` và booking sau khi hủy. |
| `PATCH /api/bookings/{bookingId}/final-link` | Admin | `{ "finalFileUrl": "..." }`. | `200` và booking có link vừa lưu. |

## Dữ liệu dùng chung

| Trường | Kiểu và quy tắc dự kiến |
| --- | --- |
| `id`, `conversationId`, `proposalId` | Chuỗi ID do API cấp. Bản nháp dùng `GS-1024` làm `id` trong story, đồng thời là `bookingId` trả về trong hội thoại và truyền cho các API liên quan. |
| `customer`, `package` | Object gồm `id` và `name`. Khi tạo, API lấy khách và gói từ hội thoại, đối chiếu gói với catalogue. Giá được ghi vào booking từ dữ liệu gói. |
| `status` | Enum vòng đời booking. Giao diện dùng nhãn theo rubric sau khi xác nhận. |
| `schedule`, `resourceLabels` | `schedule` giữ nguyên shape của chat/check. `resourceLabels` gồm `makeupStaff` (string hoặc `null`), `photographer` và `room` để hai màn hiển thị tên từ API. |
| `payment` | Object đọc từ trạng thái payment chung gồm `currency`, `totalAmount`, `depositAmount`, `balanceAmount`, `depositStatus`, `balanceStatus`. Số tiền là số nguyên VND. `balanceAmount` là khoản 70% của booking và `balanceStatus` cho biết khoản đó đã thanh toán hay chưa. Đề xuất enum `pending`/`paid` cho trạng thái từng khoản. |
| `finalFileUrl` | Chuỗi hoặc `null` khi chưa lưu. Chi tiết Admin trả trường này. Gallery dùng cùng giá trị và điều kiện nhận ảnh đối với Khách. |
| `createdAt`, `updatedAt` | Chuỗi ISO 8601. Danh sách không có dữ liệu trả `[]`. |

### Trạng thái và chuyển bước

| Enum dự kiến | Nhãn | Thao tác dẫn tới trạng thái |
| --- | --- | --- |
| `pending_deposit` | Chờ cọc 30% | Admin tạo từ proposal đang hiệu lực và đã được khách đồng ý. |
| `booked` | Đã đặt lịch | Cọc thành công và kiểm tra lại tài nguyên thành công. Dùng cùng lượt cập nhật để giữ slot và phân công. |
| `completed` | Hoàn thành | Khách thực hiện **Nhận ảnh** khi đã đủ điều kiện của G9. |
| `cancelled` | Đã hủy (nhãn đề xuất) | Admin hủy booking theo quyền và trạng thái được phép. Chốt enum/nhãn chính thức với rubric. |

## Tạo booking sau khi Linh đồng ý

1. Admin đọc chi tiết hội thoại theo [contract chat](03-chat.md). Trước khi gửi request, UI xác minh đã có gói, chưa có booking và proposal hiện hành ở `accepted`.
2. API kiểm tra lại quyền, hội thoại, đề xuất và gói ngay khi tạo. Proposal phải thuộc hội thoại, là đề xuất hiện hành đã được Linh đồng ý và chưa được dùng để tạo booking. Mỗi hội thoại có tối đa một booking trong bản nháp. Kiểm tra và ghi cùng lượt, kể cả khi có hai request đến sát nhau.
3. API lấy lịch, người và phòng từ proposal đã lưu, tạo booking từ gói trên hội thoại, cập nhật `conversation.bookingId` và trả `201`. Booking mới hiện cho khách ở **Chờ cọc 30%**. Slot và công việc phân công được tạo khi cọc thành công và recheck thành công.
4. Proposal đang chờ, đã từ chối hoặc đã bị thay làm request trả `409`. Gửi tạo lặp cũng trả `409` và giữ nguyên booking đã tạo. Frontend đọc lại chi tiết để hiện lối vào booking nếu request trước đã thành công.

Mỗi booking trong danh sách cũng có `updatedAt`, chuỗi ISO 8601. Lịch của Khách dùng trường này để ưu tiên cuộc hẹn được cập nhật gần nhất.

## Ví dụ HTTP cho checker

Chạy sau `03-chat.md` và `04-schedule.md`. Chuỗi chat để lại `conv-linh-01` đã đồng ý `proposal-02`. Seed dành riêng `conv-check-pending` có gói hợp lệ và proposal `proposal-check-pending` chưa quyết định. Hai booking seed `GS-1026` và `GS-1027` dùng cho G10 để giữ nguyên GS-1024 cho G7–G9.

### Chặn tạo booking khi chưa có agreement

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-check-pending",
  "proposalId": "proposal-check-pending"
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Cần Khách đồng ý với đề xuất hiện tại.","fieldErrors":{}}}
```

### Tạo GS-1024 sau agreement

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "proposalId": "proposal-02"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "GS-1024",
  "conversationId": "conv-linh-01",
  "proposalId": "proposal-02",
  "customer": {
    "id": "customer-linh",
    "name": "Nguyễn Thùy Linh"
  },
  "package": {
    "id": "graduation-premium",
    "name": "Tốt nghiệp Premium"
  },
  "status": "pending_deposit",
  "schedule": {
    "makeup": {
      "staffId": "staff-mai",
      "startsAt": "2026-10-24T13:00:00+07:00",
      "endsAt": "2026-10-24T14:00:00+07:00"
    },
    "shoot": {
      "staffId": "staff-tuan",
      "roomId": "room-b",
      "startsAt": "2026-10-24T14:00:00+07:00",
      "endsAt": "2026-10-24T16:00:00+07:00"
    }
  },
  "resourceLabels": {
    "makeupStaff": "Mai",
    "photographer": "Tuấn",
    "room": "Phòng B"
  },
  "payment": {
    "currency": "VND",
    "totalAmount": 1800000,
    "depositAmount": 540000,
    "balanceAmount": 1260000,
    "depositStatus": "pending",
    "balanceStatus": "pending"
  },
  "finalFileUrl": null,
  "createdAt": "…",
  "updatedAt": "…"
}
```

### Từ chối tạo lặp cho cùng hội thoại

```http
POST /api/bookings
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "conversationId": "conv-linh-01",
  "proposalId": "proposal-02"
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Hội thoại đã có booking.","fieldErrors":{}}}
```

### Admin đọc các booking Chờ cọc 30%

```http
GET /api/bookings?status=pending_deposit
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

[
  {
    "id": "…",
    "updatedAt": "…",
    "customer": {
      "id": "…",
      "name": "…"
    },
    "package": {
      "id": "…",
      "name": "…"
    },
    "status": "pending_deposit",
    "schedule": {
      "makeup": "…",
      "shoot": {
        "staffId": "…",
        "roomId": "…",
        "startsAt": "…",
        "endsAt": "…"
      }
    },
    "resourceLabels": {
      "makeupStaff": "…",
      "photographer": "…",
      "room": "…"
    },
    "payment": {
      "currency": "…",
      "totalAmount": "…",
      "depositAmount": "…",
      "balanceAmount": "…",
      "depositStatus": "…",
      "balanceStatus": "…"
    }
  },
  …
]
```

### Linh đọc booking của mình

```http
GET /api/bookings/GS-1024
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "GS-1024",
  "conversationId": "conv-linh-01",
  "proposalId": "proposal-02",
  "customer": {
    "id": "customer-linh",
    "name": "Nguyễn Thùy Linh"
  },
  "package": {
    "id": "graduation-premium",
    "name": "Tốt nghiệp Premium"
  },
  "status": "pending_deposit",
  "schedule": {
    "makeup": {
      "staffId": "staff-mai",
      "startsAt": "2026-10-24T13:00:00+07:00",
      "endsAt": "2026-10-24T14:00:00+07:00"
    },
    "shoot": {
      "staffId": "staff-tuan",
      "roomId": "room-b",
      "startsAt": "2026-10-24T14:00:00+07:00",
      "endsAt": "2026-10-24T16:00:00+07:00"
    }
  },
  "resourceLabels": {
    "makeupStaff": "Mai",
    "photographer": "Tuấn",
    "room": "Phòng B"
  },
  "payment": {
    "currency": "VND",
    "totalAmount": 1800000,
    "depositAmount": 540000,
    "balanceAmount": 1260000,
    "depositStatus": "pending",
    "balanceStatus": "pending"
  },
  "createdAt": "…",
  "updatedAt": "…"
}
```

## Cọc, đổi lịch, hủy và giao ảnh

- **Cọc.** Kết quả giao dịch lấy từ API payment của Tân. Khi xác nhận thành công, helper dùng chung recheck lịch trên state hiện tại trước khi cập nhật `booked`, giữ slot và phân công. Recheck bị clash giữ booking chưa được đặt lịch, slot/phân công mới chưa được ghi. Kết quả cụ thể của phiên thanh toán trong ca clash cần chốt với Tân. Request cọc gửi lặp phải giữ một lần cập nhật và một bộ công việc.
- **Đổi lịch.** Bản nháp cho phép ở `pending_deposit` và `booked`. Chốt với nhóm điều kiện agreement khi đổi lúc Chờ cọc. API kiểm tra lịch mới bằng quy tắc G5, chỉ loại slot của chính booking khỏi phép đối chiếu khi booking đã giữ slot. Nếu trùng, trả `409` kèm lý do và giữ nguyên lịch, công việc và nhắc lịch. Nếu thành công, cập nhật lịch và nhãn tài nguyên trong cùng state, thay slot đã giữ và đồng bộ công việc liên quan khi có. Với booking đã đặt, tính lại nhắc lịch từ mốc bắt đầu mới và offset hiện tại theo [contract settings](11-settings.md). Khách và nhân viên đọc lịch cập nhật qua API tương ứng.
- **Hủy.** Draft cho phép hủy booking `pending_deposit` hoặc `booked`. Lưu trạng thái hủy, giải phóng slot nếu có và cập nhật công việc liên quan trong cùng lượt ghi. Tân và Nguyên chốt trạng thái công việc và cách API payment xử lý một booking đã hủy. Giao dịch hoàn tiền cần quy tắc riêng nếu rubric yêu cầu.
- **Lưu link ảnh.** Admin lưu link khi đã hoàn tất thanh toán và ảnh đã sẵn sàng. Chốt với Tân các trường API chứng minh hai điều kiện này. `finalFileUrl` là chuỗi bắt buộc, sau khi trim dài 1–2.048 ký tự, là đường dẫn cùng origin bắt đầu bằng một dấu `/` hoặc URL `https` hợp lệ. Giá trị sai trả `400` theo trường. Dữ liệu chấm dùng đường dẫn cục bộ và cần có tài nguyên tương ứng trong bản build. Sau khi lưu, gallery đọc link từ booking. Chỉ thao tác **Nhận ảnh** của khách đủ điều kiện theo G9 mới cập nhật `completed`. [Final brief · Main flow](../pa3/requirements/GradStudio-final-project-brief.pdf) · [Link ảnh · Issue #15](https://github.com/TLXT/gradstudio/issues/15) · [Nhận ảnh · Issue #22](https://github.com/TLXT/gradstudio/issues/22)

### Chặn đổi lịch sang khung 09:00 bị trùng

Seed `GS-1026` là booking đã cọc, giữ slot ở ngày khác trước khi checker chạy. Ca 09:00 trùng giờ bận của Mai. Ca 15:00 phía dưới cần slot trống trên seed.

```http
PATCH /api/bookings/GS-1026/schedule
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "schedule": {
    "makeup": {
      "staffId": "staff-mai",
      "startsAt": "2026-10-24T08:00:00+07:00",
      "endsAt": "2026-10-24T09:00:00+07:00"
    },
    "shoot": {
      "staffId": "staff-tuan",
      "roomId": "room-b",
      "startsAt": "2026-10-24T09:00:00+07:00",
      "endsAt": "2026-10-24T11:00:00+07:00"
    }
  }
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"RESOURCE_CONFLICT","message":"…","fieldErrors":{},"conflicts":[{"resourceType":"staff","resourceId":"staff-mai","startsAt":"…","endsAt":"…","reason":"…"}]}}
```

### Đổi lịch sang khung trống 15:00

```http
PATCH /api/bookings/GS-1026/schedule
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "schedule": {
    "makeup": {
      "staffId": "staff-mai",
      "startsAt": "2026-10-24T14:00:00+07:00",
      "endsAt": "2026-10-24T15:00:00+07:00"
    },
    "shoot": {
      "staffId": "staff-tuan",
      "roomId": "room-b",
      "startsAt": "2026-10-24T15:00:00+07:00",
      "endsAt": "2026-10-24T17:00:00+07:00"
    }
  }
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "GS-1026",
  "status": "booked",
  "schedule": {
    "makeup": {
      "staffId": "staff-mai",
      "startsAt": "2026-10-24T14:00:00+07:00",
      "endsAt": "2026-10-24T15:00:00+07:00"
    },
    "shoot": {
      "staffId": "staff-tuan",
      "roomId": "room-b",
      "startsAt": "2026-10-24T15:00:00+07:00",
      "endsAt": "2026-10-24T17:00:00+07:00"
    }
  },
  …
}
```

### Hủy booking thử sau khi đổi lịch

```http
POST /api/bookings/GS-1026/cancel
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "GS-1026",
  "status": "cancelled",
  …
}
```

### Admin lưu link ảnh cuối

Seed `GS-1027` đã trả đủ, ảnh đã sẵn sàng và lịch của booking nằm ở ngày khác với 24/10. Ảnh mẫu nằm trong [thư mục public của Vite](../../client/public/demo/gs-1027-final.webp) để dùng cục bộ khi kiểm thử G9/G10. Booking vẫn ở `booked` sau khi lưu link.

```http
PATCH /api/bookings/GS-1027/final-link
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "finalFileUrl": "/demo/gs-1027-final.webp"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "GS-1027",
  "status": "booked",
  "finalFileUrl": "/demo/gs-1027-final.webp",
  …
}
```

## Lỗi và ca kiểm tra theo thứ tự

| HTTP | Trường hợp |
| --- | --- |
| `400` | Sai/thiếu trường, filter ngoài enum, khoảng lịch không hợp lệ hoặc giá trị link sai. Trả lỗi theo trường, ví dụ `proposalId`, `schedule.shoot.endsAt`, `finalFileUrl`. |
| `401` | Thiếu token hoặc token không hợp lệ. |
| `403` | Role không được thực hiện thao tác, ví dụ Khách gửi yêu cầu đổi/hủy bằng endpoint Admin. |
| `404` | Không tìm thấy booking/hội thoại/đề xuất, proposal thuộc hội thoại khác hoặc khách tra booking của người khác. |
| `409` | Chưa có agreement hiệu lực, thiếu gói hợp lệ trong hội thoại, đã có booking, clash khi đổi hoặc trạng thái hiện tại chặn thao tác. Khi clash có lý do tài nguyên theo contract G5. |

Envelope, trường lỗi và mã máy đọc được theo quy ước API chung của Vinh.

| Bước | Thao tác và điều kiện đầu | Kỳ vọng |
| --- | --- | --- |
| 1 | Gửi create với proposal còn chờ, đã từ chối hoặc đã bị thay. | `409`. Danh sách chưa có booking mới. |
| 2 | Hoàn tất ca đồng ý qua [chat](03-chat.md), dùng các ID trả về trong request tạo. Sau đó gửi lại. | `201` cho một GS-1024 ở Chờ cọc. Request lặp trả `409`. Hai role đọc lịch/giá từ cùng state, slot và công việc vẫn chưa được tạo. |
| 3 | Khách thử cọc theo G7/M03. Chạy ca tài nguyên vừa bận trên seed riêng. | Luồng thành công chuyển sang Đã đặt lịch sau recheck và có một bộ công việc. Ca clash chưa giữ slot/chưa phân công. |
| 4 | Với booking đã cọc, thử đổi sang 09:00 có Mai bận, rồi đổi sang khung 15:00 trên seed đã chuẩn bị. | Lần đầu `409`, lịch, công việc và nhắc lịch còn nguyên. Lần sau `200`, khách và nhân viên đọc lịch mới. Nhắc lịch được tính lại theo offset hiện tại. |
| 5 | Dùng booking riêng để hủy. | `200`, trạng thái hủy đúng contract, slot được giải phóng và công việc liên quan được cập nhật. |
| 6 | Với booking của luồng chính, hoàn tất thanh toán và đánh dấu ảnh sẵn sàng. Thử link sai rồi lưu link cục bộ. Tiếp tục luồng nhận ảnh của Tân. | Link sai trả `400`. Link hợp lệ được gallery đọc. Trạng thái giữ nguyên khi Admin lưu. Khách đủ điều kiện và bấm **Nhận ảnh** mới thấy **Hoàn thành**. |
| 7 | Thử list/detail bằng Khách sở hữu, Khách khác và lệnh ghi bằng Khách. | List chỉ có booking của mình. Detail ngoài quyền sở hữu trả `404`. Quyền ghi sai trả `403`. |

Giữ state giữa các bước của story. Ca clash ở bước xác nhận cọc và ca hủy dùng seed hoặc booking riêng. Các ví dụ booking đã chạy qua checker với bộ kiểm thử M02. Lần chạy xuyên suốt G6–G10 còn chờ tích hợp. [Kết quả checker M02](../../checks/pa3/nguyen/m02-mock-check.md)

## Cần Vinh xem lại và chốt

- [ ] **Endpoint và quyền.** Xác nhận đủ sáu method/path trong index, phạm vi list/detail của Khách, quyền ghi riêng cho Admin và quy ước `401/403/404`.
- [ ] **Dữ liệu tạo booking.** Chốt nguồn `packageId` từ G3/catalogue, cách lấy giá, ID kết nối hội thoại/booking và payload lúc đã có agreement. Kiểm tra ca proposal cũ hoặc tạo lặp trả `409`.
- [ ] **Dữ liệu trả về và lỗi.** Chốt response list/detail theo role, envelope dùng chung, lỗi theo trường và cách gắn lý do trùng tài nguyên vào `409`.
- [ ] **Ví dụ checker.** Xác nhận seed và tài khoản ví dụ, thứ tự chat → check → booking và ID có sẵn/điều kiện sau bước. Đối chiếu các cặp `http` với endpoint đã đăng ký trong index.

## Cần Tân xem lại và chốt

- [ ] **Đọc booking ở G7.** Xác nhận payload list/detail và cách đọc giờ, `resourceLabels`, giá và trạng thái payment từ cùng booking. Giữ đúng nhãn **Chờ cọc 30%**, **Đã đặt lịch**, **Hoàn thành**. Chốt cách biểu diễn booking hủy vì brief chưa nêu nhãn.
- [ ] **Cọc và recheck.** Chốt dữ liệu gọi helper, trạng thái khi payment thành công nhưng tài nguyên trùng, cách retry và điều kiện chỉ tạo một bộ slot/công việc.
- [ ] **Đổi/hủy và công việc.** Xác nhận quy tắc đổi lúc Chờ cọc, cách cập nhật slot và công việc, và cách gói payment xử lý booking đã hủy. Chuẩn bị seed riêng cho ca đổi/hủy và ca clash ở bước cọc. Kiểm tra nhắc lịch giữ nguyên khi đổi bị clash và được tính lại với offset mới nhất khi đổi thành công.
- [ ] **Giao ảnh.** Chốt trường xác nhận đã thanh toán và ảnh sẵn sàng, dữ liệu gallery đọc và điều kiện **Nhận ảnh**. Chọn đường dẫn ảnh cục bộ có file trên bản build.
- [ ] **Nghiệm thu chung.** Rà ví dụ theo thứ tự trên mock mới khởi động, kiểm tra booking ID của G7–G9 và chạy checker sau khi các cặp `http` và index đã chốt.

Rubric yêu cầu mỗi endpoint có ít nhất một cặp ví dụ `http`. Bản nháp đã có cặp cho cả sáu endpoint. Cần chốt seed và chạy checker trên mock mới khởi động. [Rubric PA3 · The contract](../pa3/requirements/PA3-rubric-react-front-end.pdf) · [Hướng dẫn checker](../pa3/requirements/contract-check-README.md)

## Changes

| Ngày | Thay đổi |
| --- | --- |
| 30/11/2026 | Tạo bản nháp API booking cho G6/G10 và dữ liệu dùng chung với payment, jobs, gallery. |
| 30/11/2026 | Mở rộng checklist Vinh/Tân, bổ sung yêu cầu ví dụ `http` và đối chiếu nhãn cọc cùng điều kiện lưu link ảnh với tài liệu PA3. |
| 30/11/2026 | Đồng bộ việc tính lại nhắc lịch khi đổi lịch thành công với contract settings. |
| 30/11/2026 | Thêm cặp HTTP cho sáu endpoint và dùng seed G10 riêng để GS-1024 còn nguyên cho G7–G9. |
| 30/11/2026 | Nối ví dụ link ảnh GS-1027 tới file WebP cục bộ để kiểm thử mà không cần mạng. |

- 02/12/2026 · Lượt sửa sau audit PA3. Thêm updatedAt vào response danh sách. Bổ sung ba ví dụ body lỗi tạo và đổi lịch.

- 19/12/2026 · PA4-N draft trước code: bổ sung DB/unique agreement, tiền server tính, giao diện transition với Tân, rollback đổi/hủy và tách seed fixture PA4 khỏi examples PA3. Chưa commit/review hoặc kiểm thử handler PA4.

## PA4 — R2, R3, R7 và transition

### R7 booked work-sync — 22/12/2026

Theo yêu cầu trực tiếp hoàn thiện R7, Nguyên triển khai adapter tại `bookings/work-sync.js`, không sửa schema/handler Tân. Giao diện nội bộ `syncBookingWork(client, previous, next)` dùng cùng transaction của mutation, sau khóa studio → booking; adapter khóa jobs theo id rồi reminders theo id. Schema đối chiếu nhánh Tân commit `01faaec389caee9771d833c48eaebe8638820b2c`. Đây là contract triển khai phía Nguyên để review, chưa xác nhận Tân đã duyệt.

- Chỉ booked change/cancel cần adapter; pending không tạo hoặc sửa jobs/reminders. Thiếu bảng jobs/reminders trả 503 BOOKING_WORK_UNAVAILABLE và không ghi dở.
- Đổi lịch thành công cập nhật/đảm bảo makeup và shoot jobs theo tài nguyên hiện hành (assignee lấy studio_resources.user_id, không suy resource ID là user ID). Giữ ID job hiện có; job cho lịch/assignment mới đặt pending. Bỏ makeup hủy makeup job; thêm lại makeup khôi phục job canonical. Edit job giữ nguyên khi chỉ đổi lịch, không xóa preview/payment/gallery.
- Nhắc của booking đổi lịch lấy mốc sớm nhất và offset settings mới nhất, cập nhật message, scheduled_at/milestone_at; đặt email_status pending, sent_at null cho lịch mới. Giữ ID/channels và các booking khác; nếu thiếu bản ghi canonical thì tạo. Đổi settings riêng không dời nhắc đã lập.
- Hủy booked chuyển booking cancelled, hủy mọi job và mọi reminder của đúng booking, giữ dữ liệu ảnh/payment và lịch sử sent_at. Email worker khóa booking trước reminder, nên hủy/đổi và gửi email được tuần tự hóa; thư đã SMTP accept không thu hồi được.
- Clash 409 xảy ra trước đồng bộ. Bất kỳ lỗi ghi work/reminder nào khiến transaction rollback cả booking, jobs và reminders; lỗi adapter trả 503, không báo thành công từng phần. Hai booked mutations tranh cùng tài nguyên chỉ một request thành công dưới studio lock.

Changes 22/12/2026: bổ sung contract adapter R7 phía Nguyên trước test/implementation, vì helper planBookingWork của Tân chỉ INSERT ON CONFLICT DO NOTHING nên không đồng bộ đổi/hủy. Nghiệm thu code phía booking bằng schema owner thật trong DB tạm không thay review/integration của owner.

Giữ method/path, role và JSON response trên. Dữ liệu lưu DB thật; create chỉ nhận conversationId/proposalId. Unknown fields, kể cả trường tiền/client customerId/role, trả 400 theo field; không nhận số tiền từ client.

- Giá và quota lấy từ catalogue DB của Vinh, snapshot vào booking. Tổng là integer VND hợp lệ; cọc đề xuất `Math.round(total * 30 / 100)`, còn lại `total - deposit`, Premium 1800000/540000/1260000. Tên bảng/query catalogue chưa được bàn giao ở baseline, không thay bằng giá hardcode trong service.
- Create kiểm accepted proposal hiện hành đúng hội thoại trong transaction, unique conversation/proposal ngăn tạo đôi. Thành công pending_deposit, chưa giữ slot; create lặp trả 409.
- Helper đề xuất cho Tân: `applyBookingTransition(bookingId, to, client)` trả row sau cập nhật; chỉ cho pending_deposit→booked, booked→completed, pending_deposit/booked→cancelled. Trạng thái nguồn khác trả 409. Helper dùng transaction của caller, không tự commit; cọc phải recheck R1 dưới cơ chế khóa chung trước khi booked.
- Change/cancel chỉ ở pending_deposit/booked; cancel lặp trả 409. G10 kiểm lại tài nguyên, cập nhật booking/jobs/reminders cùng transaction. Chưa có adapter backend của Tân thì mutation cần adapter trả 503 BOOKING_WORK_UNAVAILABLE và rollback, không giả đồng bộ thành công.
- Final link chỉ lưu khi đã trả đủ và photos_ready=true; sai field/URL trả 400, chưa đủ điều kiện trả 409. Không complete booking chỉ vì thêm link. Khách đọc link qua gallery theo điều kiện G9.

### Seed PA4 và ví dụ tạo booking

Theo fixture bàn giao Tân, GS-1024 có sẵn pending_deposit sau seed. Test create dùng hội thoại riêng `conv-linh-create-pa4`, gửi proposal mới, khách accept rồi dùng các ID response để POST booking. Booking mới được cấp mã chưa có; không khẳng định sẽ lại là GS-1024. Các ví dụ PA3 ở trên giữ ngữ cảnh mock PA3, không dùng nguyên trạng làm bằng chứng PA4 trên seed khác. Việc rubric có cần profile khởi đầu chưa booking còn cần đối chiếu PDF gốc.

Schema/cột của bookings, fixture GS-1030–GS-1033, ownership và helper ở [N1](../plans/pa4-nguyen-n1-design.md). Chưa có xác nhận review của Tân/Vinh; đây là tài liệu sẵn sàng review/commit trước triển khai.
