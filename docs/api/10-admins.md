# API tài khoản Admin — PA3 M02

**Trạng thái: soạn xong để review.** G11 cho Superadmin xem danh sách và tạo tài khoản Admin. Role này làm việc với hệ thống và tài khoản studio. Các endpoint xử lý booking thuộc role Admin. [Rubric PA3 · G11](../pa3/requirements/PA3-rubric-react-front-end.pdf) · [Final brief · Users và Main flow](../pa3/requirements/GradStudio-final-project-brief.pdf)

## Endpoint và quyền

Dùng đường dẫn tương đối `/api`. Cả hai endpoint yêu cầu `Authorization: Bearer <token>` của Superadmin. Mock lấy role từ auth chung.

| Method và path | Quyền | Path/query | Body | Success |
| --- | --- | --- | --- | --- |
| `GET /api/admins` | Superadmin | Không có. | Không có. | `200` và mảng Admin thuộc user store chung. Danh sách trống trả `[]`. |
| `POST /api/admins` | Superadmin | Không có. | Object có `name`, `email`, `password`. | `201` và bản ghi Admin vừa tạo. |

## Dữ liệu và hành vi

| Trường tạo | Kiểu | Bắt buộc | Giới hạn đề xuất |
| --- | --- | --- | --- |
| `name` | String | Có | 1–100 ký tự sau khi bỏ khoảng trắng đầu/cuối. |
| `email` | String | Có | Email hợp lệ, tối đa 254 ký tự sau khi bỏ khoảng trắng đầu/cuối. So sánh không phân biệt hoa thường với tất cả tài khoản trong user store. |
| `password` | String | Có | 8–128 ký tự, có ít nhất một ký tự khác khoảng trắng. API giữ nguyên giá trị người dùng nhập để đăng nhập. Ví dụ chỉ dùng mật khẩu demo. |

Mỗi bản ghi trả về có `id` (string do API cấp), `name` (string), `email` (string đã chuẩn hóa) và `role` (giá trị `admin` do server gán). API giữ thông tin xác thực ở user store. Response chỉ gồm bốn trường trên. Log request chỉ ghi method, path và status.

Tạo tài khoản ghi vào cùng state mà API đăng nhập sử dụng. Danh sách và đăng nhập đọc được tài khoản mới trong cùng phiên mock. Hai request tạo cùng email chỉ tạo một tài khoản. Mock khôi phục từ seed khi restart theo rubric. [Rubric PA3 · The mock](../pa3/requirements/PA3-rubric-react-front-end.pdf)

## Lỗi

| HTTP | Endpoint | Điều kiện và dữ liệu lỗi |
| --- | --- | --- |
| `400` | POST | Body JSON không hợp lệ, thiếu trường, sai kiểu, không đạt giới hạn hoặc có trường ngoài `name`, `email`, `password`. Với lỗi trường, trả một thông báo cho từng trường, ví dụ `name` trống, `email` sai định dạng, `password` dưới 8 ký tự. `role` trong POST bị từ chối theo lỗi trường. |
| `401` | GET, POST | Thiếu token hoặc token không hợp lệ. |
| `403` | GET, POST | Đã đăng nhập bằng role khác Superadmin. |
| `409` | POST | Email đã có trong user store. Trả lý do và thông báo gắn với trường `email`. |
| `500` | GET, POST | Mock ở mode `error` trả lỗi theo envelope chung. |

Envelope thành công và lỗi cần Vinh xác nhận theo `docs/api/README.md`. Khi lỗi, form giữ giá trị đã nhập, gắn lỗi API với trường tương ứng và khóa submit trong lúc request đang chạy. [Rubric PA3 · Forms và The contract](../pa3/requirements/PA3-rubric-react-front-end.pdf)

## Ví dụ chạy theo thứ tự

Dùng tên `superadmin` và `thao` trong bảng Demo accounts của `FRONTEND.md`. Mock mới khởi động có Admin Thảo và email thử `admin-g11@gradstudio.test` chưa tồn tại. Giữ thứ tự list → tạo → tạo trùng → thử quyền Admin. Cặp lỗi dưới đây kiểm mã HTTP. Lỗi trường được kiểm thêm trong test form.

### Superadmin đọc danh sách

```http
GET /api/admins
Authorization: Bearer {{token:superadmin}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

[{"id":"…","name":"…","email":"…","role":"admin"}, …]
```

### Superadmin tạo tài khoản Admin

```http
POST /api/admins
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"name":"Minh An","email":"admin-g11@gradstudio.test","password":"admin-g11-demo"}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"…","name":"Minh An","email":"admin-g11@gradstudio.test","role":"admin"}
```

### Tạo lại cùng email

```http
POST /api/admins
Authorization: Bearer {{token:superadmin}}
Content-Type: application/json

{"name":"Admin thử trùng","email":"ADMIN-G11@gradstudio.test","password":"admin-g11-demo"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFLICT","message":"Email đã được sử dụng.","fieldErrors":{"email":"…"}}}
```

### Admin thường thử đọc danh sách

```http
GET /api/admins
Authorization: Bearer {{token:thao}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"Tài khoản không có quyền thực hiện thao tác.","fieldErrors":{}}}
```

## Cần Vinh xem lại và chốt

- [ ] Xác nhận route, enum `superadmin`/`admin`, shape user, cách cấp ID và dùng trực tiếp user store của API đăng nhập.
- [ ] Chốt trường đăng nhập, chuẩn hóa email, giới hạn mật khẩu demo, error envelope và quy tắc lỗi email trùng.
- [ ] Ghi hai endpoint vào index, chuẩn bị seed/tên demo account và kiểm tra tài khoản vừa tạo xuất hiện trong danh sách, đăng nhập được ở vai trò Admin.

Các ví dụ đã chạy qua checker M02. G11 đã thử trên preview, còn chờ kiểm tra đăng nhập Admin mới qua auth chung. [Kết quả checker M02](../../checks/pa3/nguyen/m02-mock-check.md) · [Kiểm thử React](../../checks/pa3/nguyen/m02-ui-check.md)

## Changes

| Ngày | Thay đổi |
| --- | --- |
| 30/11/2026 | Soạn contract list/create Admin, yêu cầu role Superadmin và ví dụ `http` cho checker. |

- 02/12/2026 · Lượt sửa sau audit PA3. Bổ sung body 409 email trùng và 403 sai quyền để checker kiểm cả schema.

- 19/12/2026 · PA4-N draft trước code: giữ contract G11, dùng users PostgreSQL và password hash của nền auth, duy trì dữ liệu sau restart. Chưa commit/review hoặc kiểm API PA4.

## PA4 — User store và phân quyền

GET/POST giữ quyền Superadmin, fields/limits và response bốn trường đã mô tả. Không tạo bảng admins thứ hai; thêm tài khoản vào users của nền #33, mật khẩu được hash bằng bcryptjs. Không trả hash, không log password/body đăng nhập. Admin mới phải đăng nhập được qua auth thật sau khi tạo.

Email được trim/lowercase và unique ở DB; hai request cùng email chỉ tạo một tài khoản, request còn lại trả 409 cùng fieldErrors.email. Trường role trong body tiếp tục trả 400 như contract PA3 (server tự gán admin), không thể nâng quyền bằng cách gửi role. Sai role 403 và thiếu/sai token 401 áp dụng trên cả GET/POST.

Server thật giữ tài khoản sau restart; seed là thao tác chủ động theo quy trình môi trường, không reset khi server khởi động. Test cần kiểm login tài khoản mới và request hợp lệ bên cạnh ca bị chặn. Xem [thiết kế N1](../plans/pa4-nguyen-n1-design.md); chưa coi G11 backend đã triển khai.
