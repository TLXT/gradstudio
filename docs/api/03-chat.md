# API chat và đề xuất lịch — PA3 M02

**Trạng thái: bản nháp để review.** Phạm vi gồm mở/đọc hội thoại, gửi tin nhắn, gửi đề xuất, khách phản hồi và dữ liệu Admin cần để tạo booking. Tên endpoint, tên trường và payload bên dưới là đề xuất để Nguyên, Vinh và Tân thống nhất với contract chung. [M02 · Issue #26](https://github.com/TLXT/gradstudio/issues/26) · [M01 · Issue #25](https://github.com/TLXT/gradstudio/issues/25) · [M03 · Issue #27](https://github.com/TLXT/gradstudio/issues/27)

## Endpoint và quyền

Mọi request dùng đường dẫn tương đối `/api` và `Authorization: Bearer <token>`. Role và người gửi được xác định từ phiên đăng nhập. Khách chỉ truy cập hội thoại của chính mình.

| Method và path dự kiến | Quyền | Request | Kết quả thành công |
| --- | --- | --- | --- |
| `GET /api/conversations` | Admin, Khách | Query `status` tùy chọn theo enum trạng thái bên dưới | `200` và mảng hội thoại trong phạm vi được đọc. Mỗi mục gồm `id`, `customer`, `packageId`, `status`, `bookingId`, `updatedAt`. |
| `POST /api/conversations` | Khách | Body gồm `message` và `packageId` tùy chọn. | `201` và chi tiết hội thoại mới, gồm nội dung Khách vừa gửi. |
| `GET /api/conversations/{conversationId}` | Admin, Khách sở hữu | ID hội thoại | `200` và chi tiết hội thoại, gồm các trường trong danh sách, `activeProposal` và `messages`. |
| `POST /api/conversations/{conversationId}/messages` | Admin, Khách sở hữu | `{ "text": "..." }` | `201` và tin nhắn vừa ghi. Tin nhắn xuất hiện trong chi tiết hội thoại của cả hai phía. |
| `POST /api/conversations/{conversationId}/proposals` | Admin | `{ "schedule": { ... }, "packageId": "..." }`. Gửi `packageId` khi hội thoại chưa có gói. | `201` và đề xuất mới ở `pending`. API đồng thời thêm một mục đề xuất vào hội thoại. |
| `POST /api/conversations/{conversationId}/proposals/{proposalId}/decision` | Khách sở hữu | `{ "decision": "accept" }` hoặc `{ "decision": "decline" }` | `200` và đề xuất sau khi hệ thống ghi nhận phản hồi. |

Endpoint khởi tạo và payload G3 bên dưới là đề xuất để Vinh đối chiếu với catalogue và UI khách trước baseline. [Rubric PA3 · G3](../pa3/requirements/PA3-rubric-react-front-end.pdf) · [Phần khách · Issue #25](https://github.com/TLXT/gradstudio/issues/25)

### Khách mở hội thoại (G3)

Endpoint lấy danh tính Khách từ token và lưu hội thoại mới với `status: "unanswered"`, `activeProposal: null` và `bookingId: null`. Tin mở đầu có thể là văn bản hoặc form yêu cầu chụp. Admin đọc nội dung đó qua API chi tiết hội thoại. Kiểm tra tài nguyên và tạo booking vẫn diễn ra ở G5/G6.

| Trường trong request | Quy tắc |
| --- | --- |
| `packageId` | Tùy chọn. Chuỗi ID có trong catalogue nếu Khách mở chat từ gói đã chọn. Bỏ qua hoặc truyền `null` khi chưa có gói. |
| `message.type` | Chuỗi bắt buộc, `text` hoặc `booking_request`. |
| `message.text` | Bắt buộc với loại `text`. Chuỗi 1–3.000 ký tự sau trim. |
| `message.request.shootTypeId` | Bắt buộc với loại `booking_request`. Chuỗi ID loại buổi chụp có trong catalogue. |
| `message.request.preferredDate` | Bắt buộc với loại `booking_request`. Ngày hợp lệ theo định dạng `YYYY-MM-DD`. |
| `message.request.preferredTime` | Bắt buộc với loại `booking_request`. Giờ `HH:mm` từ 00:00 đến 23:59, theo múi giờ studio. |
| `message.request.extraIds` | Bắt buộc với loại `booking_request`. Mảng ID dịch vụ thêm có trong catalogue, từng ID xuất hiện một lần. Dùng `[]` khi Khách chưa chọn dịch vụ thêm. |

Khi khởi tạo từ gói hoặc form, Vinh cần chốt ID dùng chung trong catalogue. Với hội thoại chưa có gói, bản triển khai M02 nhận `packageId` từ Admin lúc gửi đề xuất. Mã phải tồn tại trong catalogue. Sau khi gắn, các đề xuất sau dùng lại gói hội thoại. Vinh cần đối chiếu cách này với form G3/G6.

## Dữ liệu và kiểm tra đầu vào

| Trường | Kiểu và quy tắc dự kiến |
| --- | --- |
| `conversationId`, `proposalId` | Chuỗi ID do API cấp. Proposal thuộc đúng hội thoại trên URL. |
| `customer` | Object gồm `id` và `name`. |
| `packageId`, `bookingId` | Chuỗi ID hoặc `null` khi chưa xác định. `bookingId` lấy từ booking đã tạo. |
| `activeProposal` | Object đề xuất đang có hiệu lực hoặc `null`. Cả Admin và Khách đọc cùng giá trị. |
| `messages` | Mảng theo thứ tự gửi. Mỗi mục có `id`, `type`, `sender` ({ `id`, `role`, `name` }) và `createdAt`. `type: "text"` có `text`. `type: "booking_request"` có `request` với dữ liệu form G3 đã lưu. `type: "proposal"` có `proposalId` để đối chiếu với `activeProposal.id`, cùng `schedule` đọc từ đề xuất gốc để hiển thị lại giờ trong lịch sử chat. Mảng trống dùng `[]`. |
| Tin nhắn `text` | Chuỗi bắt buộc, 1–3.000 ký tự sau khi bỏ khoảng trắng đầu/cuối. Giới hạn 3.000 lấy từ form PA2 làm đề xuất. |
| `schedule` | Object bắt buộc có cả `makeup` và `shoot`. `makeup` là object với `staffId`, `startsAt`, `endsAt` khi có makeup, hoặc `null`. `shoot` là object có `staffId`, `roomId`, `startsAt`, `endsAt`. Các ID tài nguyên phải tồn tại. |
| `resourceLabels` | Chỉ trong response đề xuất và tin loại `proposal`, gồm `makeupStaff`, `photographer` và `room`. Tên đến từ kho tài nguyên. Giá trị có thể là null nếu không có tài nguyên hoặc tên đã mất. |
| `startsAt`, `endsAt` | Chuỗi ISO 8601 có độ lệch múi giờ. Mỗi khoảng có giờ bắt đầu trước giờ kết thúc. Bản nháp dùng `+07:00` cho dữ liệu lịch của studio. |
| `decision` | Bắt buộc. Chấp nhận `accept` hoặc `decline`. |

`activeProposal` gồm `id`, `status`, `schedule`, `resourceLabels`, `createdAt` và `decidedAt`. `createdAt`, `updatedAt` và `decidedAt` dùng ISO 8601. `decidedAt` là `null` khi còn chờ.

### Trạng thái hội thoại

| Giá trị | Nhãn | Quy tắc dự kiến |
| --- | --- | --- |
| `unanswered` | Chưa trả lời | Khách đã gửi yêu cầu và Admin chưa phản hồi. |
| `advising` | Đang tư vấn | Admin trả lời lần đầu, vừa gửi đề xuất, hoặc khách vừa từ chối đề xuất hiện hành. |
| `confirmed` | Đã chốt lịch | Khách đồng ý đề xuất hiện hành. Gửi tin nhắn thường giữ nguyên trạng thái này. |
| `completed` | Hoàn thành | Giá trị dùng cho bộ lọc. Thời điểm cập nhật hội thoại cần chốt với luồng giao ảnh của Tân. |

## Gửi đề xuất và lưu phản hồi

1. Khi Admin gửi đề xuất, API kiểm tra lại tài nguyên theo cùng quy tắc trong [API kiểm tra lịch](04-schedule.md). Nếu hợp lệ, lưu lịch vào đề xuất, thêm mục chat có `proposalId` và đặt đề xuất mới làm `activeProposal` ở `pending`. Tài nguyên vẫn chưa được giữ.
2. Hội thoại có tối đa một đề xuất hiệu lực. Trước khi có booking, đề xuất mới thay đề xuất hiệu lực cũ. Mục chat cũ vẫn ở lịch sử. UI chỉ hiện **Đồng ý** và **Từ chối** trên mục trỏ tới `activeProposal.id` ở `pending`.
3. Khách gửi phản hồi với ID của đề xuất đó. API kiểm tra quyền, liên kết với hội thoại và tình trạng hiệu lực trước khi cập nhật. `accept` chuyển đề xuất sang `accepted` và hội thoại sang `confirmed`. `decline` chuyển đề xuất sang `declined` và hội thoại sang `advising`. Kết quả hiện trên mục đề xuất khi hai phía đọc lại hội thoại.
4. Gửi lại đúng quyết định cho đề xuất còn hiệu lực trả kết quả đã ghi với `200`. Gửi quyết định ngược lại, phản hồi đề xuất đã bị thay thế hoặc gửi đề xuất mới sau khi hội thoại đã có booking trả `409`. Lịch mới sau khi đã tạo booking đi qua luồng đổi lịch G10.

Khung hợp lệ của story là **24/10/2026**, makeup với **Mai 13:00–14:00** và chụp với **Tuấn 14:00–16:00 tại Phòng B**. Nếu khung chụp **09:00** cần makeup trong giờ Mai bận **08:00–12:00**, API gửi đề xuất trả `409` cùng lý do, giữ nguyên hội thoại và đề xuất hiệu lực trước đó.

## Admin mở nút Tạo booking

Admin gọi lại `GET /api/conversations/{conversationId}` để đọc trạng thái chung trước khi tạo booking. Hai phía cần thống nhất thời điểm làm mới khi mở lại hội thoại. Điều kiện UI dựa trên `activeProposal.status` và `bookingId`.

| Dữ liệu từ API | Hành động Admin |
| --- | --- |
| `activeProposal: null` | Khóa nút. Hiện “Cần gửi đề xuất lịch”. |
| `activeProposal.status: "pending"` | Khóa nút. Hiện “Đang chờ khách phản hồi”. |
| `activeProposal.status: "declined"` | Khóa nút. Hiện “Khách đã từ chối. Hãy gửi đề xuất mới”. |
| `activeProposal.status: "accepted"`, `bookingId: null`, hội thoại đã gắn gói | Mở nút cho lịch trong đề xuất đã được đồng ý. Nếu Admin đổi lịch trong form, cần gửi đề xuất mới và có phản hồi mới. |
| `activeProposal.status: "accepted"`, `bookingId: null`, `packageId: null` | Khóa nút và báo cần chốt gói. Cách gắn gói vào hội thoại chờ Vinh xác nhận trong G3. |
| `bookingId` có giá trị | Khóa tạo lại và hiển thị lối vào booking đã tạo. |

Contract booking nhận `conversationId` và `proposalId`, kiểm tra lại quyền Admin và điều kiện ngay khi ghi. Proposal phải là đề xuất hiệu lực, đã được khách đồng ý và hội thoại đã gắn gói nhưng chưa có booking. Giờ, người và phòng đến từ đề xuất đã lưu. Request cũ hoặc tạo lặp trả `409` và giữ nguyên booking đã có. Thành công tạo **GS-1024 · Chờ cọc 30%** trong story. Việc giữ slot và phân công chỉ diễn ra sau khi cọc thành công và kiểm tra lại tài nguyên thành công. [Contract tạo booking](05-bookings.md) · [Issue #26](https://github.com/TLXT/gradstudio/issues/26)

## Ví dụ HTTP cho checker

Chuỗi ví dụ bắt đầu từ `conv-linh-01`, có tin nhắn hỏi 09:00 của Linh và gói `graduation-premium`. Hội thoại bắt đầu ở `unanswered` với `activeProposal: null` và `bookingId: null`. Để các ca chạy nối tiếp, seed hoặc cách cấp ID phải cho hai đề xuất của hội thoại này lần lượt là `proposal-01` và `proposal-02`. Dùng tài khoản demo `thao` và `linh` trong `FRONTEND.md`. Các ca lỗi xác minh trạng thái và body theo index API chung.

### Đọc danh sách chưa trả lời

```http
GET /api/conversations?status=unanswered
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

[
  {
    "id": "…",
    "customer": {
      "id": "…",
      "name": "…"
    },
    "packageId": "…",
    "status": "unanswered",
    "bookingId": "…",
    "updatedAt": "…"
  },
  …
]
```

### Admin trả lời Linh

```http
POST /api/conversations/conv-linh-01/messages
Authorization: Bearer {{token:thao}}
Content-Type: application/json

{
  "text": "Để mình kiểm tra lịch cho bạn nhé."
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "…",
  "type": "text",
  "sender": {
    "id": "…",
    "role": "admin",
    "name": "…"
  },
  "text": "Để mình kiểm tra lịch cho bạn nhé.",
  "createdAt": "…"
}
```

### Admin gửi đề xuất thứ nhất

```http
POST /api/conversations/conv-linh-01/proposals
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
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "proposal-01",
  "status": "pending",
  "createdAt": "…",
  "decidedAt": null,
  "resourceLabels": { "makeupStaff": "Mai", "photographer": "Tuấn", "room": "Phòng B" },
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

### Linh từ chối đề xuất thứ nhất

```http
POST /api/conversations/conv-linh-01/proposals/proposal-01/decision
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "decision": "decline"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "proposal-01",
  "status": "declined",
  "createdAt": "…",
  "decidedAt": "…",
  "resourceLabels": { "makeupStaff": "Mai", "photographer": "Tuấn", "room": "Phòng B" },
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

### Admin gửi đề xuất mới

```http
POST /api/conversations/conv-linh-01/proposals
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
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "proposal-02",
  "status": "pending",
  "createdAt": "…",
  "decidedAt": null,
  "resourceLabels": { "makeupStaff": "Mai", "photographer": "Tuấn", "room": "Phòng B" },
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

### Linh thử phản hồi đề xuất đã hết hiệu lực

```http
POST /api/conversations/conv-linh-01/proposals/proposal-01/decision
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "decision": "accept"
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Đề xuất đã được thay bằng lịch khác.","fieldErrors":{}}}
```

### Linh đồng ý đề xuất hiện tại

```http
POST /api/conversations/conv-linh-01/proposals/proposal-02/decision
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "decision": "accept"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "proposal-02",
  "status": "accepted",
  "createdAt": "…",
  "decidedAt": "…",
  "resourceLabels": { "makeupStaff": "Mai", "photographer": "Tuấn", "room": "Phòng B" },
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

### Admin đọc hội thoại đã chốt lịch

```http
GET /api/conversations/conv-linh-01
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "conv-linh-01",
  "customer": {
    "id": "customer-linh",
    "name": "Nguyễn Thùy Linh"
  },
  "packageId": "graduation-premium",
  "status": "confirmed",
  "bookingId": null,
  "updatedAt": "…",
  "activeProposal": {
    "id": "proposal-02",
    "status": "accepted",
    "createdAt": "…",
    "decidedAt": "…",
    "resourceLabels": { "makeupStaff": "Mai", "photographer": "Tuấn", "room": "Phòng B" },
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
  },
  "messages": [
    {
      "id": "…",
      "type": "text",
      "sender": {
        "id": "customer-linh",
        "role": "customer",
        "name": "Linh"
      },
      "text": "Dạ gói tốt nghiệp có makeup còn lịch lúc 09:00 ngày 24/10 không ạ?",
      "createdAt": "…"
    },
    {
      "id": "…",
      "type": "text",
      "sender": {
        "id": "…",
        "role": "admin",
        "name": "…"
      },
      "text": "Để mình kiểm tra lịch cho bạn nhé.",
      "createdAt": "…"
    },
    {
      "id": "…",
      "type": "proposal",
      "sender": {
        "id": "…",
        "role": "admin",
        "name": "…"
      },
      "proposalId": "proposal-01",
      "createdAt": "…",
      "resourceLabels": { "makeupStaff": "Mai", "photographer": "Tuấn", "room": "Phòng B" },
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
    },
    {
      "id": "…",
      "type": "proposal",
      "sender": {
        "id": "…",
        "role": "admin",
        "name": "…"
      },
      "proposalId": "proposal-02",
      "createdAt": "…",
      "resourceLabels": { "makeupStaff": "Mai", "photographer": "Tuấn", "room": "Phòng B" },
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
  ]
}
```

### G3 · Khách tạo hội thoại từ tin nhắn

Hai ca G3 chạy sau chuỗi chat từ seed phía trên. Mỗi ca tạo một hội thoại mới và dùng ID do API trả. `conv-linh-01` giữ agreement để ví dụ booking chạy tiếp ở file 05.

```http
POST /api/conversations
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{"packageId":"graduation-premium","message":{"type":"text","text":"Em muốn tư vấn gói tốt nghiệp ạ."}}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "…",
  "customer": {"id": "…", "name": "…"},
  "packageId": "graduation-premium",
  "status": "unanswered",
  "bookingId": null,
  "activeProposal": null,
  "updatedAt": "…",
  "messages": [
    {
      "id": "…",
      "type": "text",
      "sender": {"id": "…", "role": "customer", "name": "…"},
      "createdAt": "…",
      "text": "Em muốn tư vấn gói tốt nghiệp ạ."
    }
  ]
}
```

### G3 · Khách gửi form yêu cầu

`graduation-individual` và `makeup` là ID dự kiến để Vinh đối chiếu catalogue cho loại buổi chụp **Tốt nghiệp cá nhân** và dịch vụ **Makeup**.

```http
POST /api/conversations
Authorization: Bearer {{token:linh}}
Content-Type: application/json

{
  "message": {
    "type": "booking_request",
    "request": {
      "shootTypeId": "graduation-individual",
      "preferredDate": "2026-10-24",
      "preferredTime": "09:00",
      "extraIds": ["makeup"]
    }
  }
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "…",
  "customer": {"id": "…", "name": "…"},
  "packageId": null,
  "status": "unanswered",
  "bookingId": null,
  "activeProposal": null,
  "updatedAt": "…",
  "messages": [
    {
      "id": "…",
      "type": "booking_request",
      "sender": {"id": "…", "role": "customer", "name": "…"},
      "createdAt": "…",
      "request": {
        "shootTypeId": "graduation-individual",
        "preferredDate": "2026-10-24",
        "preferredTime": "09:00",
        "extraIds": ["makeup"]
      }
    }
  ]
}
```

## Lỗi và ca kiểm tra theo thứ tự

| HTTP | Trường hợp |
| --- | --- |
| `400` | Body/field sai hoặc thiếu, giá trị `status`, `message.type` hoặc `decision` ngoài enum, tin nhắn rỗng/quá dài, ID catalogue hoặc ngày/giờ không hợp lệ. Trả lỗi theo trường, ví dụ `message.request.preferredDate`, `message.request.extraIds`, `text`, `decision` hoặc `schedule.shoot.endsAt`. |
| `401` | Thiếu token hoặc token không hợp lệ. |
| `403` | Token hợp lệ nhưng role không được thực hiện hành động, ví dụ Admin gọi endpoint phản hồi của khách. |
| `404` | Không có hội thoại/proposal, proposal thuộc hội thoại khác, hoặc khách truy cập hội thoại của người khác. |
| `409` | Trùng tài nguyên, đề xuất đã bị thay, quyết định mâu thuẫn với phản hồi đã ghi hoặc thao tác gửi đề xuất khi booking đã tồn tại. |

Envelope lỗi, cách biểu diễn lỗi theo trường và mã máy đọc được sẽ theo API chung của Vinh.

| Bước | Request và điều kiện đầu | Kỳ vọng |
| --- | --- | --- |
| 1 | Admin đọc hội thoại Linh từ seed. Hội thoại chưa có đề xuất hoặc booking. | GET trả `200`, nút tạo khóa. |
| 2 | Admin gửi proposal với payload hợp lệ ở trên. Gọi ID nhận được là `P1`. Thử tạo booking với `P1` khi chưa có agreement. | Gửi proposal trả `201`. Khách đọc cùng hội thoại và thấy `P1` ở `pending`. Request tạo trả `409`. |
| 3 | Linh gửi `{ "decision": "decline" }` cho `P1`. Admin đọc lại rồi thử yêu cầu tạo với `P1`. | Decision trả `200`. `P1` ở `declined`, hội thoại `advising`, nút tạo vẫn khóa. Request tạo trả `409`. |
| 4 | Admin gửi đề xuất mới. Gọi ID nhận được là `P2`. Linh gửi lại phản hồi cho `P1`, sau đó gửi `{ "decision": "accept" }` cho `P2`. | Phản hồi cho `P1` trả `409`. Phản hồi cho `P2` trả `200`. Admin đọc thấy `P2` ở `accepted`, hội thoại `confirmed` và nút tạo mở. |
| 5 | Linh gửi lại `accept` cho `P2`, rồi thử gửi `decline`. | Gửi lặp `accept` trả `200` với kết quả cũ. Quyết định ngược lại trả `409`. |
| 6 | Dùng API booking với ID hội thoại và `P2`. Thử tạo lại và đọc lại hội thoại. | Một booking GS-1024 ở Chờ cọc. Tạo lặp trả `409`. `bookingId` có giá trị. |
| 7 | Gọi endpoint decision bằng Admin, rồi thử từ một khách khác. | Admin nhận `403`. Khách khác nhận `404`. Trạng thái giữ nguyên. |

Các cặp HTTP phía trên đã chạy qua bộ kiểm thử M02. Bảng này hướng dẫn ca tích hợp liên gói, còn chờ chạy với mock chung. [Kết quả checker M02](../../checks/pa3/nguyen/m02-mock-check.md)

## Cần Vinh xem lại và chốt

- [ ] **Endpoint và quyền.** Xác nhận method/path cho danh sách, chi tiết, gửi tin, gửi đề xuất và phản hồi. Chốt enum role, quyền Khách đọc/phản hồi hội thoại của chính mình và cách dùng `403`/`404` theo auth chung.
- [ ] **Mở hội thoại G3.** Review `POST /api/conversations` và hai payload `text`/`booking_request`, cách UI Admin đọc request trong `messages` và ID loại buổi chụp/dịch vụ thêm từ catalogue. Chốt cách Admin gắn gói cho hội thoại chưa có `packageId` trước G6.
- [ ] **Dữ liệu dùng chung giữa hai màn.** Xác nhận `conversationId`, `proposalId`, `activeProposal`, enum hội thoại, shape tin nhắn và response decision. Review đề xuất một proposal hiệu lực để UI khách nhận biết đúng đề xuất được phản hồi.
- [ ] **Làm mới trạng thái.** Chốt khi nào màn Khách và Admin đọc lại chi tiết hội thoại, nhất là sau khi Linh quyết định hoặc Admin mở lại hội thoại. Nút **Tạo booking** đọc trạng thái đã ghi qua API.
- [ ] **Chuẩn API và ví dụ.** Chốt envelope thành công/lỗi, lỗi theo trường, mã máy đọc được cho xung đột và cấu trúc mảng rỗng. Xác nhận ID seed, thứ tự examples và đưa method/path/role đã chốt vào `docs/api/README.md`.

## Các phần còn cần phối hợp trước baseline

- **Nguyên:** Đối chiếu cấu trúc lịch, ID Mai/Tuấn/Phòng B và quy tắc báo clash với [bản nháp G5](04-schedule.md). Đồng bộ điều kiện create, trả lỗi `409` và cách trả ID booking với `05-bookings.md`.
- **Tân với Nguyên:** Review quy tắc một đề xuất hiệu lực, dữ liệu gắn với booking và thời điểm cập nhật hội thoại `completed` trong luồng nhận ảnh.
- Đối chiếu rule G3/G6 với [rubric PA3](../pa3/requirements/PA3-rubric-react-front-end.pdf) và chạy chuẩn examples của checker trên mock trước khi chốt baseline.

## Changes

| Ngày | Thay đổi |
| --- | --- |
| 30/11/2026 | Tạo bản nháp chat, proposal, phản hồi khách và điều kiện tạo booking cho M02. |
| 30/11/2026 | Thêm checklist để Vinh review và dẫn chiếu bản nháp kiểm tra tài nguyên G5. |
| 30/11/2026 | Đồng bộ điều kiện gắn gói và dẫn chiếu bản nháp booking. |
| 30/11/2026 | Thêm cặp HTTP cho danh sách, tin nhắn, đề xuất, phản hồi và chi tiết theo trình tự checker. |
| 30/11/2026 | Bổ sung đề xuất endpoint G3 và hai ví dụ HTTP cho tin nhắn mở đầu và form yêu cầu. |
| 30/11/2026 | Ghi cách Admin gắn gói cho hội thoại G3 khi gửi đề xuất đầu tiên. |

- 02/12/2026 · Lượt sửa sau audit PA3. Trả tên tài nguyên trong activeProposal, lịch sử tin đề xuất và phản hồi gửi/quyết định. Thêm body cho đề xuất đã bị thay.

- 19/12/2026 · PA4-N, draft trước triển khai: bổ sung tính bền vững DB, ràng buộc agreement/ownership và fixture create tách khỏi GS-1024 đã seed. Chưa commit/review, chưa chạy server PA4 cho resource này.

## PA4 — Lưu trữ và agreement

Bổ sung PA4 giữ method/path, payload và shape response PA3 ở trên; không áp dụng quy tắc reset state khi restart mock cho server thật. Hội thoại, messages, proposals và quyết định lưu PostgreSQL, đọc được sau restart. Quyền lấy từ JWT nền #33; khách đọc entity người khác trả 404, sai role trả 403, thiếu token trả 401.

- Gửi proposal mới và vô hiệu proposal cũ cùng transaction; tối đa một proposal hiệu lực mỗi hội thoại. POST proposal kiểm lại lịch theo 04 nhưng không giữ slot.
- Decision khóa dữ liệu proposal/hội thoại trước kiểm tra. Accept lặp cùng quyết định được trả kết quả đã ghi; quyết định trái ngược, proposal cũ hoặc hội thoại đã tạo booking mà thao tác không còn hợp lệ trả 409.
- API tạo booking phải kiểm agreement đã lưu, không tin cờ frontend. Ràng buộc unique ở DB bảo đảm chỉ một booking mỗi hội thoại, kể cả hai request cùng đến.
- Fixtures PA4 có GS-1024 chờ cọc ngay từ seed cho Tân. Luồng kiểm thử create dùng `conv-linh-create-pa4` chưa có booking, lấy proposal/booking ID từ response; không tái dùng premise GS-1024 chưa tồn tại của chuỗi examples PA3. Profile seed và quy tắc đối chiếu rubric còn chờ review.

Schema, trường dùng chung, test matrix và điểm chưa chốt ở [thiết kế N1](../plans/pa4-nguyen-n1-design.md). Đây là bổ sung draft cho review/commit trước code, chưa chứng nhận handler PA4 đã tồn tại.
