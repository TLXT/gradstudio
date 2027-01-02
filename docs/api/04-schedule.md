# API kiểm tra tài nguyên và gợi ý giờ — PA3 M02

**Trạng thái: bản nháp để review.** Điều phối lựa chọn ngày/giờ, nhân sự, phòng và kiểm tra xung đột cho G5. Chat dùng cùng cấu trúc lịch khi gửi đề xuất. G10 và luồng cọc dùng cùng quy tắc kiểm tra tài nguyên khi cập nhật booking. Endpoint, payload và ID seed bên dưới cần được thống nhất trước baseline. [M02 · Issue #26](https://github.com/TLXT/gradstudio/issues/26) · [Phạm vi G5 · Issue #12](https://github.com/TLXT/gradstudio/issues/12)

## Endpoint và quyền

Dùng đường dẫn tương đối `/api` và `Authorization: Bearer <token>`. Hai endpoint ở đây dành cho Admin. Khách xem giờ được đề xuất qua [API chat](03-chat.md).

| Method và path dự kiến | Request | Kết quả thành công |
| --- | --- | --- |
| `GET /api/schedule/resources?date=2026-10-24` | `date` bắt buộc, kiểu `YYYY-MM-DD`, theo ngày địa phương của studio. | `200` và object gồm `date`, `makeupStaff`, `photographers`, `rooms`. |
| `POST /api/schedule/check` | `{ "schedule": { ... } }` với các khoảng makeup/chụp cần kiểm. | `200` và `{ "available": boolean, "conflicts": [...], "alternatives": [...] }`. Khung bị trùng trả `available: false` kèm lý do. |

Cả hai thao tác chỉ đọc dữ liệu lịch. Gửi đề xuất vào chat là bước riêng qua `POST /api/conversations/{conversationId}/proposals`. Tài nguyên vẫn chưa được giữ sau khi kiểm tra, gửi đề xuất hoặc tạo booking Chờ cọc.

## Dữ liệu và kiểm tra đầu vào

| Trường | Kiểu và quy tắc dự kiến |
| --- | --- |
| `date` | Ngày hợp lệ trên lịch, định dạng `YYYY-MM-DD`. Client đọc theo múi giờ của studio. |
| `makeupStaff`, `photographers`, `rooms` | Mảng tài nguyên. Mỗi mục có `id`, `name`, `busy` là các khoảng bận giao với ngày yêu cầu. Mỗi khoảng bận trả `startsAt`, `endsAt`. Mảng trống dùng `[]`. |
| `schedule.makeup` | Bắt buộc có trường. Giá trị là `null` khi không đặt makeup, hoặc object có `staffId`, `startsAt`, `endsAt`. Nhân sự phải hỗ trợ makeup. |
| `schedule.shoot` | Object bắt buộc có `staffId`, `roomId`, `startsAt`, `endsAt`. Nhân sự phải hỗ trợ chụp và phòng phải tồn tại. |
| `startsAt`, `endsAt` | Chuỗi ISO 8601 có độ lệch múi giờ. Giờ bắt đầu phải trước giờ kết thúc. Makeup kết thúc trước hoặc đúng lúc chụp bắt đầu. API chuẩn hóa giờ theo `+07:00`. |
| `conflicts` | Mảng các khoảng bận trùng trên đúng tài nguyên. Mỗi mục có `resourceType` (`staff` hoặc `room`), `resourceId`, `startsAt`, `endsAt` của khoảng bận và `reason` để Admin đọc được. Nếu nằm ngoài giờ mở cửa, mục xung đột dùng `resourceType: "studio"`, `resourceId: "studio"` và khoảng giờ mở cửa của ngày đó. |
| `alternatives` | Mảng object có đúng shape của `schedule` và đã qua kiểm tra. Với dữ liệu story, trả khung hợp lệ 14:00 khi 09:00 bị trùng. Dùng `[]` khi không có gợi ý phù hợp. |

### Ví dụ danh sách tài nguyên cho ngày 24/10/2026

```http
GET /api/schedule/resources?date=2026-10-24
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "date": "2026-10-24",
  "makeupStaff": [
    {
      "id": "staff-mai",
      "name": "Mai",
      "busy": [
        {
          "startsAt": "2026-10-24T08:00:00+07:00",
          "endsAt": "2026-10-24T12:00:00+07:00"
        }
      ]
    }
  ],
  "photographers": [
    {
      "id": "staff-tuan",
      "name": "Tuấn",
      "busy": []
    }
  ],
  "rooms": [
    {
      "id": "room-b",
      "name": "Phòng B",
      "busy": []
    }
  ]
}
```

## Quy tắc kiểm tra và gợi ý

1. Kiểm tra nhân sự makeup trong khoảng `makeup` nếu có. Kiểm tra cả người chụp và phòng trong khoảng `shoot`. Dùng dữ liệu tài nguyên trên mock chung, gồm lịch bận trong seed và slot đã giữ từ booking. Booking Chờ cọc chưa chiếm slot.
2. So sánh thời điểm theo giá trị thời gian với múi giờ đã khai báo. Hai khoảng chỉ xung đột nếu thời điểm bắt đầu của mỗi khoảng nhỏ hơn thời điểm kết thúc của khoảng kia. Khoảng kết thúc lúc 14:00 có thể nối tiếp khoảng bắt đầu lúc 14:00.
3. Với request hợp lệ, mock trả `available: false` và `conflicts` khi gặp lịch bận. Từng gợi ý phải giữ tài nguyên và thời lượng của request đang xét và dùng lại cùng quy tắc để xác minh còn trống. Với khung trống, trả `available: true`, `conflicts: []` và `alternatives: []`.
4. Khi Admin chọn một gợi ý, UI điền lại lịch từ response. Nếu form đổi ngày/giờ, người hoặc phòng, kết quả check cũ hết hiệu lực. Khi gửi vào chat, backend kiểm tra lại lịch trước khi lưu proposal. Nếu đã có lịch trùng, trả `409`, giữ dữ liệu đã nhập và hiện lý do từ API.
5. Dùng lại cùng quy tắc trong [G10 và luồng cọc](05-bookings.md). Khi đổi một booking đã giữ slot, chỉ loại slot của chính booking đang được cập nhật khỏi phép đối chiếu phía server. Tại bước cọc, kiểm tra lại trước khi chốt slot và phân công, rồi cập nhật qua luồng chuyển trạng thái dùng chung với Tân. [Issue #26](https://github.com/TLXT/gradstudio/issues/26) · [Mock và chuyển trạng thái · Issue #10](https://github.com/TLXT/gradstudio/issues/10)

### Kiểm tra giờ chụp 09:00 và nhận gợi ý 14:00

```http
POST /api/schedule/check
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
HTTP/1.1 200 OK
Content-Type: application/json

{
  "available": false,
  "conflicts": [
    {
      "resourceType": "staff",
      "resourceId": "staff-mai",
      "startsAt": "2026-10-24T08:00:00+07:00",
      "endsAt": "2026-10-24T12:00:00+07:00",
      "reason": "Mai bận makeup từ 08:00 đến 12:00."
    }
  ],
  "alternatives": [
    {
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
    }
  ]
}
```

### Kiểm lại giờ gợi ý 14:00

Lấy `alternatives[0]` từ ca trước làm `schedule` trong request bên dưới. Sau ca chat, GS-1024 vẫn chưa tạo và chưa có slot giữ cho câu chuyện này.

```http
POST /api/schedule/check
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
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
  }
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "available": true,
  "conflicts": [],
  "alternatives": []
}
```

## Lỗi và ca kiểm tra theo thứ tự

| HTTP | Trường hợp |
| --- | --- |
| `400` | Thiếu/sai ngày, cấu trúc hoặc kiểu trường; ID nhân sự/phòng sai hoặc không phù hợp; timestamp thiếu múi giờ; khoảng giờ đảo thứ tự. Trả lỗi theo trường, ví dụ `date`, `schedule.shoot.roomId` hoặc `schedule.makeup.endsAt`. |
| `401` | Thiếu token hoặc token không hợp lệ. |
| `403` | Token hợp lệ nhưng role không có quyền kiểm tra lịch Admin. |
| `409` | Dành cho thao tác ghi bị chặn bởi lịch mới trùng, ví dụ gửi đề xuất hoặc đổi booking. API kiểm tra lịch biểu diễn clash bằng `200` và `available: false`. |

Envelope và field errors theo API chung. Với `available: false`, UI giữ trạng thái chưa thể gửi dù `conflicts` rỗng trong mode `empty`. Nếu danh sách tài nguyên rỗng, UI hiện trạng thái trống. Với lỗi request, giữ input và thông báo để thử lại.

| Bước | Request và điều kiện đầu | Kỳ vọng |
| --- | --- | --- |
| 1 | Admin đọc tài nguyên ngày 24/10 từ seed. | `200`, đủ ID và nhãn cho Mai, Tuấn và Phòng B. Có lịch bận của Mai 08:00–12:00. |
| 2 | Admin kiểm tra request 09:00 đã nêu. | `200`, `available: false`, lý do Mai bận và gợi ý makeup 13:00–14:00/chụp 14:00–16:00. |
| 3 | Admin lấy `alternatives[0]` kiểm lại, rồi dùng cùng dữ liệu để gửi proposal qua chat. | Check trả `200` và `available: true`. Chat trả `201`, Linh đọc được giờ và tài nguyên đúng. Slot vẫn chưa được giữ. |
| 4 | Dùng seed riêng có lịch bận của Tuấn hoặc Phòng B trong khung chụp. Kiểm lại khung hoặc thử gửi proposal từ kết quả đã cũ. | Check trả `available: false` với đúng tài nguyên bận. Gửi proposal trả `409` và hội thoại giữ nguyên. |
| 5 | Thử giờ kết thúc bằng/trước giờ bắt đầu, thiếu múi giờ, ID phòng sai, thiếu token và role Khách. | Lỗi trường trả `400`; thiếu token trả `401`; role sai trả `403`. |
| 6 | Ít nhất một ca đổi booking và một ca cọc dùng dữ liệu đã đổi sau phép check ban đầu. | Kiểm tra lại trên state hiện tại. Với clash, slot/phân công mới chưa được ghi. Kết quả đổi/hủy/cọc theo contract booking và payment. |

Các cặp HTTP dùng ID seed và giữ nguyên `schedule` từ gợi ý sang chat. Checker đã chạy với bộ kiểm thử M02. Lần chạy trên mock chung còn chờ tích hợp. [Kết quả checker M02](../../checks/pa3/nguyen/m02-mock-check.md)

## Cần Vinh xem lại và chốt

- [ ] **Endpoint và quyền.** Chốt method/path, query `date`, quyền Admin theo Bearer và hai dòng đăng ký trong index API chung.
- [ ] **Kết quả check và lỗi khi ghi.** Xác nhận check trả `200` với `available: false` khi trùng; gửi proposal hoặc đổi lịch bị trùng trả `409`. Chốt vị trí `conflicts` và `reason` trong error envelope, cùng cách trả lỗi `400` theo đường dẫn trường.
- [ ] **Core và seed dùng chung.** Xác nhận nguồn ID nhân sự/phòng, phần state dùng cho lịch bận và slot đã giữ, cùng chỗ đăng ký handler G5 trong mock core.
- [ ] **Ví dụ và trạng thái trống.** Chốt thứ tự lấy tài nguyên → check 09:00 → dùng gợi ý → gửi proposal trong index. Xác nhận mode `empty` giữ kiểu của response và cho phép UI xử lý mảng lồng rỗng.

## Cần Tân xem lại và chốt

- [ ] **Giao diện recheck ở bước cọc.** Chốt dữ liệu payment cần truyền vào helper, kết quả có thể trả về và cách nhận lý do khi tài nguyên vừa bận.
- [ ] **Cọc thành công hoặc clash.** Chốt kết quả payment và trạng thái booking khi recheck thất bại. Xác nhận chỉ một lượt giữ slot/phân công được ghi sau khi cọc và recheck đều thành công, kể cả khi kết quả payment gửi lặp.
- [ ] **Đổi/hủy lịch và công việc.** Xác nhận dữ liệu công việc nào cần cập nhật khi đổi khung hoặc đổi người, cách xử lý việc liên quan khi hủy và cách màn nhân viên đọc lịch đã cập nhật từ state chung.
- [ ] **Seed và nghiệm thu liên gói.** Chốt một ca recheck có clash sau bước tạo booking, một ca cọc giữ lịch thành công và một ca đổi/hủy dùng booking riêng. Thống nhất ID, bước tiền đề và thứ tự examples cho checker.

## Nguyên cần hoàn tất trước baseline

- [ ] Chốt dữ liệu giờ gợi ý, cách áp dụng giờ mở cửa từ settings và cấu trúc `schedule` với [chat](03-chat.md) và [bookings](05-bookings.md).
- [ ] Đối chiếu rubric/final brief PA3 và chuẩn examples của checker trước khi chốt. Các tài liệu này chưa tìm thấy trong workspace ở lượt soạn nháp.

## Changes

- 02/01/2027 · [#73](https://github.com/TLXT/gradstudio/issues/73): thêm lượt tìm giờ sớm hơn để gợi ý khung còn trống khi lịch bị trùng vào cuối ngày.

| Ngày | Thay đổi |
| --- | --- |
| 30/11/2026 | Tạo bản nháp G5 cho danh sách tài nguyên, kiểm tra xung đột, gợi ý giờ và quy tắc recheck dùng chung. |
| 30/11/2026 | Thêm checklist riêng cho Vinh và Tân, dẫn chiếu contract booking. |
| 30/11/2026 | Đổi ví dụ roster, clash và check gợi ý sang cặp HTTP theo trình tự checker. |
| 30/11/2026 | Ghi thêm kiểm tra giờ mở cửa, giờ kết thúc makeup và cách chuẩn hóa múi giờ. |

| 19/12/2026 | PA4-N draft trước code: giữ endpoint, dùng DB cho lịch bận/booking; bổ sung hợp đồng kiểm tra và khóa dùng chung với payment, phân biệt check chỉ đọc với giữ tài nguyên. Chưa commit/review hoặc kiểm HTTP PA4. |

## PA4 — R1 và giao diện dùng chung

Giữ quyền Admin, payload và response ở trên. Khoảng được so theo thời điểm dưới dạng `[start,end)`, timestamp phải hợp lệ và có offset; các khoảng nối tiếp không xung đột. Kiểm tra staff hỗ trợ đúng loại việc, phòng tồn tại, makeup kết thúc không sau lúc chụp và khung nằm trong giờ mở cửa.

Lịch bận đến từ DB, bao gồm lịch bận cố định và booking đã giữ lịch; pending_deposit/cancelled không chiếm tài nguyên. GET tài nguyên và POST check không ghi hoặc giữ slot. Gợi ý phải qua cùng bộ kiểm tra, giữ tài nguyên và thời lượng, không phải mảng giờ hardcode. Khi khung được yêu cầu bị trùng, API trả tối đa 6 gợi ý trong ngày chụp theo múi giờ studio. Trước tiên thử dời lịch muộn hơn theo bước 30 phút, từ gần nhất đến giờ đóng cửa. Nếu chưa đủ 6 gợi ý, thử dời sớm hơn theo bước 30 phút, từ gần nhất lùi đến giờ mở cửa. Nếu có makeup, cả hai phần dịch chuyển cùng một khoảng để giữ nguyên thời lượng và khoảng cách giữa hai phần.

Helper đề xuất để Tân review: `checkClash(client, { bookingId, excludeBookingId = bookingId })`, export cùng các helper booking tại `server/src/modules/bookings/service.js`; trả conflict array như schema hiện có hoặc `[]`. Đây là helper nội bộ, không phải API endpoint mới. Hàm theo schedule trực tiếp dùng cho check/proposal/G10 được tách bên schedule, không ghi booking tạm để kiểm tra.

Check read-only không đủ chống race. Trước khi xác nhận cọc/đổi lịch, caller và transition cần dùng cùng transaction và cùng cơ chế khóa tài nguyên trước khi kiểm lại. Đề xuất khóa ghi theo studio trước booking row để thống nhất thứ tự khóa với Tân; chi tiết phải được review ở [N1](../plans/pa4-nguyen-n1-design.md) và bàn giao H1, chưa coi phần Tân đã tích hợp. Không nuốt lỗi thiếu bảng/module thành `available: true`.
