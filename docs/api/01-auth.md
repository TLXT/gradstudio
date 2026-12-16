# Auth — M01 / P03 (draft sau đối chiếu)

Owner: Vinh — 24120157. Ngày 02/12/2026. **Draft chờ review; chưa baseline.**
Theo [quy ước chung](README.md); chưa có mock/client. Request/response bên dưới
là contract đề xuất có thể dùng khi mock được triển khai đúng tài liệu, không phải
kết quả đã gửi thành công. Cả bảng demo và schema đều chưa được Nguyên/Tân chốt.

<a id="demo-accounts"></a>

## Năm tài khoản demo đề xuất

Người dùng cho phép đề xuất qua phản hồi làm rõ P02. Role/name-in-examples
theo rubric. P03 điều chỉnh IDs theo seed/fixture đọc được ở PR #28; email/password
giữ đề xuất P02. Chưa có auth/users seed chính thức của Nguyên để xác minh credentials.
Tên Linh lấy từ conversation seed; tên còn lại là tên hiển thị. Password chỉ cho
demo local PA03, không dùng tài khoản thật hoặc bí mật thật.

| Name in examples | ID | Name | Role | E-mail | Password |
| --- | --- | --- | --- | --- | --- |
| linh | customer-linh | Nguyễn Thùy Linh | customer | linh@gradstudio.test | linh-demo |
| thao | admin-thao | Thảo | admin | thao@gradstudio.test | thao-demo |
| mai | staff-mai | Mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff-tuan | Tuấn | staff | tuan@gradstudio.test | tuan-demo |
| superadmin | user-superadmin | Superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |
| customer2 | customer-2 | Khách hàng 2 | customer | customer2@gradstudio.test | customer2-demo |
| staff3 | staff-3 | Nhân viên 3 | staff | staff3@gradstudio.test | staff3-demo |

Reviewer cần xác nhận bảng này cùng [Demo accounts ở FRONTEND](../../FRONTEND.md#demo-accounts).
Mai/Tuấn là hai account staff riêng. G11 của Nguyên dùng cùng users store,
không thêm bảng accounts/admins tách khỏi auth. `user-superadmin` không thuộc phạm vi
viết frontend G11 của Vinh; M01 chỉ cung cấp đăng nhập/nền dùng chung.

## User và token

| Field success `user` | Kiểu / giới hạn |
| --- | --- |
| `id` | String 1–64 ký tự, ổn định trong seed; dự kiến IDs trong bảng demo. |
| `name` | String 1–100 ký tự, tên hiển thị. |
| `email` | String 1–254 ký tự, trim/lowercase, định dạng email, duy nhất trong store. |
| `role` | Một trong `customer`, `admin`, `staff`, `superadmin`. |

Token success là string không rỗng. Đề xuất token mock `token-<user.id>`;
ví dụ Linh nhận `token-customer-linh`. Server chỉ chấp nhận token khớp user hiện có
trong store chung; client không tự phát hành token. Mock không có expiry/refresh.
Token của năm seed accounts vẫn dùng được sau restart, không cần login lại để
khởi tạo session RAM. Business state reset về seed; token của account chỉ mới
tạo trong RAM không còn user sau restart sẽ 401. PA04 có thể thay token thật
mà frontend vẫn coi token là opaque; cơ chế thực tế PA04 sẽ được đặc tả riêng.

**PA04:** server Express trả JWT ký bằng `JWT_SECRET`, có `exp` không quá 24 giờ,
role lấy từ token. Chuỗi `token-<user.id>` trong các ví dụ bên dưới chỉ là
placeholder; client vẫn coi token là opaque. Token sai chữ ký, `alg: none`,
hết hạn hoặc bị sửa payload nhận 401 `UNAUTHENTICATED`.

**PA04 — định dạng token và phân quyền (chốt cho server):**

- JWT ký HS256 bằng `JWT_SECRET`; payload `{ "sub": <user.id>, "role": <role>, "iat", "exp" }`,
  `exp - iat` không quá 24 giờ. Server chỉ chấp nhận HS256; mọi thuật toán khác (kể cả `none`) bị từ chối.
- Role của request lấy từ token đã xác minh, không từ body, query hay header khác. Body login
  không nhận `role`/`userId` (trường dư → 400). Nếu user trong `sub` không còn tồn tại → 401.
- Protected endpoint thiếu header, sai dạng `Bearer <token>`, token sai chữ ký/hết hạn/bị sửa → 401
  `UNAUTHENTICATED`, message `Vui lòng đăng nhập.`, fieldErrors `{}`. Đúng token nhưng sai role → 403
  `FORBIDDEN`, message `Bạn không có quyền thực hiện thao tác này.`, fieldErrors `{}`.
- Login sai mật khẩu và login email không tồn tại trả đúng cùng một phản hồi 401 `INVALID_CREDENTIALS`
  (cùng message, cùng fieldErrors); không cho biết email có tồn tại hay không.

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
  "token": "token-customer-linh",
  "user": {
    "id": "customer-linh",
    "name": "Nguyễn Thùy Linh",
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
  "token": "token-admin-thao",
  "user": {
    "id": "admin-thao",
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
  "token": "token-staff-mai",
  "user": {
    "id": "staff-mai",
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
  "token": "token-staff-tuan",
  "user": {
    "id": "staff-tuan",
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
  "token": "token-user-superadmin",
  "user": {
    "id": "user-superadmin",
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
    "id": "customer-linh",
    "name": "Nguyễn Thùy Linh",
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

## Đối chiếu P03 — ID đã đọc, credentials chưa được nhóm chốt

Nguồn: [PR #28](https://github.com/TLXT/gradstudio/pull/28) snapshot `ad1405a4a3bd8a994aa6198415a6468e9e88a2da`;
[hướng bổ sung Discussion #29](https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601). PR còn mở/chưa merge, không có review
GitHub được ghi nhận tại lúc đọc. Các ID mới dưới đây là cập nhật draft của Vinh,
không tuyên bố người khác đã đồng ý hoặc users.json đã tồn tại.

| Account | P02 | Draft P03 | Nguồn kiểm chứng |
| --- | --- | --- | --- |
| linh | u-linh | customer-linh | [mock/data/conversations.json:4](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/conversations.json#L4) và [checks/pa3/nguyen/m02-test-fixture.mjs:10](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/m02-test-fixture.mjs#L10) |
| mai | u-mai | staff-mai | [mock/data/availability.json:4](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/availability.json#L4) và [mock/data/bookings.json:11](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/bookings.json#L11) |
| tuan | u-tuan | staff-tuan | [mock/data/availability.json:16](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/availability.json#L16) và [mock/data/bookings.json:16](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/bookings.json#L16) |
| thao | u-thao | admin-thao | [checks/pa3/nguyen/m02-test-fixture.mjs:9](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/m02-test-fixture.mjs#L9); chỉ fixture, chờ seed auth chung |
| superadmin | u-superadmin | user-superadmin | [checks/pa3/nguyen/m02-test-fixture.mjs:12](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/m02-test-fixture.mjs#L12); chỉ fixture, chờ seed auth chung |

M02 fixture có email Linh/Thảo/Superadmin trùng đề xuất Vinh, không có accounts
Mai/Tuấn trong fixture demo. Fixture HTTP dùng password `m02-fixture-password`
và token tên account, xem [checks/pa3/nguyen/check-m02.mjs:15](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/check-m02.mjs#L15-L26);
đó không là credentials/token của app tích hợp. Vì vậy giữ email/password đề xuất
ở bảng, chưa xác nhận login thật hoặc token qua restart. Không đổi opaque-token
design để khớp regex token chỉ dùng trong fixture.

G11 [mock/handlers/admins.mjs:8](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/admins.mjs#L8-L35) đọc/ghi cùng state.users, không có store
admins riêng. Shared core/auth còn chưa có trong PR nên chỉ chứng minh M02 chờ
store chung, chưa chứng minh auth tích hợp dùng đúng store. Account Admin tạo
mới có id `user-<uuid>` và password nằm trong user store, response không lộ password;
auth tương lai phải đọc đúng store này để login trong cùng phiên RAM.

Role gate M02 lấy user từ context; parser Bearer thật và khôi phục token là việc
của core/auth Vinh sau baseline. 401/500 và quyền ownership đọc trong code chưa
thay cho checks HTTP/restart/Browser G2: **NOT RUN**.

## Changes

| Ngày Việt Nam | Người | Nội dung và lý do |
| --- | --- | --- |
| 02/12/2026 | Vinh — M01/P02 | Tạo draft login/me, User/token/error/examples và bảng 5 demo accounts theo quyền đề xuất người dùng đã cho. Chưa nhóm chốt; chưa mock/HTTP checks/consumer. |
| 02/12/2026 | Vinh — M01/P03 | Đổi IDs/tên Linh và mọi auth/token examples theo seed/fixture của ad1405a4a3bd8a994aa6198415a6468e9e88a2da; giữ credentials P02 là đề xuất, phân biệt fixture password/token. Nguồn https://github.com/TLXT/gradstudio/pull/28, https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601. Chưa nhóm chốt/auth runtime. |
| 02/12/2026 | Vinh — M01/P04 | Triển khai users/auth/Bearer theo contract mốc 091f4a131e5c0ecb0a31db51659adb8c327fd0d6; chỉ ghi dấu vết mock/checks, không đổi endpoint/schema/example. Dùng mốc tạm theo ủy quyền tự quyết trước, chưa ghi nhận đồng đội duyệt; M02/M03 chưa checkout. Xem checks/pa3/vinh/p04-report.md và handoff P04. |
| 16/12/2026 | Vinh — PA04/#33 | Thêm hai tài khoản demo `customer2` (customer-2) và `staff3` (staff-3) theo rubric PA#4; token PA04 là JWT có `exp` ≤ 24 giờ thay cho `token-<id>` của mock. Không đổi endpoint, body hay mã lỗi. |
| 17/12/2026 | Vinh — PA04/#33 | Chốt định dạng JWT (HS256, payload `sub`/`role`/`iat`/`exp`), message 401 `UNAUTHENTICATED` và 403 `FORBIDDEN`, và login sai mật khẩu = email không tồn tại. Làm rõ để viết test mục 5; không đổi endpoint, body hay mã lỗi. |
