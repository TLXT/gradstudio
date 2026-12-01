# API GradStudio PA03 — bản nháp M01/P02

## Trạng thái và phạm vi

Ngày 02/12/2026. Owner tổng hợp: Lê Thái Vinh — 24120157, M01/#25;
reviewer: Nguyên. **Dự thảo chờ Nguyên/Tân review, chưa là baseline chung.**
Người dùng đã cho phép đề xuất bảng demo, đồng thời yêu cầu ghi rõ nhóm chưa chốt.
Contract được viết trước mock/consumer; P02 chưa tạo/chạy mock hoặc client.

Index này chỉ có auth/catalogue được mô tả trong P02. Chat/proposals/booking
transitions/G11 chờ Nguyên, payments/jobs/gallery chờ Tân bàn giao. Không suy
ra endpoint còn thiếu và không mở rộng quyền sở hữu theo cách chia issue cũ.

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
- P02 không có path/query filters hoặc pagination cho login/me/catalogue. GET không
  có body. Query không hỗ trợ trả 400 với key `query.<tên>` trong fieldErrors;
  GET có body trả 400 với key `body`. Body login không nhận trường ngoài schema.
  Message của query lạ là `Tham số <tên> không được hỗ trợ.`; body GET là
  `GET không chấp nhận body.`. Cùng fieldErrors object, không thêm endpoint lọc ngầm.
- Độ dài chuỗi tính theo Unicode code points. Email trim + lowercase trước validate
  và so khớp. Password giữ nguyên từng ký tự, không trim/lowercase. Không nhận role
  hoặc user ID do client tự khai để cấp quyền.
- ID là string ổn định, không phải chỉ số mảng. Giá là số nguyên VND, không số thực
  tiền tệ. Giá/thông số `null` nghĩa chưa có dữ liệu/báo giá sau; không hiểu là 0
  hoặc không giới hạn. Field/enum/ID đang đề xuất phải review trước consumer.
- Success trả đúng shape resource mô tả, không có error envelope. Không trả password.
  Chưa có API refresh token, revoke/logout, register, quản lý Admin hoặc settings
  trong P02. Logout xóa token/user/context/storage của client, không gọi endpoint tự đoán.

## Một cấu trúc lỗi chung

Mọi response lỗi có đúng envelope sau, kể cả mock error mode:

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
| `error.fieldErrors` | Object các key trường → một string thông báo/trường. Luôn có; lỗi không gắn được trường dùng `{}`. Không dùng arrays để tránh empty mode xóa thông báo lỗi. |

Các trường hợp chưa áp dụng ở endpoint P02 vẫn có mã chung để Nguyên/Tân review
cho resource của họ. Đây không phải tuyên bố đã có các endpoint tương ứng.

| HTTP | `error.code` | Khi dùng |
| --- | --- | --- |
| 200 | Không có error | Đọc dữ liệu hoặc login thành công. |
| 400 | `VALIDATION_ERROR` | Thiếu/sai kiểu/giới hạn/trường dư/query/body không hỗ trợ, có lỗi từng trường. |
| 400 | `INVALID_JSON` | Body không parse được JSON, fieldErrors `{}`. |
| 401 | `INVALID_CREDENTIALS` | Login sai email/password hợp lệ về cấu trúc; không tiết lộ trường nào sai. |
| 401 | `UNAUTHENTICATED` | Protected request thiếu/sai token hoặc token không còn trỏ tới user tồn tại. |
| 403 | `FORBIDDEN` | Đã xác thực nhưng sai role/ownership ở resource yêu cầu; chưa endpoint P02 nào giới hạn một tập role đã đăng nhập. |
| 404 | `NOT_FOUND` | API path/entity không tồn tại; P02 chỉ có 404 chung cho path không khai báo. |
| 405 | `METHOD_NOT_ALLOWED` | Path có thật nhưng method không hỗ trợ, kèm header Allow theo endpoint. |
| 409 | `CONFLICT` | Xung đột state ở resource có mutation; không áp dụng cho ba endpoint P02. |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | POST login không dùng application/json. |
| 500 | `INTERNAL_ERROR` | Lỗi server nội bộ; fieldErrors `{}`, không báo thành công. |
| 500 | `MOCK_ERROR` | MOCK_MODE=error, mọi API request trừ POST login; message `Server giả đang ở chế độ lỗi.`, fieldErrors `{}`. |

403/404/409/405/415/500 dùng cùng ba keys code/message/fieldErrors. Với lỗi không
gắn trường, message lần lượt có thể là `Bạn không có quyền thực hiện thao tác này.`,
`Không tìm thấy dữ liệu.`, `Dữ liệu đã thay đổi, vui lòng tải lại.`,
`Phương thức không được hỗ trợ.`, `Chỉ chấp nhận application/json.`,
`Không thể xử lý yêu cầu. Vui lòng thử lại.`; các message này là nội dung draft.
Resource chỉ khai báo lỗi thực sự áp dụng; không thêm lỗi quyền giả cho public catalogue.

## Endpoint đã mô tả

| Method | Path | Roles | Resource |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Visitor hoặc mọi role đăng nhập | [01-auth.md](01-auth.md#login) |
| GET | `/api/auth/me` | customer, admin, staff, superadmin | [01-auth.md](01-auth.md#me) |
| GET | `/api/catalogue` | Public, không cần login | [02-catalogue.md](02-catalogue.md#catalogue) |

## Demo accounts và trạng thái xác nhận

[FRONTEND.md / Demo accounts](../../FRONTEND.md#demo-accounts) là bảng credentials
để checker đọc. ID/tên/role cũng ghi trong [auth](01-auth.md#demo-accounts).
Năm accounts đề xuất theo rubric: linh/customer, thao/admin, mai/staff,
tuan/staff, superadmin/superadmin. **Chưa được nhóm chốt**; không gọi là accounts
đã hoạt động hoặc seed đã có. Khi review đổi credentials/ID phải sửa cả hai bảng
và examples trước mock/consumer; sau đó handler G11 dùng chung user store.

## Thứ tự examples và kiểm tra

README này không có executable http examples. Checker đọc README trước, sau đó
`01-auth.md`, `02-catalogue.md` theo tên, mỗi file từ trên xuống, cùng một fresh
normal mock. Auth không mutate state nghiệp vụ, catalogue chỉ đọc, nên P02
không phụ thuộc conversation/booking/payment nào chưa có.

Mỗi ví dụ request/answer được fenced `http` và body request là JSON đầy đủ,
không dùng `…`. Protected example dùng `{{token:linh}}` từ Demo accounts.
Error-mode response và mô tả schema dùng fence `json` để không đưa ca 500 do
mode vào lượt checker normal. Mỗi endpoint trong index có example trong resource.
Các example paths sai method/không tồn tại không thêm thành executable request
ngoài index; ca lỗi chung kiểm riêng khi có mock.

Contract checker/HTTP thực: **NOT RUN**, chưa có mock. Kiểm tĩnh P02 không chứng
minh response tương lai đã đúng. P03 chốt baseline/index/example order cả ba gói;
chỉ sau commit/review contract mới triển khai mock và frontend consumer.

## Chế độ mock cần tuân thủ sau này

- normal khoảng 150 ms; slow khoảng 2 giây.
- error: mọi request trừ POST `/api/auth/login` trả 500 `MOCK_ERROR` theo envelope;
  sign-in vẫn validate/cấp token bình thường. Test quyền/validation ở normal mode.
- empty: mọi mảng response là `[]`, kể cả `services[].packages`, features,
  includedExtraIds, processSteps; single-object vẫn là object. Catalogue vẫn có
  `studio`, services/extras/photos/reviews thành `[]`; auth response không có arrays.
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

## Changes

| Ngày Việt Nam | Người | Nội dung và lý do |
| --- | --- | --- |
| 02/12/2026 | Vinh — M01/P02 | Tạo index draft chỉ auth/catalogue, /api/Bearer/error shape và thứ tự examples; ghi accounts là đề xuất được người dùng cho phép, chưa nhóm chốt. Chưa mock/consumer/HTTP checks. |
