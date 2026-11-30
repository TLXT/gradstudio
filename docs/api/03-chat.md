# API chat và đề xuất lịch — PA3 M02

**Trạng thái: bản nháp để review.** Phạm vi gồm đọc hội thoại, gửi tin nhắn, gửi đề xuất, khách phản hồi và dữ liệu Admin cần để tạo booking. Tên endpoint, tên trường và payload bên dưới là đề xuất để Nguyên, Vinh và Tân thống nhất với contract chung. [M02 · Issue #26](https://github.com/TLXT/gradstudio/issues/26) · [M01 · Issue #25](https://github.com/TLXT/gradstudio/issues/25) · [M03 · Issue #27](https://github.com/TLXT/gradstudio/issues/27)

## Endpoint và quyền

Mọi request dùng đường dẫn tương đối `/api` và `Authorization: Bearer <token>`. Role và người gửi được xác định từ phiên đăng nhập. Khách chỉ truy cập hội thoại của chính mình.

| Method và path dự kiến | Quyền | Request | Kết quả thành công |
| --- | --- | --- | --- |
| `GET /api/conversations` | Admin, Khách | Query `status` tùy chọn theo enum trạng thái bên dưới | `200` và mảng hội thoại trong phạm vi được đọc. Mỗi mục gồm `id`, `customer`, `packageId`, `status`, `bookingId`, `updatedAt`. |
| `GET /api/conversations/{conversationId}` | Admin, Khách sở hữu | ID hội thoại | `200` và chi tiết hội thoại, gồm các trường trong danh sách, `activeProposal` và `messages`. |
| `POST /api/conversations/{conversationId}/messages` | Admin, Khách sở hữu | `{ "text": "..." }` | `201` và tin nhắn vừa ghi. Tin nhắn xuất hiện trong chi tiết hội thoại của cả hai phía. |
| `POST /api/conversations/{conversationId}/proposals` | Admin | `{ "schedule": { ... } }` | `201` và đề xuất mới ở `pending`. API đồng thời thêm một mục đề xuất vào hội thoại. |
| `POST /api/conversations/{conversationId}/proposals/{proposalId}/decision` | Khách sở hữu | `{ "decision": "accept" }` hoặc `{ "decision": "decline" }` | `200` và đề xuất sau khi hệ thống ghi nhận phản hồi. |

Route khởi tạo hội thoại và payload form tư vấn G3 (loại buổi chụp, ngày, giờ, dịch vụ thêm) cần Vinh chốt để bổ sung vào contract chung. Ví dụ bên dưới bắt đầu từ một hội thoại có sẵn trong seed. [Phần khách · Issue #25](https://github.com/TLXT/gradstudio/issues/25)

## Dữ liệu và kiểm tra đầu vào

| Trường | Kiểu và quy tắc dự kiến |
| --- | --- |
| `conversationId`, `proposalId` | Chuỗi ID do API cấp. Proposal thuộc đúng hội thoại trên URL. |
| `customer` | Object gồm `id` và `name`. |
| `packageId`, `bookingId` | Chuỗi ID hoặc `null` khi chưa xác định. `bookingId` lấy từ booking đã tạo. |
| `activeProposal` | Object đề xuất đang có hiệu lực hoặc `null`. Cả Admin và Khách đọc cùng giá trị. |
| `messages` | Mảng theo thứ tự gửi. Mỗi mục có `id`, `type`, `sender` ({ `id`, `role`, `name` }) và `createdAt`. `type: "text"` có `text`. `type: "proposal"` có `proposalId` để đối chiếu với `activeProposal.id`, cùng `schedule` đọc từ đề xuất gốc để hiển thị lại giờ trong lịch sử chat. Mảng trống dùng `[]`. |
| Tin nhắn `text` | Chuỗi bắt buộc, 1–3.000 ký tự sau khi bỏ khoảng trắng đầu/cuối. Giới hạn 3.000 lấy từ form PA2 làm đề xuất. |
| `schedule` | Object bắt buộc có cả `makeup` và `shoot`. `makeup` là object với `staffId`, `startsAt`, `endsAt` khi có makeup, hoặc `null`. `shoot` là object có `staffId`, `roomId`, `startsAt`, `endsAt`. Các ID tài nguyên phải tồn tại. |
| `startsAt`, `endsAt` | Chuỗi ISO 8601 có độ lệch múi giờ. Mỗi khoảng có giờ bắt đầu trước giờ kết thúc. Bản nháp dùng `+07:00` cho dữ liệu lịch của studio. |
| `decision` | Bắt buộc. Chấp nhận `accept` hoặc `decline`. |

`activeProposal` gồm `id`, `status`, `schedule`, `createdAt` và `decidedAt`. `createdAt`, `updatedAt` và `decidedAt` dùng ISO 8601. `decidedAt` là `null` khi còn chờ.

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

### Request gửi đề xuất

Các ID sau là ví dụ để chốt cùng seed và API kiểm tra lịch. Lịch hợp lệ của story là ngày **24/10/2026**, makeup với **Mai 13:00–14:00** và chụp với **Tuấn 14:00–16:00 tại Phòng B**.

```json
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

`201` trả một object đề xuất có cấu trúc như `activeProposal` bên dưới, với `status: "pending"` và `decidedAt: null`. Nếu khung chụp **09:00** cần makeup trong giờ Mai bận **08:00–12:00**, API trả `409` và lý do tài nguyên bị trùng. Giữ nguyên hội thoại và đề xuất hiệu lực trước đó.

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

### Response chi tiết sau khi Linh đồng ý

```json
{
  "id": "conv-linh-01",
  "customer": { "id": "customer-linh", "name": "Nguyễn Thùy Linh" },
  "packageId": "graduation-premium",
  "status": "confirmed",
  "bookingId": null,
  "updatedAt": "2026-10-23T15:05:00+07:00",
  "activeProposal": {
    "id": "proposal-02",
    "status": "accepted",
    "createdAt": "2026-10-23T15:00:00+07:00",
    "decidedAt": "2026-10-23T15:05:00+07:00",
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
      "id": "msg-01",
      "type": "text",
      "sender": { "id": "customer-linh", "role": "customer", "name": "Linh" },
      "text": "Dạ gói tốt nghiệp có makeup còn lịch lúc 09:00 ngày 24/10 không ạ?",
      "createdAt": "2026-10-23T14:55:00+07:00"
    },
    {
      "id": "msg-02",
      "type": "proposal",
      "sender": { "id": "admin-thao", "role": "admin", "name": "Thảo" },
      "proposalId": "proposal-02",
      "createdAt": "2026-10-23T15:00:00+07:00",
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

## Lỗi và ca kiểm tra theo thứ tự

| HTTP | Trường hợp |
| --- | --- |
| `400` | Body/field sai hoặc thiếu, giá trị `status` hoặc `decision` ngoài enum, `text` rỗng/quá dài, khoảng giờ sai. Trả lỗi theo trường, ví dụ `text`, `decision` hoặc `schedule.shoot.endsAt`. |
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

Các ca này là ví dụ hợp đồng. Kiểm tra trên mock và định dạng cho checker **NOT RUN**.

## Cần Vinh xem lại và chốt

- [ ] **Endpoint và quyền.** Xác nhận method/path cho danh sách, chi tiết, gửi tin, gửi đề xuất và phản hồi. Chốt enum role, quyền Khách đọc/phản hồi hội thoại của chính mình và cách dùng `403`/`404` theo auth chung.
- [ ] **Mở hội thoại G3.** Chốt endpoint khởi tạo, payload chat/yêu cầu tư vấn và kiểu trường loại buổi chụp, ngày, giờ, dịch vụ thêm. Xác nhận yêu cầu đầu được biểu diễn ở đâu trong chi tiết hội thoại và nguồn `packageId` từ catalogue.
- [ ] **Dữ liệu dùng chung giữa hai màn.** Xác nhận `conversationId`, `proposalId`, `activeProposal`, enum hội thoại, shape tin nhắn và response decision. Review đề xuất một proposal hiệu lực để UI khách nhận biết đúng đề xuất được phản hồi.
- [ ] **Làm mới trạng thái.** Chốt khi nào màn Khách và Admin đọc lại chi tiết hội thoại, nhất là sau khi Linh quyết định hoặc Admin mở lại hội thoại. Nút **Tạo booking** đọc trạng thái đã ghi qua API.
- [ ] **Chuẩn API và ví dụ.** Chốt envelope thành công/lỗi, lỗi theo trường, mã máy đọc được cho xung đột và cấu trúc mảng rỗng. Xác nhận ID seed, thứ tự examples và đưa method/path/role đã chốt vào `docs/api/README.md`.

## Các phần còn cần phối hợp trước baseline

- **Nguyên:** Đối chiếu cấu trúc lịch, ID Mai/Tuấn/Phòng B và quy tắc báo clash với [bản nháp G5](04-schedule.md). Đồng bộ điều kiện create, trả lỗi `409` và cách trả ID booking với `05-bookings.md`.
- **Tân với Nguyên:** Review quy tắc một đề xuất hiệu lực, dữ liệu gắn với booking và thời điểm cập nhật hội thoại `completed` trong luồng nhận ảnh.
- Đối chiếu rubric/final brief PA3 và chuẩn examples của checker trước khi chốt contract. Các tài liệu này chưa tìm thấy trong workspace ở lượt soạn nháp.

## Changes

| Ngày | Thay đổi |
| --- | --- |
| 30/11/2026 | Tạo bản nháp chat, proposal, phản hồi khách và điều kiện tạo booking cho M02. |
| 30/11/2026 | Thêm checklist để Vinh review và dẫn chiếu bản nháp kiểm tra tài nguyên G5. |
| 30/11/2026 | Đồng bộ điều kiện gắn gói và dẫn chiếu bản nháp booking. |
