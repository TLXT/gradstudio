# Auth — M01 / P02

Owner: Vinh — 24120157. Ngày 02/12/2026. **Draft chờ review; chưa baseline.**
Theo [quy ước chung](README.md); chưa có mock/client. Request/response bên dưới
là contract đề xuất có thể dùng khi mock được triển khai đúng tài liệu, không phải
kết quả đã gửi thành công. Cả bảng demo và schema đều chưa được Nguyên/Tân chốt.

<a id="demo-accounts"></a>

## Năm tài khoản demo đề xuất

Người dùng cho phép đề xuất qua phản hồi làm rõ P02. Role/name-in-examples
theo rubric; ID/email/password do assistant đề xuất, không phải dữ liệu nhóm đã cung cấp.
Tên là tên hiển thị, không suy ra họ tên pháp lý của nhân vật. Password chỉ cho
demo local PA03, không dùng tài khoản thật hoặc bí mật thật.

| Name in examples | ID | Name | Role | E-mail | Password |
| --- | --- | --- | --- | --- | --- |
| linh | u-linh | Linh | customer | linh@gradstudio.test | linh-demo |
| thao | u-thao | Thảo | admin | thao@gradstudio.test | thao-demo |
| mai | u-mai | Mai | staff | mai@gradstudio.test | mai-demo |
| tuan | u-tuan | Tuấn | staff | tuan@gradstudio.test | tuan-demo |
| superadmin | u-superadmin | Superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

Reviewer cần xác nhận bảng này cùng [Demo accounts ở FRONTEND](../../FRONTEND.md#demo-accounts).
Mai/Tuấn là hai account staff riêng. G11 của Nguyên dùng cùng users store,
không thêm bảng accounts/admins tách khỏi auth. `u-superadmin` không thuộc phạm vi
viết frontend G11 của Vinh; M01 chỉ cung cấp đăng nhập/nền dùng chung.

## User và token

| Field success `user` | Kiểu / giới hạn |
| --- | --- |
| `id` | String 1–64 ký tự, ổn định trong seed; dự kiến IDs trong bảng demo. |
| `name` | String 1–100 ký tự, tên hiển thị. |
| `email` | String 1–254 ký tự, trim/lowercase, định dạng email, duy nhất trong store. |
| `role` | Một trong `customer`, `admin`, `staff`, `superadmin`. |

Token success là string không rỗng. Đề xuất token mock `token-<user.id>`;
ví dụ Linh nhận `token-u-linh`. Server chỉ chấp nhận token khớp user hiện có
trong store chung; client không tự phát hành token. Mock không có expiry/refresh.
Token của năm seed accounts vẫn dùng được sau restart, không cần login lại để
khởi tạo session RAM. Business state reset về seed; token của account chỉ mới
tạo trong RAM không còn user sau restart sẽ 401. PA04 có thể thay token thật
mà frontend vẫn coi token là opaque; cơ chế thực tế PA04 sẽ được đặc tả riêng.

<a id="login"></a>

## POST /api/auth/login

- Roles: public; visitor hoặc người đã đăng nhập. Không cần Bearer và không dựa
  vào Bearer để lựa chọn account đăng nhập. Endpoint không nhận `role`/`userId`.
- Path params: không. Query: không. Body JSON object theo bảng.
- Thành công: 200, `{ "token": string, "user": User }`, đúng user/role từ store.
  Không password, không `fieldErrors` trong success. Mọi role dùng cùng endpoint.

| Body field | Kiểu | Bắt buộc | Giới hạn |
| --- | --- | --- | --- |
| `email` | string | Có | Trim/lowercase; 1–254 Unicode code points, định dạng email. |
| `password` | string | Có | 1–128 Unicode code points, giữ nguyên cả khoảng trắng, không trim. |

Validate cấu trúc trước so credentials. `{}` trả cả lỗi email và password.
Trường dư trả VALIDATION_ERROR tại key trường dư. JSON array/null/scalar không
phải body object: 400, key `body`. Không tự đổi login email sai thành account mặc định.

Validation thu thập tất cả trường lỗi, mỗi trường một message theo thứ tự:
kiểu → bắt buộc/độ dài → định dạng. Trường thiếu dùng message bắt buộc;
JSON không parse được dùng INVALID_JSON trước bước validation.

| Trường và điều kiện | Message trong fieldErrors |
| --- | --- |
| email thiếu hoặc sau trim rỗng | `Vui lòng nhập email.` |
| email không phải string | `Email phải là chuỗi.` |
| email quá 254 ký tự | `Email không được vượt quá 254 ký tự.` |
| email sai định dạng | `Email không hợp lệ.` |
| password thiếu hoặc rỗng | `Vui lòng nhập mật khẩu.` |
| password không phải string | `Mật khẩu phải là chuỗi.` |
| password quá 128 ký tự | `Mật khẩu không được vượt quá 128 ký tự.` |
| body parse được nhưng là null/array/scalar | key body: `Body phải là object JSON.` |
| trường body dư | key tên trường: `Trường không được hỗ trợ.` |

Email hợp lệ trong draft phải có đúng một `@`, local part không rỗng, domain
có ít nhất một dấu chấm giữa các nhãn không rỗng, không chứa whitespace.
Không kiểm DNS hoặc email thật; cần Nguyên/Tân review cùng quy tắc auth chung.

| HTTP / code | Áp dụng và payload lỗi |
| --- | --- |
| 400 / VALIDATION_ERROR | Field errors theo từng trường. Thiếu email: `Vui lòng nhập email.`; email sai định dạng: `Email không hợp lệ.`; thiếu password: `Vui lòng nhập mật khẩu.`; vượt limit hoặc sai kiểu có message ở key đó. `error.message` là `Dữ liệu không hợp lệ.` |
| 400 / INVALID_JSON | `{"error":{"code":"INVALID_JSON","message":"Nội dung JSON không hợp lệ.","fieldErrors":{}}}`. |
| 401 / INVALID_CREDENTIALS | Message `Email hoặc mật khẩu không đúng.`, fieldErrors `{}`. |
| 415 / UNSUPPORTED_MEDIA_TYPE | Message `Chỉ chấp nhận application/json.`, fieldErrors `{}`. |
| 500 / INTERNAL_ERROR | Message `Không thể xử lý yêu cầu. Vui lòng thử lại.`, fieldErrors `{}`. Error mode không ép login trả 500. |

403 không áp dụng (mọi role được login); 404 không áp dụng cho endpoint cố định
đúng path; 409 không áp dụng vì login không tạo account hoặc mutation nghiệp vụ.
404 sai path và 405 sai method là lỗi HTTP chung trong README; Allow: POST.

### Ví dụ login năm tài khoản thuộc bốn role theo bảng đề xuất

Chạy lần lượt trên normal mock sau khi implementation có; đây không là bằng
chứng kiểm thử. Mật khẩu được ghi công khai vì chỉ là account demo đã đề xuất.

#### linh — customer

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "linh@gradstudio.test",
  "password": "linh-demo"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "token": "token-u-linh",
  "user": {
    "id": "u-linh",
    "name": "Linh",
    "email": "linh@gradstudio.test",
    "role": "customer"
  }
}
```

#### thao — admin

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "thao@gradstudio.test",
  "password": "thao-demo"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "token": "token-u-thao",
  "user": {
    "id": "u-thao",
    "name": "Thảo",
    "email": "thao@gradstudio.test",
    "role": "admin"
  }
}
```

#### mai — staff

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "mai@gradstudio.test",
  "password": "mai-demo"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "token": "token-u-mai",
  "user": {
    "id": "u-mai",
    "name": "Mai",
    "email": "mai@gradstudio.test",
    "role": "staff"
  }
}
```

#### tuan — staff

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "tuan@gradstudio.test",
  "password": "tuan-demo"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "token": "token-u-tuan",
  "user": {
    "id": "u-tuan",
    "name": "Tuấn",
    "email": "tuan@gradstudio.test",
    "role": "staff"
  }
}
```

#### superadmin — superadmin

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "superadmin@gradstudio.test",
  "password": "superadmin-demo"
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "token": "token-u-superadmin",
  "user": {
    "id": "u-superadmin",
    "name": "Superadmin",
    "email": "superadmin@gradstudio.test",
    "role": "superadmin"
  }
}
```

### Ví dụ thiếu dữ liệu — 400 từng trường

```http
POST /api/auth/login
Content-Type: application/json

{}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu không hợp lệ.",
    "fieldErrors": {
      "email": "Vui lòng nhập email.",
      "password": "Vui lòng nhập mật khẩu."
    }
  }
}
```

### Ví dụ credentials sai — 401

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "linh@gradstudio.test",
  "password": "not-the-demo-password"
}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Email hoặc mật khẩu không đúng.",
    "fieldErrors": {}
  }
}
```

<a id="me"></a>

## GET /api/auth/me

- Roles: customer/admin/staff/superadmin đã xác thực. Header Bearer bắt buộc.
- Path/query params: không; body: không. Token là credential duy nhất.
- Success 200: `{ "user": User }`, cùng User schema với login, không trả lại
  token hoặc password. Reload đọc lại user/role từ API, không tin role trong URL.
- Lỗi 400 VALIDATION_ERROR nếu có query/body không hỗ trợ; fieldErrors theo
  quy ước chung. 401 UNAUTHENTICATED cho thiếu/malformed/không nhận token hoặc
  user không còn tồn tại; message `Vui lòng đăng nhập.`, fieldErrors `{}`.
  500 INTERNAL_ERROR/MOCK_ERROR theo README. 403 không áp dụng vì cả bốn
  roles được đọc chính mình; không được đọc người khác qua query `userId`.
  404 resource/409 không áp dụng; sai path/method theo lỗi chung, Allow: GET.

### Ví dụ user hiện tại — 200

```http
GET /api/auth/me
Authorization: Bearer {{token:linh}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "user": {
    "id": "u-linh",
    "name": "Linh",
    "email": "linh@gradstudio.test",
    "role": "customer"
  }
}
```

### Ví dụ thiếu Bearer — 401

```http
GET /api/auth/me
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Vui lòng đăng nhập.",
    "fieldErrors": {}
  }
}
```

## Logout và phân quyền phía client

Chưa có logout/revoke endpoint. Client xóa token/user và dữ liệu phiên cũ,
điều hướng bằng Router; sau logout Back không hiển thị dữ liệu protected cũ.
Một AuthContext/hook và API client gắn Bearer dùng chung; role guard dựa user
được API trả về. Các endpoints của gói khác phải kiểm token/role/ownership ở mock
theo contract của owner, không chỉ tin route guard trên UI.

## Chế độ mock và checks sau khi triển khai

- normal/slow: cấu trúc và user không đổi; loading theo độ trễ chung.
- error: login vẫn hoạt động; `/me` trả 500 MOCK_ERROR, không được client coi
  đó là 401 rồi xóa token. Restart normal và Retry đọc lại user bằng token cũ.
- empty: login/me không có arrays nên không đổi success shape.
- Kiểm năm account, sai credential, invalid body, Bearer thiếu/sai, user qua
  restart và shared users/G11: **NOT RUN**, P02 chưa có mock/consumer.

## Cần chốt trước baseline

Credentials/IDs/names, token mock và error shape đang là draft. Nguyên xác nhận
users store/G11 và role/ownership resource; Tân xác nhận user IDs liên kết staff
jobs. Không tự cài auth library, thêm account/role hoặc phát sinh endpoint mới.

## Changes

| Ngày Việt Nam | Người | Nội dung và lý do |
| --- | --- | --- |
| 02/12/2026 | Vinh — M01/P02 | Tạo draft login/me, User/token/error/examples và bảng 5 demo accounts theo quyền đề xuất người dùng đã cho. Chưa nhóm chốt; chưa mock/HTTP checks/consumer. |
