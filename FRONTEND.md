# FRONTEND — GradStudio PA03

P06 ngày 02/12/2026: catalogue G1 công khai đã có đủ các phần dữ liệu API;
G2 đã kiểm lại với 5 demo accounts/4 roles. Mốc trước P06: 590a36dd; source P06 chưa commit.
M02 ở PR #28 đã đọc trong P03, chưa có ở checkout; chưa có contract/PR Tân.
**Baseline/tích hợp ba gói CHƯA ĐỦ DỮ LIỆU**; không ghi đã được đồng đội duyệt.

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
| / | Public, mọi role | G1/P06 | GET /api/catalogue; /auth/me nếu có token lưu | catalogue seed; đủ studio/services/packages/extras/photos/reviews/process |
| /sign-in | Public | G2 | POST /api/auth/login; GET /api/auth/me khi khôi phục | 5 demo accounts; đã login thì về role home hoặc returnTo nội bộ |
| /customer | customer | G2 home | GET /api/auth/me khi restore | customer-linh; sau login, chưa chat/booking |
| /admin | admin | G2 home | GET /api/auth/me khi restore | admin-thao; chưa gắn feature M02 |
| /staff | staff | G2 home | GET /api/auth/me khi restore | staff-mai/staff-tuan; chưa gắn feature M03 |
| /superadmin | superadmin | G2 home | GET /api/auth/me khi restore | user-superadmin; chưa gắn G11 |
| /forbidden | Mọi role/public | G2 sai quyền | Không request riêng | Guard chuyển tới khi login sai role; có link về trang hợp lệ |
| /missing (ví dụ wildcard) | Public/mọi role | G2 NotFound | Không request riêng | Chưa đăng ký path → màn NotFound |

Login/logout dùng context chung; route protected chưa login về /sign-in và
giữ returnTo. ReturnTo chỉ thuộc danh sách route đã đăng ký, cùng app, không
API/sign-in/unknown URL; target sai role hiện Forbidden. Guard chờ /me; network
hoặc 500 giữ token + Retry, chỉ 401 mới xóa phiên. Logout không gọi API chưa có.

Chỉ catalogueRoutes được bàn giao trong checkout; chưa đăng ký đường dẫn/chat/
booking/accounts/settings của Nguyên hoặc payment/jobs/gallery của Tân.
Inventory PR #28 trước đây ở [handoff P03](docs/handoffs/vinh.md#pa3-m01-p03),
không coi đó là browser routes đã hoạt động. Handoff source/route exports thật
cần tới Vinh để nhập router, role guard và returnTo registry trước kiểm tích hợp.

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

- G1 public catalogue đã đọc đủ studio/services/packages/extras/photos/reviews/process
  từ API. CTA /customer qua sign-in/returnTo hoạt động; Customer G3/G6 chưa có.
  Không tự dựng video/album nhiều trang PA02 vì contract chưa có metadata đó.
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
- Native browser zoom 200%, screen reader, browser khác Chrome: NOT RUN.
  Chưa xác nhận review Nguyên/Tân, chưa merge hoặc chốt điểm/Done issue.

Tài liệu hiện hành: [API index](docs/api/README.md), [auth](docs/api/01-auth.md),
[catalogue](docs/api/02-catalogue.md), [handoff P05](docs/handoffs/vinh.md#pa3-m01-p05).
