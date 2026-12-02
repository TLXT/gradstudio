# FRONTEND — GradStudio PA03

Nhánh `test/pa3-integration` nối các màn React M02 và M03 vào router,
phiên đăng nhập, API client và mock dùng chung. G1 vẫn chờ catalogue công
khai của M01. [Kiểm preview](checks/pa3/integration/preview.md) ·
[Biên bản Bước 6](checks/pa3/tan/step6-integration.md).

## 1. Team

| Họ và tên | MSSV | Phạm vi |
| --- | --- | --- |
| Lê Thái Vinh | 24120157 | M01/#25: G1, G2, G3, Customer G6; auth/catalogue/nền chung và tổng hợp FRONTEND. |
| Nguyễn Đặng Khôi Nguyên | 24120394 | M02/#26: G4, G5, Admin G6, G10, G11; chat/proposals/booking-transitions. |
| Trần Lê Xuân Tân | 24120136 | M03/#27: G7–G9; payments/jobs/gallery; tổng hợp báo cáo và dist/ZIP cuối. |

## 2. How to run it

Từ `client/`, dùng phiên bản Node.js trong `client/package.json`.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run preview
```

Mở URL Vite in ra. Bản kiểm dùng `http://127.0.0.1:4173`. Cả dev và preview
chuyển `/api` tới `http://localhost:3001`.

Trong một terminal riêng tại gốc cùng worktree, chạy mock trước khi đăng nhập.

```powershell
$env:MOCK_MODE = "normal"
node .\mock\server.mjs
```

Mock dùng chung các route M02/M03 và lắng nghe tại `http://localhost:3001`.
PA02 vẫn mở từ `index.html` ở gốc repo.

Dùng tài khoản demo bên dưới trên môi trường local. Để làm lại Bước 6 từ
seed, mở hội thoại `conv-linh-01` bằng tài khoản Thảo. Sau khi gửi đề xuất,
dùng [endpoint quyết định của Linh](docs/api/03-chat.md#linh-đồng-ý-đề-xuất-hiện-tại)
vì chưa có màn phản hồi phía khách. Thảo cập nhật phản hồi rồi tạo GS-1024.

Checker HTTP cần một mock mới vì các ví dụ thay đổi state. Chạy từ gốc repo
với mock mới ở cổng 3001.

```powershell
node .\docs\pa3\requirements\contract-check.mjs --base http://localhost:3001
```

Kết quả gần nhất và các lỗi còn lại nằm trong [bàn giao M03](docs/handoffs/tan.md).

<a id="demo-accounts"></a>

## 3. Demo accounts

Bảng theo contract M01. Cả năm tài khoản dưới đây đã đăng nhập thành công
trên mock local dùng trong lượt kiểm preview.

| Name in examples | Role | E-mail | Password |
| --- | --- | --- | --- |
| linh | customer | linh@gradstudio.test | linh-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

Ví dụ HTTP ở [contract auth](docs/api/01-auth.md).

## 4. Routes

BrowserRouter dùng URL trực tiếp. Tab đang đăng nhập xác minh token qua
`GET /api/auth/me` khi reload. Khách chưa đăng nhập được chuyển qua
`/sign-in` rồi quay lại URL ban đầu khi đúng quyền.

| URL | Role | Màn hình / bước | Dữ liệu kiểm |
| --- | --- | --- | --- |
| `/` | Công khai, mọi role | Trang vào hoặc menu theo vai trò | User từ auth |
| `/sign-in` | Công khai | Đăng nhập G2 | Demo accounts |
| `/bookings` | Customer | Lịch chụp G7 | Booking của Linh |
| `/bookings/:bookingId` | Customer | Chi tiết booking và lối vào ảnh G7–G9 | GS-1030, GS-1031 |
| `/account/reminders` | Customer | Nhắc lịch G7 | Danh sách của Linh |
| `/bookings/:bookingId/gallery` | Customer | Thư viện ảnh G9 | GS-1031 |
| `/payments/test/:paymentId` | Customer | Gateway mô phỏng G7/G9 | Sau khi mở phiên ở GS-1030 |
| `/payments/result/:paymentId` | Customer | Kết quả thanh toán thử G7/G9 | Cùng phiên thanh toán |
| `/staff/jobs` | Staff | Danh sách công việc G8 | Mai/Tuấn |
| `/staff/jobs/:jobId` | Staff được giao | Chi tiết, tiến độ, upload G8 | `job-GS-1031-shoot`, `job-GS-1026-makeup` |
| `/admin/conversations` | Admin | Danh sách hội thoại G4 | Thảo |
| `/admin/conversations/:conversationId` | Admin | Hội thoại G4 | `conv-linh-01` |
| `/admin/conversations/:conversationId/schedule` | Admin | Tư vấn lịch và tạo booking G5/G6 | `conv-linh-01` |
| `/admin/bookings` | Admin | Quản lý lịch chụp G10 | Danh sách booking |
| `/admin/bookings/:bookingId` | Admin | Đổi, hủy, giao ảnh G10 | GS-1026 |
| `/superadmin/admins` | Superadmin | Tài khoản Admin G11 | Danh sách từ API |
| `/superadmin/settings` | Superadmin | Cài đặt studio G11 | Giờ mở cửa, nhắc lịch |
| URL sai role | Tài khoản đã đăng nhập | Không có quyền truy cập | Route guard |
| URL lạ | Công khai | Trang 404 | Router khớp `*` |

## 5. Product owner decisions

Chưa ghi nhận link bài/comment PO đã được xác minh để dựa vào trong P03.
Không coi link prototype hoặc yêu cầu giữ style PA02 của Vinh là quyết định PO.
Khi dùng quyết định PO phải bổ sung link thật và nội dung áp dụng.

## 6. Libraries

Lượt kiểm preview dùng React 19.3.1, React Router DOM 7.18.7 và Vite 7.3.8
từ lockfile. Shell dùng CSS thuần và kế thừa token, font cục bộ và thành
phần nút/form từ [css/common.css](css/common.css).

## 7. Not done

- G1 chờ trang catalogue M01 và `GET /api/catalogue`. Lượt kiểm nhận `404`
  với hội thoại chưa gắn gói. Màn tư vấn hiển thị lỗi tải danh mục và **Thử lại**.
- Màn Customer chat G3 và màn khách quyết định đề xuất G6 chưa có trong checkout.
- Kết quả kiểm mock từ cùng worktree và kết quả dùng mock tại checkout gốc
  được ghi theo từng lượt trong [biên bản preview](checks/pa3/integration/preview.md).
- **NOT RUN** luồng G1–G11 toàn bộ qua UI và W3C Nu trên HTML render của bản này.
