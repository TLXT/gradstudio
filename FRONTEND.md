# FRONTEND — GradStudio PA03

P03 ngày 02/12/2026: checkout M01 chưa có React app/mock/build. Đã review source
M02 ở [PR #28](https://github.com/TLXT/gradstudio/pull/28) commit `ad1405a4a3bd8a994aa6198415a6468e9e88a2da`, chưa merge.
Auth/catalogue điều chỉnh vẫn là draft; **baseline ba gói CHƯA ĐỦ DỮ LIỆU**,
chưa có PR/contract Tân. Không dùng inventory source làm chứng nhận tích hợp.

## 1. Team

| Họ và tên | MSSV | Phạm vi |
| --- | --- | --- |
| Lê Thái Vinh | 24120157 | M01/#25: G1, G2, G3, Customer G6; auth/catalogue/nền chung và tổng hợp FRONTEND. |
| Nguyễn Đặng Khôi Nguyên | 24120394 | M02/#26: G4, G5, Admin G6, G10, G11; chat/proposals/booking-transitions. |
| Trần Lê Xuân Tân | 24120136 | M03/#27: G7–G9; payments/jobs/gallery; tổng hợp báo cáo và dist/ZIP cuối. |

## 2. How to run it

**Chưa chạy được PA03:** chưa có `client/`, package/lockfile, `mock/server.mjs`
hoặc `client/dist/`. Các lệnh rubric yêu cầu khi source tích hợp sẵn sàng sẽ là chạy mock,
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

IDs P03 dự thảo đã đối chiếu: customer-linh, admin-thao, staff-mai, staff-tuan,
user-superadmin. ID Thảo/Superadmin mới có trong fixture, chưa auth seed tích hợp.
Email/password ở bảng vẫn là đề xuất Vinh; fixture M02 dùng mật khẩu riêng, không
chứng minh bảng này login được. ID/tên/nguồn xem [01-auth.md](docs/api/01-auth.md#demo-accounts).
Mai/Tuấn là hai account staff. Một user store chung cho auth và G11.
Các password chỉ dùng demo local; không tái sử dụng mật khẩu thật.

## 4. Routes

Checkout hiện tại **chưa có browser routes chạy được**. Bảng dưới là inventory
7 route đã đọc ở source/handoff [PR #28](https://github.com/TLXT/gradstudio/pull/28), chưa merge và chưa gắn auth/router
chung; không là route list đã nghiệm thu. Chưa chốt BrowserRouter/HashRouter;
nếu chọn HashRouter phải đổi URL browser thực khi app tích hợp.

| Browser path đọc từ M02 | Role cần guard | G | API liên quan | Seed / after-step |
| --- | --- | --- | --- | --- |
| /admin/conversations | admin | G4 | GET /api/conversations | conv-linh-01 có trong seed M02 |
| /admin/conversations/conv-linh-01 | admin | G4, G5 | GET conversation, POST messages | Seed conv-linh-01 |
| /admin/conversations/conv-linh-01/schedule | admin | G5, Admin G6 | GET conversation/resources/catalogue, POST check/proposals/bookings | Seed conv-linh-01; accept phải từ Customer API |
| /admin/bookings | admin | G10 | GET /api/bookings | Fixtures GS-1026/GS-1027 |
| /admin/bookings/GS-1026 | admin | G10 | GET booking/resources, PATCH schedule/final-link, POST cancel | GS-1026 seed; GS-1024 chỉ sau G6, trước đó phải thông báo chưa có |
| /superadmin/admins | superadmin | G11 | GET/POST /api/admins | Đọc user store chung khi có core/auth |
| /superadmin/settings | superadmin | G11 | GET/PUT /api/settings | Seed settings M02 |

Nguồn [docs/handoffs/nguyen.md:25](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/handoffs/nguyen.md#L25-L48) và
[client/src/features/m02/routes.jsx:1](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/client/src/features/m02/routes.jsx#L1-L15). Hàm createM02Routes trả nhóm
admin/superadmin, không tự cung cấp RequireAuth; Vinh cần đăng ký với guard/layout
chung. Home/sign-in/Forbidden/NotFound và Customer G1/G3/G6 còn chưa có source local.
Các method/path đầy đủ ở [API index](docs/api/README.md); G3/customerG6 dùng chat
contract M02, không viết endpoint mới hoặc giữ state phản hồi riêng trong client.

## 5. Product owner decisions

Chưa ghi nhận link bài/comment PO đã được xác minh để dựa vào trong P03.
Không coi link prototype hoặc yêu cầu giữ style PA02 của Vinh là quyết định PO.
Khi dùng quyết định PO phải bổ sung link thật và nội dung áp dụng.

## 6. Libraries

React, Vite và React Router là stack được người dùng yêu cầu; **chưa cài** và
chưa chốt versions. Cách viết CSS/form/icon libraries còn chờ thống nhất,
không có dependency mới trong P02/P03. Source React M02 ở PR chưa chứng minh build tích hợp. Thiết kế kế thừa PA02 theo [DESIGN](DESIGN.md);
việc giữ style không mặc định đã chọn CSS framework. Bảng libraries cài thật
sẽ bổ sung từ package/lockfile sau khi có source.

## 7. Not done

- Chưa nhóm chốt credentials/schema/error mapping/503 và catalogue projection;
  draft photoQuota chưa được M03 consumer xác nhận. Discussion bài gốc và bình luận
  là đề xuất, không phải cả ba đồng ý: [nguồn](https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601).
- PR #28 còn mở/chưa merge; local chưa có resource docs 03–05/10–11, core/auth,
  router/app hoặc asset đích. Chưa có PR/contract Tân cho 06–09; không đủ baseline.
- M02 dùng shared-state interfaces đã đọc, nhưng callback jobs/reminders, session
  payment khi clash, selection/quota, trả 70% và photosReady/receive cần Nguyên/Tân
  chốt. Không khẳng định code Tân hoạt động hoặc ba gói đã tích hợp.
- Kiểm tài liệu/static examples/byte checksum checker đã làm; HTTP/checker tích hợp,
  token-restart/4 modes/build/preview/browser/widths/keyboard/rendered HTML: **NOT RUN**.
  Kết quả fixture do Nguyên ghi không phải kết quả Vinh tự chạy trong P03.
- Không có PR approval/baseline SHA chung hoặc điểm tự chấm trong lượt này.

Tài liệu hiện hành: [API index](docs/api/README.md), [auth](docs/api/01-auth.md),
[catalogue](docs/api/02-catalogue.md), [findings và câu hỏi owner](docs/handoffs/vinh.md#pa3-m01-p03).
