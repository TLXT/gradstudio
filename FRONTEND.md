# FRONTEND — GradStudio PA03

M01-PERSONAL-QA02/12/2026: UI đã commit tại `9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19`. Tự kiểm build/unit/browser và capture19DOM hiện tại, phân rõ16trạng thái API hiện có/3proposalfixtures. Nu vẫn429; native zoom200%/tab-hidden chưa xác minh. CustomerG6 chưa đủ contract tên/handler local. [Báo cáo cá nhân hiện tại](checks/pa3/vinh/personal-qa/report.md). Không review chéo hoặc tự chấm điểm trong lượt này.

INDEX-PA02-F3 ngày02/12/2026: G1 đã chuyển header/hero/video, Polaroid, kệ album/lật sách/dialog/tư vấn/footer và inline chat theo PA02; metadata từ API đã commit. Initial/F5 không tự focus hero. [Report hiện tại](checks/pa3/vinh/index-pa02-frontend/report.md).

P08 (lịch sử) ngày02/12/2026: frontend Customer chat/request và phản hồi proposal đã có source theo contract Nguyên
`ad1405a4a3bd8a994aa6198415a6468e9e88a2da` (remote, PR28 open/unmerged). Đây là mốc tạm, không approval nhóm.
**G3 HTTP thật/two-sided Admin: NOT RUN** — checkout chưa có contract03/handler/seed
M02; mock hiện trả404 chat. UI fixture checks không thay nghiệm thu backend tích hợp.
Mốc trước P07/P08 `f884221677093c8ac28cdb1e60185ef680956a91`; P07 còn chưa commit khi bắt đầu P08. G1/G2 giữ source. Ba gói chưa baseline/tích hợp.
P08 chỉ hiện staffId/roomId vì API Customer chưa có tên; Mai/Tuấn/Phòng B cần owner bổ sung contract.
G6 HTTP thật/Admin/metadata hoàn chỉnh: NOT RUN/chưa đủ dữ liệu; không coi UI fixture là tích hợp.

Nhánh `test/pa3-full` dùng shell, catalogue và chat khách của M01, nối các route M02/M03 với một mock chung. Xem [bằng chứng Bước 6 trước khi ghép bản M01 mới](checks/pa3/tan/step6-integration.md).

## 1. Team

| Họ và tên | MSSV | Phạm vi |
| --- | --- | --- |
| Lê Thái Vinh | 24120157 | M01/#25: G1, G2, G3, Customer G6; auth/catalogue/nền chung và tổng hợp FRONTEND. |
| Nguyễn Đặng Khôi Nguyên | 24120394 | M02/#26: G4, G5, Admin G6, G10, G11; chat/proposals/booking-transitions. |
| Trần Lê Xuân Tân | 24120136 | M03/#27: G7–G9; payments/jobs/gallery; tổng hợp báo cáo và dist/ZIP cuối. |

## 2. How to run it

Node >=22.12; đã kiểm với Node 24.14.1/24.22.1. Từ repo root chạy mock trong
một terminal: `node mock/server.mjs`. Terminal khác, vào client/, chạy:

```powershell
npm ci
npm run dev
```

Vite in URL, mặc định http://127.0.0.1:5173. Trong client/, `npm run build` rồi
`npm run preview` mở preview mặc định http://127.0.0.1:4173. Cả hai proxy /api
đến http://localhost:3001; direct routes/F5 dùng SPA fallback của Vite.
Không mở React qua file://. Mock không npm install, state reset khi restart;
token của seed account vẫn hợp lệ. [Modes/cấu hình mock](mock/README.md).

Đã chạy `npm install --no-fund` theo lựa chọn dependency của Vinh, build, unit
và browser dev/preview. Lệnh npm ci ở trên là hướng dẫn cài từ lockfile, chưa chạy
riêng npm ci trong P05. Unit: `npm --prefix client test`. Browser/validator runner
và runtime trong [report](checks/pa3/vinh/p05-report.md).
PA02 vẫn mở index.html trực tiếp; không dùng cách đó để chạy PA03.

<a id="demo-accounts"></a>

## 3. Demo accounts

**BẢNG ĐỀ XUẤT — CHƯA ĐƯỢC NHÓM CHỐT.** Người dùng cho phép đề xuất trong
lượt P02; P04 đã có seed/mock local dùng đúng bảng này theo mốc contract tạm. Names/roles tối thiểu theo rubric;
credentials/IDs do assistant đề xuất để nhóm review, không phải tài khoản thật.
Bảng giữ đúng cột checker đọc; khi chốt đổi account cần sửa cả auth examples.

| Name in examples | Role | E-mail | Password |
| --- | --- | --- | --- |
| linh | customer | linh@gradstudio.test | linh-demo |
| thao | admin | thao@gradstudio.test | thao-demo |
| mai | staff | mai@gradstudio.test | mai-demo |
| tuan | staff | tuan@gradstudio.test | tuan-demo |
| superadmin | superadmin | superadmin@gradstudio.test | superadmin-demo |

IDs trong seed P04: customer-linh, admin-thao, staff-mai, staff-tuan,
user-superadmin. P05 đã login UI/restore/logout thành công cả năm account qua mock M01; bảng vẫn là
quyết định tạm của Vinh, chờ nhóm review. Fixture M02 dùng mật khẩu riêng, chưa
kiểm G11/shared-users tích hợp. ID/tên/nguồn xem [01-auth.md](docs/api/01-auth.md#demo-accounts).
Mai/Tuấn là hai account staff. Một user store chung cho auth và G11.
Các password chỉ dùng demo local; không tái sử dụng mật khẩu thật.

## 4. Routes

Các route dưới đây **đã có source local**, BrowserRouter, kiểm direct/F5/Back
ở build preview. Đổi role bằng logout/login. Seed IDs chỉ dùng để kiểm tra,
client nhận user/role từ API, không từ URL hoặc token đã tách chuỗi.

| Browser route | Role | G | Endpoints | Seed / điều kiện |
| --- | --- | --- | --- | --- |
| / | Public, mọi role | G1/INDEX-PA02-F3 | GET /api/catalogue; /auth/me nếu có token lưu | catalogue seed; đủ studio/services/packages/extras/photos/reviews/process |
| /?packageId=graduation-premium&conversationId=conv-linh-01#chat | Public shell; nội dung chat chỉ customer sở hữu | G1/G3/CustomerG6 frontend | GET catalogue, GET conversations/detail, POST messages/decision theo cùng chatApi | package API qua login; conversationId sau mở/tạo thật hoặc conv-linh-01 sau M02 bàn giao. |
| /sign-in | Public | G2 | POST /api/auth/login; GET /api/auth/me khi khôi phục | 5 demo accounts; đã login thì về role home hoặc returnTo nội bộ |
| /customer | customer | G2 home | GET /api/auth/me khi restore | customer-linh; link tới chat, lịch chụp và nhắc lịch |
| /customer/chat | customer | G3 frontend | GET/POST /api/conversations; GET /api/catalogue | Dùng handler M02. Mở mới bằng text hoặc booking_request, danh mục API. |
| /customer/chat/conv-linh-01 | customer sở hữu | G3 + Customer G6 frontend | GET /api/conversations/conv-linh-01; POST /api/conversations/conv-linh-01/messages; POST /api/conversations/conv-linh-01/proposals/{proposalId}/decision; GET /api/catalogue | Seed conv-linh-01 của M02; G6 chỉ có sau Admin gửi proposal hợp lệ. Lấy proposalId từ activeProposal, không cố định ID. |
| /customer/chat/{conversationId} | customer sở hữu | G3 sau mở mới | POST conversations201 → GET detail; POST messages | Thay bằng ID API trả sau mở chat/yêu cầu; mở quá sớm404+Retry. Không dùng ID UI fixture làm seed demo. |
| /admin | admin | G2 home | GET /api/auth/me khi restore | admin-thao; link tới hội thoại và quản lý lịch |
| /staff | staff | G2 home | GET /api/auth/me khi restore | staff-mai/staff-tuan; link tới công việc |
| /superadmin | superadmin | G2 home | GET /api/auth/me khi restore | user-superadmin; link tới tài khoản Admin và cài đặt |
| /forbidden | Mọi role/public | G2 sai quyền | Không request riêng | Guard chuyển tới khi login sai role; có link về trang hợp lệ |
| /missing (ví dụ wildcard) | Public/mọi role | G2 NotFound | Không request riêng | Chưa đăng ký path → màn NotFound |

Login/logout dùng context chung; route protected chưa login về /sign-in và
giữ returnTo. ReturnTo chỉ thuộc danh sách route đã đăng ký, cùng app, không
API/sign-in/unknown URL; target sai role hiện Forbidden. Guard chờ /me; network
hoặc 500 giữ token + Retry, chỉ 401 mới xóa phiên. Logout không gọi API chưa có.

Checkout có catalogueRoutes và customerChatRoutes của Vinh; chưa đăng ký các
route Admin booking/accounts/settings của Nguyên hoặc payment/jobs/gallery của Tân.
Inventory PR #28 trước đây ở [handoff P03](docs/handoffs/vinh.md#pa3-m01-p03),
không coi đó là browser routes đã hoạt động. Handoff source/route exports thật
cần tới Vinh để nhập router, role guard và returnTo registry trước kiểm tích hợp.

| /bookings | customer | G7 danh sách | GET /api/bookings | Linh |
| /bookings/{bookingId} | customer | G7 chi tiết | GET /api/bookings/{bookingId}; POST /api/bookings/{bookingId}/payments | GS-1030; GS-1024 sau G6 |
| /account/reminders | customer | G7 nhắc lịch | GET /api/me/reminders | Sau cọc |
| /payments/test/{paymentId} và /payments/result/{paymentId} | customer | G7/G9 thanh toán | GET /api/payments/{paymentId}; POST /api/payments/{paymentId}/test-result | Sau khi khởi tạo phiên |
| /bookings/{bookingId}/gallery | customer | G9 chọn và nhận ảnh | GET gallery, PUT selection, POST payments/receive | GS-1031–1033 |
| /staff/jobs và /staff/jobs/{jobId} | staff | G8 công việc và preview | GET /api/me/jobs; GET/PATCH job; POST preview | Mai/Tuấn |
| /admin/conversations, /admin/conversations/{conversationId}, /admin/conversations/{conversationId}/schedule | admin | G4–G6 tư vấn, kiểm tra và tạo booking | conversations, schedule, catalogue, bookings | conv-linh-01 |
| /admin/bookings và /admin/bookings/{bookingId} | admin | G10 đổi/hủy lịch và giao ảnh | GET bookings; PATCH schedule/final-link; POST cancel | GS-1026 |
| /superadmin/admins và /superadmin/settings | superadmin | G11 tài khoản và cài đặt | GET/POST admins; GET/PUT settings | Seed hệ thống |

## 5. Product owner decisions

Chưa ghi nhận link bài/comment PO đã được xác minh để dựa vào trong P03.
Không coi link prototype hoặc yêu cầu giữ style PA02 của Vinh là quyết định PO.
Khi dùng quyết định PO phải bổ sung link thật và nội dung áp dụng.

## 6. Libraries

Vinh đã chọn và cho phép cài trong phản hồi làm rõ P05; quyết định kỹ thuật
của Vinh, không phải xác nhận Nguyên/Tân đã review.

| Thư viện / công cụ | Phiên bản khóa | Lý do |
| --- | --- | --- |
| react, react-dom | 19.3.1 | Component/context/render app theo yêu cầu |
| react-router-dom | 7.18.7 | Browser routes, guard/layout/Back/returnTo; không framework mode |
| vite | 8.4.1 | Dev/build/preview, bundle assets, proxy /api |
| @vitejs/plugin-react | 6.3.0 | JSX/React integration và Fast Refresh |
| CSS thuần | Trong build | Giữ tokens/font/layout PA02, scope chung/feature, không thêm CSS framework |

Nguồn triển khai: [Vite preview proxy](https://vite.dev/config/preview-options.html#preview-proxy),
[Router 7 declarative routing](https://reactrouter.com/7.18.7/start/declarative/routing).
Không thêm axios/form/icon/test library vào client. Unit dùng Node built-ins;
browser check dùng Playwright/Chrome đã có ngoài repo; validator dùng Python
stdlib gửi HTML tới W3C Nu. Font Merriweather/Be Vietnam Pro local/bundled và
license; [asset sources](client/public/shared/ASSET-SOURCES.md). Mock vẫn built-ins.

## 7. Not done

Nhánh tích hợp build thành công, chạy checker HTTP 81/81 và kiểm tự động 92/92. Kiểm giao diện xuyên vai trò và W3C trên bản tích hợp này chưa chạy xong. Các ghi chú tiếp theo là lịch sử kiểm của nhánh M01 trước khi ghép.

- M01-PERSONAL-QA: tự kiểm mới build/unit30/30/browser9+extended6+media6,76measurements/4widths và19DOM.16trạng thái dựa API hiện có gồm chat404;3proposalfixtures tách rõ. W3C19mục NOT RUN do429, errors/warnings chưa có; native tab/zoom200% NOT RUN. [Checklist từng mục và manual steps](checks/pa3/vinh/personal-qa/report.md). Không suy basicDOM checks hoặc fixture thành nghiệm thu W3C/G6 thật.
- CustomerG6 names: Gitref M02 có sẵn vẫn ad1405a4a3bd8a994aa6198415a6468e9e88a2da,03-chat schedule chỉ staffId/roomId. Checkout chưa có03-chat/handler/seed; owner Nguyên cần bổ sung contract hiển thị tên/commit/bàn giao handler trước consumer. Không map ID→tên hardcode hoặc sửa backend thay owner.


- INDEX-PA02-F3: contract61b5086 và mock10a6f1a đã commit trước frontend. Source UI/tương tác PA02 và26asset copies mới đã có; build/preview, unit30/30, browser9 nhóm/76measurements tại360/768/1024/1280, extended6 nhóm và empty-spread regression đạt. Ảnh/evidence ở [report F3](checks/pa3/vinh/index-pa02-frontend/report.md). Frontend đã commit9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19 trước M01-PERSONAL-QA; không thay source trong lượt tự kiểm.
- W3C Nu cho DOM hiện tại NOT RUN do HTTP429; chưa nhận0errors. Native tab-hidden headless không tạo được document.hidden=true, kiểm event fixture riêng; cần kiểm tab thật. Native zoom200%, screen reader/browser khácChrome NOT RUN.
- G1 đọc metadata API cho video/27ảnh/3slideshow/3album, extras/reviews/process. CTA tư vấn hiện inline ở /#chat, giữ packageId qua sign-in; routes /customer/chat vẫn hoạt động trực tiếp. G3/G6 frontend dùng chung, nhưng thiếu M02 handler; CustomerG6 vẫn thiếu tên nhân sự/phòng từ API. Không nghiệm thu chat hai phía hoặc ba gói tích hợp từ UI fixtures.
- Home G2 của admin/staff/superadmin chỉ có thông tin user + navigation thật;
  các feature M02/M03/G4–G11 chưa source local, không dựng thay đồng đội.
- Full API/checker toàn index và shared-state xuyên ba gói: NOT RUN. Giữ findings
  P03 về user IDs/error409/503, booking transitions, callbacks/payment/quota
  trong handoff; baseline ba gói chưa đủ dữ liệu.
- P05 đã kiểm build, unit10/10, browser10/10 gồm modes/restart/Retry, matrix
  360/768/1280, keyboard/labels/no overflow và W3C 8 rendered screens 0 errors/
  0 warnings. Chi tiết và các fixture intercept ở [report](checks/pa3/vinh/p05-report.md).
- P06: unit5/5, G2 regression10/10, build exit0, browser8nhóm đạt, 12 phép đo
  normal/slow/error/empty tại360/768/1280; nested-empty/image-error fixture được tách rõ;
  W3C4rendered states0errors/0warnings. [Report P06](checks/pa3/vinh/p06-report.md).
- P07 unit7/7; G1/G2/P07 chung22/22, build exit0. Browser9nhóm UI checks/24width
  measurements và W3C10DOM0errors/0warnings; functional chat là response fixtures.
  Live chỉ xác nhận thiếu handler404, không phải G3 PASS. [Report P07](checks/pa3/vinh/p07-report.md).
- P08 unit6/6, regression chung28/28, build exit0; browser9nhóm/12widths UI_FIXTURE.
  HTTP live chỉ xác nhận GET/decision404 vì handler thiếu. W3C10DOM: NOT RUN do429,
  cần gửi lại rendered HTML khi dịch vụ cho phép. [Report P08](checks/pa3/vinh/p08-report.md).
- Native browser zoom 200%, screen reader, browser khác Chrome: NOT RUN.
  Chưa xác nhận review Nguyên/Tân, chưa merge hoặc chốt điểm/Done issue.

Tài liệu hiện hành: [API index](docs/api/README.md), [auth](docs/api/01-auth.md),
[catalogue](docs/api/02-catalogue.md), [handoff P08/blocker](docs/handoffs/vinh.md#pa3-m01-p08).
