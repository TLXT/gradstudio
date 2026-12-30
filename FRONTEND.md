# FRONTEND — GradStudio PA03

Bản tích hợp React tại test/pa3-full. M01 cung cấp catalogue, auth và chat khách; M02 xử lý hội thoại, booking và quản trị; M03 nối thanh toán, staff và gallery. Kết quả kiểm và các mốc của từng thành viên xem [minh chứng sau sửa](checks/pa3/integration/fixes-1b6f907.md).

## 1. Team

| Họ và tên | MSSV | Phạm vi |
| --- | --- | --- |
| Lê Thái Vinh | 24120157 | M01/#25: G1, G2, G3, Customer G6; auth/catalogue/nền chung và tổng hợp FRONTEND. |
| Nguyễn Đặng Khôi Nguyên | 24120394 | M02/#26: G4, G5, Admin G6, G10, G11; chat/proposals/booking-transitions. |
| Trần Lê Xuân Tân | 24120136 | M03/#27: G7–G9; payments/jobs/gallery; tổng hợp báo cáo và dist/ZIP cuối. |

## 2. How to run it

Node >=22.12. Từ thư mục repo, mở một terminal cho mock và một terminal khác cho client.

```powershell
node mock/server.mjs
```

```powershell
cd client
npm.cmd ci
npm.cmd run dev
```

Để xem bản nộp từ client/dist, chạy `npm.cmd run build` rồi `npm.cmd run preview`. Preview mặc định http://127.0.0.1:4173. Vite chuyển /api đến mock cổng 3001 ở dev và preview. Xem [bốn mode](mock/README.md) và [API index](docs/api/README.md).

<a id="demo-accounts"></a>

## 3. Demo accounts

| Name in examples | Role | E-mail | Password |
| --- | --- | --- | --- |
| linh | customer | linh@gradstudio.test | linh-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |
| customer2 | customer | customer2@gradstudio.test | customer2-demo |
| staff3 | staff | staff3@gradstudio.test | staff3-demo |

Dữ liệu demo từ mock/data/users.json. Đổi vai qua menu Đăng xuất và form Đăng nhập. Token và dữ liệu riêng của người dùng được lấy từ API.

## 4. Routes

| Browser route | Role | G | Endpoints và thao tác | Seed và điều kiện |
| --- | --- | --- | --- | --- |
| / | public | G1 | GET /api/catalogue | Danh mục và ảnh mẫu |
| /dich-vu | public | G1 | Chuyển hướng về / | Tương thích link cũ |
| /?packageId=graduation-premium&conversationId=conv-linh-01#chat | customer | G3/G6 | Chuyển đến /customer/chat/conv-linh-01, giữ gói | URL cũ |
| /sign-in | public | G2 | POST /api/auth/login; GET /api/auth/me khi khôi phục | Đăng nhập qua form |
| /customer | customer | G2 | GET /api/auth/me khi khôi phục | Trang vai trò |
| /account/profile | đã đăng nhập | G2 | GET /api/auth/me khi khôi phục | Menu tài khoản |
| /customer/chat | customer | G3 | GET /api/catalogue; GET/POST /api/conversations | Mở yêu cầu hoặc hội thoại |
| /customer/chat/conv-linh-01 | customer sở hữu | G3/G6 | GET /api/catalogue; GET /api/conversations/{id}; POST messages và proposals/{id}/decision dưới hội thoại | Seed conv-linh-01. Đề xuất chỉ có sau khi Thảo gửi |
| /customer/chat/{conversationId} | customer sở hữu | G3/G6 | Như route chi tiết seed | Sau khi API tạo hội thoại. Thiếu ID hiện lỗi 404 và Retry |
| /conversations | customer | G3 | Chuyển đến /customer/chat | Tương thích link cũ |
| /conversations/{conversationId} | customer | G3/G6 | Chuyển đến route chat tương ứng | Tương thích link cũ |
| /bookings | customer | G7 | GET /api/bookings; GET /api/catalogue; POST /api/bookings/{id}/payments khi cọc | Ưu tiên booking vừa cập nhật, có lọc ngày |
| /bookings/GS-1030 | customer sở hữu | G7 | GET /api/bookings/{id}; POST /api/bookings/{id}/payments | GS-1030 là seed phụ. GS-1024 tồn tại sau G6 |
| /account/reminders | customer | G7 | GET /api/me/reminders | Có lời nhắc sau cọc |
| /payments/test/pay-GS-1031-deposit-1 | customer sở hữu | G7/G9 | Chuyển đến /payments/result/pay-GS-1031-deposit-1 | Tương thích link cũ |
| /payments/result/pay-GS-1031-deposit-1 | customer sở hữu | G7/G9 | GET /api/payments/{id}; POST /api/payments/{id}/gateway-result khi VNPay trả về; GET booking hoặc gallery | Linh mở được ngay sau seed của server. Phiên mới, ví dụ pay-GS-1024-deposit-1, chỉ có sau khi mở cọc. Mã chưa tồn tại hiện 404 và Retry |
| /bookings/GS-1031/gallery | customer sở hữu | G9 | GET /api/bookings/{id}/gallery; PUT /api/bookings/{id}/gallery/selection; POST payments và receive dưới booking | GS-1031 đến GS-1033 là seed. GS-1024 đi theo luồng chính |
| /staff | staff | G2/G8 | GET /api/me/jobs | Trang vai trò |
| /staff/jobs | staff | G8 | GET /api/me/jobs | Cùng danh sách với /staff |
| /staff/jobs/job-GS-1031-edit | staff được giao | G8/G9 | GET/PATCH /api/jobs/{id}; POST /api/jobs/{id}/previews | Tuấn trong seed. Mai có job-GS-1026-makeup |
| /admin | admin | G2/G4/G10 | GET /api/conversations; GET /api/bookings | Tổng quan với lối vào danh sách |
| /admin/conversations | admin | G4 | GET /api/conversations | Có lọc trạng thái |
| /admin/conversations/conv-linh-01 | admin | G4/G5 | GET /api/conversations và /api/conversations/{id}; POST /api/conversations/{id}/messages | Lối sang trang kiểm tra lịch |
| /admin/conversations/conv-linh-01/schedule | admin | G5/G6 | GET chi tiết hội thoại, /api/schedule/resources và catalogue khi cần; POST /api/schedule/check, proposal và booking | Tạo booking sau khi Linh đồng ý |
| /admin/bookings | admin | G10 | GET /api/bookings | Danh sách booking và thanh toán |
| /admin/bookings/GS-1026 | admin | G10 | GET booking và resources; PATCH schedule hoặc final-link; POST cancel dưới booking | GS-1026 kiểm đổi và hủy |
| /superadmin | superadmin | G2/G11 | GET /api/admins; GET /api/settings | Trang vai trò |
| /superadmin/admins | superadmin | G11 | GET/POST /api/admins | Tài khoản dùng chung với auth |
| /superadmin/settings | superadmin | G11 | GET/PUT /api/settings | Giờ mở/đóng và offset nhắc |
| /forbidden | mọi vai trò | G2 | Không gọi API riêng | Guard trả về màn sai quyền |
| /missing | mọi vai trò | G2 | Không gọi API riêng | Ví dụ wildcard Not Found |

Protected route quay lại URL ban đầu nếu đăng nhập đúng vai trò. Reload khôi phục phiên qua /api/auth/me. Các mục có tham số dùng ID từ API.

## 5. Product owner decisions

Bản làm dựa trên rubric và [final project brief](docs/pa3/requirements/GradStudio-final-project-brief.pdf). Chưa có quyết định bổ sung của product owner đã xác minh để trích dẫn. Các lựa chọn kỹ thuật của từng thành viên được ghi trong thư mục [handoffs](docs/handoffs/).

## 6. Libraries

| Thư viện / công cụ | Phiên bản khóa | Lý do |
| --- | --- | --- |
| react, react-dom | 19.3.1 | Component/context/render app theo yêu cầu |
| react-router-dom | 7.18.7 | Browser routes, guard/layout/Back/returnTo; không framework mode |
| vite | 8.4.1 | Dev/build/preview, bundle assets, proxy /api |
| @vitejs/plugin-react | 6.3.0 | JSX/React integration và Fast Refresh |
| CSS thuần | Trong build | Giữ tokens/font/layout PA02, scope chung/feature, không thêm CSS framework |

Node built-ins chạy mock. Playwright và Nu dùng để kiểm ngoài app bundle. Nguồn và giấy phép tài nguyên cục bộ ở [ASSET-SOURCES](client/public/shared/ASSET-SOURCES.md).

## 7. Not done

- Thanh toán, gửi nhắc email và lưu tệp gốc là mô phỏng theo phạm vi PA3.
- Native zoom 200%, kiểm trên điện thoại thật và rà lại ZIP sau khi nhóm chốt commit là các bước còn chờ. Xem [kết quả và việc bàn giao](checks/pa3/integration/fixes-1b6f907.md).
