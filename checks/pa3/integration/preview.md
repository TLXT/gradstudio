# Kiểm tra frontend PA03 trên Vite preview

Ngày 02/12/2026. Nhánh `test/pa3-integration` tại `be64f48` với diff frontend
của lượt tích hợp. Node.js v26.10.0, Vite v7.3.8 và Edge headless qua Playwright.
Build từ `client/` bằng `npm.cmd ci` và `npm.cmd run build`.

Preview chạy thật tại `http://127.0.0.1:4173` bằng
`npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort`.
Cổng 3001 IPv6 đã có mock chạy. Lượt kiểm chạy một tiến trình riêng từ
checkout gốc `feature/pa3-m03-tan` ở IPv4 loopback. Preview và mock thử
đặt `NODE_OPTIONS=--dns-result-order=ipv4first --no-network-family-autoselection`
trong tiến trình thử để giữ riêng state cho upload, thanh toán và các lần restart.

| Phạm vi | Kết quả quan sát |
| --- | --- |
| Build và preview | **PASS**. Build exit 0. Preview HTTP 200, tải bundle dist. Trang chủ và đăng nhập đều có một `h1`, một `main` và không tràn ngang ở 360/768/1280 px. |
| Auth | **PASS**. Linh, Thảo, Mai, Tuấn và Superadmin đăng nhập qua UI/API, thấy menu đúng role. Sai mật khẩu trả 401, form báo lỗi và giữ dữ liệu. Link sâu qua đăng nhập giữ cả query và hash sau F5. |
| Route và quyền | **PASS**. Mở trực tiếp và F5 trên cả 15 route bảo vệ trong [bảng Routes](../../../FRONTEND.md#4-routes). Superadmin bị chặn route Admin trước API. Staff đăng nhập từ link sâu Admin về menu Staff có thông báo quyền. Đăng xuất xóa token khỏi tab, Back yêu cầu đăng nhập. URL lạ hiện 404. |
| Admin G4/G5/G10, Superadmin G11 | **PASS**. Request thật có Bearer cho hội thoại, chi tiết/tư vấn lịch từ `conv-linh-01`, danh sách/chi tiết booking, danh sách Admin và cài đặt. |
| Customer G7/G9 và payment | **PASS**. Lịch, nhắc lịch và gallery trả dữ liệu API. Từ chi tiết GS-1031 vào gallery và Back được. Mở phiên cọc GS-1030 trả 201, gửi thất bại mô phỏng qua JSON, đọc lại từ hai route payment. |
| Staff G8 | **PASS**. Mở danh sách và job chụp GS-1031, gửi ảnh PNG bằng `FormData` với boundary và Bearer. API trả 201. Linh đọc lại gallery và thấy cùng ID ảnh. |
| Mock dừng và chạy lại | **PASS**. Đăng nhập báo lỗi khi proxy mất kết nối. Nhắc lịch có **Thử lại**. F5 khi mock dừng hiển thị lỗi kiểm tra phiên. Khởi động lại mock và bấm **Thử lại** tải được dữ liệu với token cũ. |
| Modes | **PASS**. `slow` hiện loading ở danh sách lịch chụp trước HTTP 200. `error` trả `500 MOCK_ERROR` ở nhắc lịch, Retry thành công khi về `normal`. `empty` giữ chi tiết gallery GS-1031 và làm rỗng danh sách ảnh, lựa chọn. |
| Catalogue G1 | **FAIL** do endpoint chưa có trên mock kiểm thử. Mở tư vấn hội thoại chưa gắn gói gửi `GET /api/catalogue`, nhận 404, hiển thị lỗi và **Thử lại**. |
| Phần ngoài lượt kiểm | **NOT RUN**. HTTP với riêng checkout tích hợp vì thiếu entry mock, toàn bộ hành trình G1–G11 qua UI và W3C Nu với HTML render của bản này. |

Lượt browser cuối của mỗi nhóm exit 0, không có lỗi JavaScript chưa bắt.

## Kiểm lại với mock trong cùng worktree

Ngày 02/12/2026, `test/pa3-integration` tại `be64f48` cùng các thay đổi cục bộ.
Khởi động `node .\mock\server.mjs` với `MOCK_MODE=normal` ở cổng 3001 và dùng
lại Vite preview ở cổng 4173. Hai tiến trình tiếp tục chạy sau kiểm.

| Kiểm tra | Trực tiếp `http://localhost:3001` | Qua Vite `http://127.0.0.1:4173` |
| --- | --- | --- |
| `POST /api/auth/login` của Linh | HTTP 200, có token, `customer-linh`, role `customer` | HTTP 200, cùng user và role |
| `GET /api/auth/me` với Bearer | HTTP 200, đúng user | HTTP 200, đúng user |
| `GET /api/bookings` với Bearer | HTTP 200, 4 lịch | HTTP 200, 4 lịch |
| `GET /sign-in` | Không áp dụng | HTTP 200, HTML |

**NOT RUN trong lượt này** Đăng nhập qua UI, các mode ngoài `normal` và toàn bộ
contract checker.
