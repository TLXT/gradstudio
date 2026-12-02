# API GradStudio PA03 — dự thảo sau review P03

## Trạng thái và phạm vi

Ngày 02/12/2026. Owner tổng hợp: Lê Thái Vinh — 24120157, M01/#25;
reviewer: Nguyên. **Dự thảo chờ Nguyên/Tân review, chưa là baseline chung.**
Người dùng đã cho phép đề xuất bảng demo, đồng thời yêu cầu ghi rõ nhóm chưa chốt.
Contract được viết trước mock/consumer; P02 chưa tạo/chạy mock hoặc client.

P03 đã đọc [PR #28](https://github.com/TLXT/gradstudio/pull/28) tại commit `ad1405a4a3bd8a994aa6198415a6468e9e88a2da`,
PR còn mở/chưa merge, cùng [bài Discussion #29](https://github.com/TLXT/gradstudio/discussions/29) và
[bình luận bổ sung của TLXT](https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601). Chưa ghi nhận review GitHub hoặc xác nhận
Nguyên/Tân trên các điểm chung. SHA này là **snapshot đã review**, không phải
baseline được nhóm duyệt. PR/contract Tân: **chưa có link; CHƯA ĐỦ DỮ LIỆU**.

Auth/catalogue có tại checkout; index thêm 18 endpoint M02 đã đối chiếu contract
và registration trong PR. Resource docs M02 vẫn ở PR chưa merge, không được coi
là file local hoặc endpoint đã chạy. Không thêm endpoint payments/jobs/gallery
chỉ vì Discussion mới đề xuất chúng. Findings và việc owner cần sửa ở
[handoff P03](../handoffs/vinh.md#pa3-m01-p03).

## Quy ước request và response

- Base path: `/api`. Frontend chỉ gọi đường dẫn tương đối, ví dụ `/api/catalogue`.
  Cổng mock dự kiến 3001; Vite dev/preview sẽ proxy `/api`, chưa triển khai ở P02.
- JSON UTF-8. POST login gửi `Content-Type: application/json` (chấp nhận tham số
  `charset=utf-8`). Response JSON có `Content-Type: application/json; charset=utf-8`.
  Response API không cache (`Cache-Control: no-store`) để Retry đọc đúng mode/state.
- Request có đăng nhập gửi `Authorization: Bearer <token>`. Token là opaque string:
  frontend không tách token để đoán role/user; lấy user từ response login hoặc `/auth/me`.
  Public catalogue không yêu cầu và không kiểm Bearer, kể cả header không hợp lệ;
  không được đẩy visitor sang sign-in khi đọc G1.
- Riêng login/me/catalogue không có path/query filters hoặc pagination. GET không
  có body. Query không hỗ trợ trả 400 với key `query.<tên>` trong fieldErrors;
  GET có body trả 400 với key `body`. Body login không nhận trường ngoài schema.
  Message của query lạ là `Tham số <tên> không được hỗ trợ.`; body GET là
  `GET không chấp nhận body.`. Cùng fieldErrors object, không thêm endpoint lọc ngầm.
- Độ dài chuỗi auth/catalogue M01 tính theo Unicode code points; M02 dùng .length
  trong code, đơn vị chung còn cần owner xác nhận. Email trim + lowercase trước validate
  và so khớp. Password giữ nguyên từng ký tự, không trim/lowercase. Không nhận role
  hoặc user ID do client tự khai để cấp quyền.
- ID là string ổn định, không phải chỉ số mảng. Giá là số nguyên VND, không số thực
  tiền tệ. Giá/thông số `null` nghĩa chưa có dữ liệu/báo giá sau; không hiểu là 0
  hoặc không giới hạn. Field/enum/ID đang đề xuất phải review trước consumer.
- Success trả đúng shape resource mô tả, không có error envelope. Không trả password.
  Chưa có API refresh token, revoke/logout hoặc register trong M01. Admin/settings
  thuộc M02, đang ở PR chưa merge. Logout xóa token/user/context/storage của client,
  không gọi endpoint tự đoán.

## Một cấu trúc lỗi chung

Mọi response lỗi dùng một envelope với ba trường bắt buộc `code`, `message`,
`fieldErrors`; thêm `conflicts` khi lỗi có thông tin xung đột lịch. Auth/catalogue
không tự thêm conflicts rỗng vào examples đang có. Đây là điều chỉnh draft P03,
chưa khẳng định core hoặc serializer đã được viết:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu không hợp lệ.",
    "fieldErrors": {"email": "Vui lòng nhập email."}
  }
}
```

| Field | Kiểu và quy tắc |
| --- | --- |
| `error.code` | String máy đọc, theo bảng dưới. |
| `error.message` | String tiếng Việt hiện cho người dùng; không stack trace/credentials. |
| `error.fieldErrors` | Object key trường → một string/trường. Luôn có, mặc định `{}`. Giữ cả key lồng như `message.request.shootTypeId`, `schedule.shoot.endsAt`. M02 UI cần fieldErrors, không đổi thành fields. |
| `error.conflicts` | Array tùy chọn; giữ khi M02Error có conflicts, kể cả `[]` do mode. Mỗi item gồm resourceType (`staff`, `room`, `studio`), resourceId, startsAt, endsAt, reason theo code schedule. Không bỏ message/reason khi empty mode làm list rỗng. |

Các trường hợp chưa áp dụng ở endpoint P02 vẫn có mã chung để Nguyên/Tân review
cho resource của họ. Đây không phải tuyên bố đã có các endpoint tương ứng.

| HTTP | `error.code` | Khi dùng |
| --- | --- | --- |
| 200 | Không có error | Đọc dữ liệu, login hoặc mutation thành công. |
| 201 | Không có error | Tạo hội thoại/tin/proposal/booking/Admin theo resource M02. |
| 400 | `VALIDATION_ERROR` | Thiếu/sai kiểu/giới hạn/trường dư/query/body không hỗ trợ, có lỗi từng trường. |
| 400 | `INVALID_JSON` | Body không parse được JSON, fieldErrors `{}`. |
| 401 | `INVALID_CREDENTIALS` | Login sai email/password hợp lệ về cấu trúc; không tiết lộ trường nào sai. |
| 401 | `UNAUTHENTICATED` | Protected request thiếu/sai token hoặc token không còn trỏ tới user tồn tại. |
| 403 | `FORBIDDEN` | Sai role. M02 dùng 404 cho Customer đọc entity của người khác; không tự đổi thành 403. |
| 404 | `NOT_FOUND` | Path/entity không tồn tại hoặc entity ngoài ownership theo resource M02. |
| 405 | `METHOD_NOT_ALLOWED` | Path có thật nhưng method không hỗ trợ, kèm header Allow theo endpoint. |
| 409 | `CONFLICT` (draft M01) | State conflict; 409 có conflicts cần chốt dùng CONFLICT hay RESOURCE_CONFLICT với Nguyên/Tân. Handler M02 chưa cấp machine code. Không áp dụng cho ba endpoint M01. |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | POST login không dùng application/json. |
| 500 | `INTERNAL_ERROR` | Lỗi server nội bộ; fieldErrors `{}`, không báo thành công. |
| 500 | `MOCK_ERROR` | MOCK_MODE=error, mọi API request trừ POST login; message `Server giả đang ở chế độ lỗi.`, fieldErrors `{}`. |
| 503 | Tên code chờ xác nhận | M02 thiếu planBookingWork khi thao tác booking đã giữ slot. Giữ status/message, không giả thành công; Vinh/Nguyên phải chốt code trước baseline. |

403/404/409/405/415/500/503 dùng ba keys bắt buộc và conflicts tùy trường hợp. Các message
không gắn trường được đặc tả theo resource; ví dụ `Bạn không có quyền thực hiện thao tác này.`,
`Không tìm thấy dữ liệu.`, `Dữ liệu đã thay đổi, vui lòng tải lại.`,
`Phương thức không được hỗ trợ.`, `Chỉ chấp nhận application/json.`,
`Không thể xử lý yêu cầu. Vui lòng thử lại.`; các message này là nội dung draft.
Resource chỉ khai báo lỗi thực sự áp dụng; không thêm lỗi quyền giả cho public catalogue.

## Endpoint đăng ký trên nhánh test

| Method | Path | Roles | Resource / nguồn | Trạng thái |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/login` | Public | [01-auth.md](01-auth.md#login) | M01 · đã đăng ký trên nhánh test |
| GET | `/api/auth/me` | customer, admin, staff, superadmin | [01-auth.md](01-auth.md#me) | M01 · đã đăng ký trên nhánh test |
| GET | `/api/catalogue` | Public | [02-catalogue.md](02-catalogue.md#catalogue) | M01 · đã đăng ký trên nhánh test |
| GET | `/api/conversations` | admin, customer (chỉ hội thoại mình) | [docs/api/03-chat.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md); [mock/handlers/chat.mjs:154](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L154) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/conversations` | customer | [docs/api/03-chat.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md); [mock/handlers/chat.mjs:155](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L155) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/conversations/{conversationId}` | admin, customer sở hữu | [docs/api/03-chat.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md); [mock/handlers/chat.mjs:156](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L156) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/conversations/{conversationId}/messages` | admin, customer sở hữu | [docs/api/03-chat.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md); [mock/handlers/chat.mjs:160](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L160) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/conversations/{conversationId}/proposals` | admin | [docs/api/03-chat.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md); [mock/handlers/chat.mjs:161](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L161) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/conversations/{conversationId}/proposals/{proposalId}/decision` | customer sở hữu | [docs/api/03-chat.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md); [mock/handlers/chat.mjs:162](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L162) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/schedule/resources` | admin; query date bắt buộc | [docs/api/04-schedule.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/04-schedule.md); [mock/handlers/schedule.mjs:203](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/schedule.mjs#L203) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/schedule/check` | admin | [docs/api/04-schedule.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/04-schedule.md); [mock/handlers/schedule.mjs:204](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/schedule.mjs#L204) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/bookings` | admin, customer (chỉ booking mình) | [docs/api/05-bookings.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/05-bookings.md); [mock/handlers/bookings.mjs:89](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/bookings.mjs#L89) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/bookings/{bookingId}` | admin, customer sở hữu | [docs/api/05-bookings.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/05-bookings.md); [mock/handlers/bookings.mjs:90](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/bookings.mjs#L90) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/bookings` | admin | [docs/api/05-bookings.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/05-bookings.md); [mock/handlers/bookings.mjs:91](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/bookings.mjs#L91) | M02 · đã đăng ký trên nhánh test |
| PATCH | `/api/bookings/{bookingId}/schedule` | admin | [docs/api/05-bookings.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/05-bookings.md); [mock/handlers/bookings.mjs:92](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/bookings.mjs#L92) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/bookings/{bookingId}/cancel` | admin | [docs/api/05-bookings.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/05-bookings.md); [mock/handlers/bookings.mjs:93](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/bookings.mjs#L93) | M02 · đã đăng ký trên nhánh test |
| PATCH | `/api/bookings/{bookingId}/final-link` | admin | [docs/api/05-bookings.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/05-bookings.md); [mock/handlers/bookings.mjs:94](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/bookings.mjs#L94) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/admins` | superadmin | [docs/api/10-admins.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/10-admins.md); [mock/handlers/admins.mjs:31](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/admins.mjs#L31) | M02 · đã đăng ký trên nhánh test |
| POST | `/api/admins` | superadmin | [docs/api/10-admins.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/10-admins.md); [mock/handlers/admins.mjs:35](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/admins.mjs#L35) | M02 · đã đăng ký trên nhánh test |
| GET | `/api/settings` | superadmin | [docs/api/11-settings.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/11-settings.md); [mock/handlers/settings.mjs:33](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/settings.mjs#L33) | M02 · đã đăng ký trên nhánh test |
| PUT | `/api/settings` | superadmin | [docs/api/11-settings.md](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/11-settings.md); [mock/handlers/settings.mjs:37](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/settings.mjs#L37) | M02 · đã đăng ký trên nhánh test |

| POST | `/api/bookings/{bookingId}/payments` | customer | [06-payments.md](06-payments.md) | Đã đăng ký trên nhánh test |
| GET | `/api/payments/{paymentId}` | customer | [06-payments.md](06-payments.md) | Đã đăng ký trên nhánh test |
| POST | `/api/payments/{paymentId}/test-result` | customer | [06-payments.md](06-payments.md) | Đã đăng ký trên nhánh test |
| GET | `/api/me/reminders` | customer | [07-reminders.md](07-reminders.md) | Đã đăng ký trên nhánh test |
| GET | `/api/me/jobs` | staff | [08-jobs.md](08-jobs.md) | Đã đăng ký trên nhánh test |
| GET | `/api/jobs/{jobId}` | staff | [08-jobs.md](08-jobs.md) | Đã đăng ký trên nhánh test |
| PATCH | `/api/jobs/{jobId}` | staff | [08-jobs.md](08-jobs.md) | Đã đăng ký trên nhánh test |
| POST | `/api/jobs/{jobId}/previews` | staff | [08-jobs.md](08-jobs.md) | Đã đăng ký trên nhánh test |
| GET | `/api/bookings/{bookingId}/gallery` | customer | [09-gallery.md](09-gallery.md) | Đã đăng ký trên nhánh test |
| PUT | `/api/bookings/{bookingId}/gallery/selection` | customer | [09-gallery.md](09-gallery.md) | Đã đăng ký trên nhánh test |
| POST | `/api/bookings/{bookingId}/receive` | customer | [09-gallery.md](09-gallery.md) | Đã đăng ký trên nhánh test |

Bảng gồm 32 method/path của M01, M02 và M03.

## Demo accounts và trạng thái xác nhận

[FRONTEND.md / Demo accounts](../../FRONTEND.md#demo-accounts) là bảng credentials
để checker đọc. ID/tên/role cũng ghi trong [auth](01-auth.md#demo-accounts).
Năm accounts đề xuất theo rubric: linh/customer, thao/admin, mai/staff,
tuan/staff, superadmin/superadmin. Tài khoản demo được nạp từ `mock/data/users.json` trên nhánh test. Khi review đổi credentials/ID phải sửa cả hai bảng
và examples trước mock/consumer; sau đó handler G11 dùng chung user store.

## Thứ tự examples và kiểm tra

README không có executable http examples. Thứ tự đích sau review/merge là
README → 01-auth → 02-catalogue → 03-chat → 04-schedule → 05-bookings →
06-payments → 07-reminders → 08-jobs → 09-gallery → 10-admins → 11-settings.
Checker đọc theo tên A–Z và từ trên xuống trên **một mock normal mới**, không
restart giữa files. 06–09 có fixture riêng; kết quả checker tích hợp ghi trong biên bản kiểm thử.

03 của PR từ chối proposal-01, tạo proposal-02 rồi accept proposal-02; ca trả lời
proposal-01 đã bị thay mong đợi 409, không phải chấp nhận hai quyết định cho một
proposal. 05 tạo GS-1024 trước 06–09; GS-1026 đổi rồi hủy và GS-1027 lưu link dùng
fixtures riêng, không lấy GS-1024 làm ca hủy. Không seed sẵn GS-1024.
Ca balance ở 06 dùng GS-1031, ca receive ở 09 dùng GS-1032. GS-1026/GS-1027 tiếp tục dành cho M02. Seed đó phải có owner truy cập được và
đúng điều kiện selection/payment/edit, không dùng query để bỏ qua trạng thái.

Mỗi ví dụ request/answer được fenced `http` và body request là JSON đầy đủ,
không dùng `…`. Protected example dùng `{{token:linh}}` từ Demo accounts.
Error-mode response và mô tả schema dùng fence `json` để không đưa ca 500 do
mode vào lượt checker normal. Các endpoint local có example ở resource local; examples M02 được đọc ở snapshot PR.
Các example paths sai method/không tồn tại không thêm thành executable request
ngoài index; ca lỗi chung kiểm riêng khi có mock.

Đã đọc 11 cặp M01 và 30 cặp M02 trên tài liệu; chưa chạy HTTP. Bản checker trong
PR giống byte file đề gốc, SHA-256 `d232d042c293bb1c006d005d2bdac6ff32d30c48895128c4ddf6b3e65bb37658`.
Kết quả kiểm M02 do Nguyên ghi là evidence fixture của PR, không phải kết quả
tự chạy của Vinh hoặc kiểm tích hợp. HTTP/checker tích hợp: **NOT RUN**.
Baseline cả ba gói: **CHƯA ĐỦ DỮ LIỆU**; contract phải commit/review trước consumer.

## Chế độ mock cần tuân thủ sau này

- normal khoảng 150 ms; slow khoảng 2 giây.
- error: mọi request trừ POST `/api/auth/login` trả 500 `MOCK_ERROR` theo envelope;
  sign-in vẫn validate/cấp token bình thường. Test quyền/validation ở normal mode.
- empty: mọi mảng response là `[]`, kể cả `services[].packages`, features,
  includedExtraIds, processSteps; single-object vẫn là object. Catalogue vẫn có
  `studio`, services/shootTypes/extras/photos/reviews thành `[]`; auth response không có arrays.
- Token demo phải còn hợp lệ sau restart; business state RAM reset về seed.
  Không dùng session map chỉ tồn tại từ lần login để quyết định token hợp lệ.

## Cần Nguyên/Tân xác nhận

- Error envelope/fieldErrors, quy tắc auth, user IDs/role và credentials đề xuất.
- Nguyên: chat/proposals tham chiếu customer/user IDs, Admin G11 dùng chung
  store; booking-transitions liên kết service/package/extra IDs và snapshot giá.
- Tân: đọc cùng IDs/giá; makeup đã có trong Premium không tính phí hai lần;
  catalogue không giữ slot, không tự tính deposit hoặc chuyển booking status.
- Metadata local và tên đích asset; schema route/handler exports và thứ tự docs
  resource các gói còn lại sẽ chốt ở P03, không được tự suy từ P02.

## Serializer và API client — yêu cầu dự thảo P03

Discussion bài gốc dùng `fields` làm ví dụ; [bình luận cụ thể hơn](https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601)
và [mock/lib/m02-request.mjs:1](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/m02-request.mjs#L1-L17) dùng `fieldErrors`/`conflicts`.
Draft Vinh giữ fieldErrors, bổ sung conflicts; không tạo hai tên trường chuẩn
song song. M02Error chưa có code nên mapping machine code từ status phải được
Vinh/Nguyên review; đặc biệt 409 schedule và 503 dependency, không giả đã chốt.

Core tương lai giữ `status`, `message`, `fieldErrors` và `conflicts` từ exception,
bọc vào `error`; không serialize Error bằng JSON.stringify trực tiếp. API client
unpack payload.error rồi ném object lỗi mà M02 đọc được ở error.fieldErrors/
error.conflicts hoặc error.body.fieldErrors/conflicts. Không để metadata mắc
ở error.body.error vì [client/src/features/m02/state.js:71](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/client/src/features/m02/state.js#L71-L80) không đọc tầng đó.
Success M02 là array/object trực tiếp, không tự áp wrapper data mới.

503 là điểm thiếu tích hợp có thật trong helper, không được đổi thành 200;
empty mode không đổi `available:false` thành true hoặc xóa message để mở nút.

## Catalogue và shared state

Checkpoint INDEX-PA02-C1 (02/12/2026): [catalogue](02-catalogue.md) bổ sung
presentation.heroVideo/slides/albums và metadata ảnh/thẻ gói để giữ thiết kế
index PA02 theo yêu cầu trực tiếp Vinh. Method/path/public-role/error/IDs cũ
giữ nguyên. **Chỉ contract mới; mock/seed và consumer chưa cập nhật.** Chờ Vinh
commit contract trước lượt mock riêng, rồi commitmock trước frontend; không
nhận schema mới đã được HTTP/checker kiểm. Không sửa resource M02/M03.

API catalogue vẫn trả services/packages lồng nhau cho G1, nhưng core/seed cần
một catalogue chuẩn hóa có `packages`, `shootTypes`, `extras` như M02 đã dùng.
Xem [mapping trong catalogue](02-catalogue.md#p03-shared-catalogue). Đó là một
nguồn state; API chỉ project/ghép dữ liệu từ nguồn đó, không thêm store riêng.
Auth/G11 dùng state.users, booking/payments/jobs/gallery cùng aggregate M02.

Thời gian schedule là ISO 8601 có timezone; G3 preferredDate/preferredTime là
hai trường ngày/giờ studio theo contract chat, không gửi thay cho schedule ISO.
Quy tắc đo độ dài M01 bằng Unicode code points chưa khớp `.length` UTF-16 ở M02;
owner phải chốt đơn vị cho text/form trước consumer, xem finding P03-09.

## Changes

| Ngày Việt Nam | Người | Nội dung và lý do |
| --- | --- | --- |
| 02/12/2026 | Vinh — M01/P02 | Tạo index draft chỉ auth/catalogue, /api/Bearer/error shape và thứ tự examples; ghi accounts là đề xuất được người dùng cho phép, chưa nhóm chốt. Chưa mock/consumer/HTTP checks. |
| 02/12/2026 | Vinh — M01/P03 | Review https://github.com/TLXT/gradstudio/pull/28 tại ad1405a4a3bd8a994aa6198415a6468e9e88a2da và https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601; thêm inventory 18 endpoint M02 chưa merge, draft conflicts/serializer/state/example-order, giữ các quyết định auth/error còn thiếu. Chưa baseline ba gói; không đổi resource M02/M03 hoặc chạy HTTP. |
| 02/12/2026 | Vinh — M01/P04 | Triển khai core/config/modes/state theo contract mốc 091f4a131e5c0ecb0a31db51659adb8c327fd0d6; chỉ ghi dấu vết mock/checks, không đổi endpoint/schema/example. Dùng mốc tạm theo ủy quyền tự quyết trước, chưa ghi nhận đồng đội duyệt; M02/M03 chưa checkout. Xem checks/pa3/vinh/p04-report.md và handoff P04. |
| 02/12/2026 | Vinh — M01/INDEX-PA02-C1 | Ghi trạng thái contract presentation catalogue mới, giữ một GET/public/error/IDs; không thêm endpoint hoặc sửa resource peer. Theo message trực tiếp Vinh và khảo sát index@2fdd9f63d97dffef3c7d9d1b58b08afbc2d1a993; chờ commit trước mock/consumer. |
| 02/12/2026 | Vinh — M01/INDEX-PA02-M2 | Triển khai seed/projection catalogue presentation đúng contract đã commit61b508617b5d5102b662293050bfb77acaad2657;27ảnh tổng(24thêm),video/slides/albums. Chỉ dấu vết mock, không đổi endpoint/schema/example/IDs/gía/quota. HTTP7ca+unitnested1ca,checker9auth/2catalogue đạt; core/auth/users/modes giữ nguyên, frontend/peer NOT RUN. Xem checks/pa3/vinh/index-pa02-mock/report.md và handoff M2. |


**Tích hợp PA3:** M01/M02 giữ trường lỗi `error.fieldErrors`. Các ví dụ đã commit của M03 dùng `error.fields` cho lỗi theo trường. API client đọc cả hai dạng, giữ `conflicts` khi có.
