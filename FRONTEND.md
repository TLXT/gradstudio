# FRONTEND — GradStudio PA03

P02 ngày 02/12/2026: tài liệu chuẩn bị, chưa có ứng dụng React, mock hay build.
Auth/catalogue mới là draft chờ review. Không sử dụng file này như báo cáo đã
kiểm thử hoặc baseline đã được nhóm phê duyệt.

## 1. Team

| Họ và tên | MSSV | Phạm vi |
| --- | --- | --- |
| Lê Thái Vinh | 24120157 | M01/#25: G1, G2, G3, Customer G6; auth/catalogue/nền chung và tổng hợp FRONTEND. |
| Nguyễn Đặng Khôi Nguyên | 24120394 | M02/#26: G4, G5, Admin G6, G10, G11; chat/proposals/booking-transitions. |
| Trần Lê Xuân Tân | 24120136 | M03/#27: G7–G9; payments/jobs/gallery; tổng hợp báo cáo và dist/ZIP cuối. |

## 2. How to run it

**Chưa chạy được PA03:** chưa có `client/`, package/lockfile, `mock/server.mjs`
hoặc `client/dist/`. Các lệnh rubric yêu cầu khi source sẵn sàng sẽ là chạy mock,
trong client dùng `npm ci`, `npm run dev`, `npm run build`, `npx vite preview`;
P02 chưa có scripts/proxy để xác nhận các lệnh đó hoạt động. Cần kiểm versions
Node/React/Vite/Router trước triển khai. Run/build/preview/mock: **NOT RUN**.

PA02 vẫn xem được bằng cách mở `index.html` trực tiếp; cách đó không chạy PA03.

<a id="demo-accounts"></a>

## 3. Demo accounts

**BẢNG ĐỀ XUẤT — CHƯA ĐƯỢC NHÓM CHỐT.** Người dùng cho phép đề xuất trong
lượt P02; chưa có seed/mock để login thật. Names/roles tối thiểu theo rubric;
credentials/IDs do assistant đề xuất để nhóm review, không phải tài khoản thật.
Bảng giữ đúng cột checker đọc; khi chốt đổi account cần sửa cả auth examples.

| Name in examples | Role | E-mail | Password |
| --- | --- | --- | --- |
| linh | customer | linh@gradstudio.test | linh-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

ID và tên hiển thị xem [01-auth.md](docs/api/01-auth.md#demo-accounts).
Mai/Tuấn là hai account staff. Một user store chung cho auth và G11.
Các password chỉ dùng demo local; không tái sử dụng mật khẩu thật.

## 4. Routes

**Chưa có browser route PA03.** Chưa chọn BrowserRouter/HashRouter hoặc URL
cuối; không liệt kê endpoint API như browser route đã chạy. Bước router và
handoff của cả ba gói sẽ điền từng URL thật → role → G step → endpoints →
seed ID/after-step. Hiện chưa có routes để kiểm direct/F5/Back.

Endpoint draft hiện có: POST `/api/auth/login`, GET `/api/auth/me`, GET
`/api/catalogue`; xem [API index](docs/api/README.md). Catalogue G1 public,
G2 dùng auth. Chat/customerG6 chờ resource contract Nguyên, chưa tạo ở P02.

## 5. Product owner decisions

Chưa ghi nhận link bài/comment PO đã được xác minh để dựa vào trong P02.
Không coi link prototype hoặc yêu cầu giữ style PA02 của Vinh là quyết định PO.
Khi dùng quyết định PO phải bổ sung link thật và nội dung áp dụng.

## 6. Libraries

React, Vite và React Router là stack được người dùng yêu cầu; **chưa cài** và
chưa chốt versions. Cách viết CSS/form/icon libraries còn chờ thống nhất,
không có dependency mới trong P02. Thiết kế kế thừa PA02 theo [DESIGN](DESIGN.md);
việc giữ style không mặc định đã chọn CSS framework. Bảng libraries cài thật
sẽ bổ sung từ package/lockfile sau khi có source.

## 7. Not done

- Contract auth/catalogue và demo accounts mới ở draft, chưa nhóm review/chốt;
  index toàn bộ endpoints/roles của ba gói chờ handoff Nguyên/Tân và P03.
- Chưa có client, mock/core/seed, auth/router/API client hoặc chức năng G1–G11.
- Chưa bundle target assets PA03; metadata draft có mapping nguồn/đích dự kiến.
- Contract checker/HTTP/4 modes, build/preview/browser/widths/keyboard/rendered
  HTML: **NOT RUN**. Kiểm tĩnh tài liệu không thay các checks đó.
- Chưa có PR review/baseline commit ghi nhận trong lượt P02; không tự chấm điểm.

Chi tiết cần xác nhận và hồ sơ lượt này: [handoff Vinh](docs/handoffs/vinh.md#pa3-m01-p02).
