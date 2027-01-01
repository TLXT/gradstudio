# GradStudio

Ứng dụng đặt lịch chụp ảnh tốt nghiệp: khách xem dịch vụ, chat với studio, thanh toán và chọn ảnh; studio xếp lịch, giao việc và quản lý booking. Client React trong `client/`, API Express trong `server/`, dữ liệu trong PostgreSQL.

## Chạy bản hiện tại

Cần Node 22.13 trở lên, Git và PostgreSQL 17. Mọi lệnh chạy từ thư mục gốc của repo.

> **Cảnh báo:** `npm run seed` và `npm test` **xóa toàn bộ dữ liệu** trong database ở `DATABASE_URL`. Chỉ dùng database local dành riêng, tên kết thúc bằng `_test`.

### 1. Cài đặt, một lần

```sh
npm ci
npm --prefix server ci --ignore-scripts
npm --prefix client ci
createdb -h 127.0.0.1 -p 5432 -U postgres gradstudio_test
cp server/.env.example server/.env
```

`createdb` hỏi mật khẩu PostgreSQL của máy bạn. Nếu máy không tìm thấy lệnh này hoặc PostgreSQL dùng cổng khác, xem [HARNESS mục 3](HARNESS.md#3-how-to-run-them).

Mở `server/.env` và sửa hai dòng, các dòng còn lại giữ như file mẫu:

- `DATABASE_URL`: thay `USER`, `PASSWORD` và cổng bằng thông tin PostgreSQL của bạn.
- `JWT_SECRET`: một chuỗi ngẫu nhiên dài.

`server/.env` đã được Git bỏ qua, không commit file này.

### 2. Nạp dữ liệu demo

```sh
npm --prefix server run seed
```

Chạy lại lệnh này khi muốn đưa dữ liệu về ban đầu.

### 3. Chạy server và client

Terminal 1, API ở cổng 3001:

```sh
npm --prefix server start
```

Terminal 2, client:

```sh
npm --prefix client run dev
```

Mở <http://127.0.0.1:5173> và đăng nhập bằng một [tài khoản demo](BACKEND.md#demo-accounts). Client chuyển `/api` tới cổng 3001.

Để xem bản build đã commit trong `client/dist/`, thay lệnh ở terminal 2 bằng lệnh dưới rồi mở <http://localhost:4173>:

```sh
npm --prefix client run preview
```

Thử thanh toán thì dùng bản build ở đúng địa chỉ `localhost:4173` và điền mã VNPay sandbox vào `server/.env`: cổng thanh toán đưa khách về địa chỉ này. Chi tiết ở [BACKEND](BACKEND.md#payments-and-reminders).

### 4. Kiểm tra

```sh
npm run format:check
npm run lint
npm test
```

`npm test` xóa dữ liệu demo, nên chạy lại bước 2 trước khi mở ứng dụng.

## Tài liệu

- [BACKEND](BACKEND.md): biến môi trường, tài khoản demo, bảng dữ liệu, luật nghiệp vụ và test.
- [HARNESS](HARNESS.md): các gate, CI, cách chạy và sự cố đã gặp.
- [FRONTEND](FRONTEND.md): route theo vai trò. Phần cách chạy ở đó là của PA03, dùng mock.
- [API](docs/api/README.md): contract. [Nghiệp vụ](docs/pa1/README.md). [DESIGN](DESIGN.md): giao diện.
- [AGENTS](AGENTS.md): quy tắc làm việc. [AI-LOG](AI-LOG.md): nhật ký. [Báo cáo tự chấm](SELF_ASSESSMENT_REPORT.md).

Lịch sử: [PA03, React với mock API](#pa03--bản-thử-tích-hợp-m01-m02-và-m03) và [PA02, HTML/CSS tĩnh](#pa02--bản-htmlcss-đã-có-giữ-để-tham-khảo-lịch-sử).

## PA03 — Bản thử tích hợp M01, M02 và M03

> Phần lịch sử. Các lệnh dưới đây chạy mock API của PA03, không phải bản hiện tại.

INDEX-PA02-F3 đã đưa bố cục/tương tác index PA02 vào React: hero/video local,
Polaroid, kệ album/lật trang/dialog, tư vấn/footer và inline chat; sửa initial/F5
không tự focus hero. [Report/ảnh/giới hạn kiểm](checks/pa3/vinh/index-pa02-frontend/report.md).

Nhánh test nối catalogue, đăng nhập và chat khách của M01 với tư vấn/booking M02 và lịch chụp/thanh toán/công việc/gallery M03. Bản React nằm trong `client/`.

Terminal 1, từ repo root:

```powershell
node mock/server.mjs
```

Terminal 2, từ repo root:

```powershell
cd client
npm ci
npm run dev
```

Mở địa chỉ Vite in ra (mặc định http://127.0.0.1:5173). Xem bản build, từ client/:

```powershell
npm run build
npm run preview
```

Preview mặc định http://127.0.0.1:4173; cả dev và preview proxy /api tới
http://localhost:3001. Mock mặc định normal, port 3001; modes/restart theo
[mock README](mock/README.md). Giao diện chỉ relative /api; không cần CORS hay API URL riêng.

Tài khoản/route thực và giới hạn: [FRONTEND](FRONTEND.md). Check G2:
`npm --prefix client test`; [báo cáo P05](checks/pa3/vinh/p05-report.md) ghi commands,
runtime, 4 modes, browser/widths, W3C rendered HTML và phần NOT RUN.
G1 checks/evidence: [báo cáo P06](checks/pa3/vinh/p06-report.md),
[handoff P06](docs/handoffs/vinh.md#pa3-m01-p06). Mốc M01 dùng `/#chat` cho tư vấn.
Bản tích hợp mở trang riêng `/customer/chat` và giữ gói qua đăng nhập.
[P07 report](checks/pa3/vinh/p07-report.md)
tách UI fixture checks và HTTP thật ở mốc M01 trước khi ghép handler/seed G3.
[P08 report](checks/pa3/vinh/p08-report.md): proposal decision UI có accept/decline,
không tự tạo booking/giữ lịch. HTTP G6/Admin NOT RUN, W3C bị429; cần retest sau tích hợp.
Dependencies Vinh đã cho phép được khóa trong client/package.json/package-lock.json;
không cài thêm framework/form/icon library.

- [AGENTS](AGENTS.md): quy tắc hiện hành ([bản cũ PA#2–PA#4](docs/history/AGENTS-pa02-pa04.md)).
- [DESIGN](DESIGN.md): giữ lịch sử/diện mạo PA02.
- [API index](docs/api/README.md): contract đã commit; P05–P07 không sửa docs/api/ hoặc mock/.
- [Handoff P07 và blocker](docs/handoffs/vinh.md#pa3-m01-p07), [prompt](brief.md#pa3-m01-p07), [AI-LOG](AI-LOG.md#pa3-m01-p07).
- Kiểm bản tích hợp bằng checker trên một mock mới và smoke test các route theo vai trò. Xem [FRONTEND](FRONTEND.md) để lấy tài khoản và URL.

## PA02 — bản HTML/CSS đã có, giữ để tham khảo lịch sử

Để xem PA02, mở `index.html` trực tiếp bằng trình duyệt từ thư mục repo.
Thông tin và checks trong phần dưới thuộc PA02, không chứng nhận PA03.
Nội dung README PA02 được giữ lại, chỉ hạ cấp heading để tách khỏi PA03.

### PA02 GradStudio

Bản mẫu HTML/CSS cho ba bước của một cuộc hẹn chụp ảnh. Linh xem dịch vụ,
studio tư vấn và tạo booking mẫu, rồi Linh xem lịch đã thống nhất và
xem khoản cọc chưa kết nối thanh toán.

#### Mở bản mẫu

Mở [index.html](index.html) trực tiếp từ thư mục đã giải nén. Cuối trang,
chọn **Nhân viên studio: Mở hội thoại** để vào [Admin](admin-scheduling.html).
Từ chân trang Admin, chọn **Lịch chụp · Góc nhìn khách** để xem
[Lịch chụp](my-appointments.html). Link Dịch vụ ở màn Lịch chụp đưa về
trang đầu. Bản mẫu dùng tài nguyên cục bộ và mở được qua `file://`.

Nội dung chính và các liên kết chạy với JavaScript tắt. Bật JavaScript để
thử chuyển album, tìm khách, tạo booking mẫu và góc studio. Nút cọc đang
disabled kèm ghi chú chưa kết nối thanh toán. Dữ liệu demo được giữ riêng trong từng trang.

#### Thành viên và phân công

| MSSV | Họ và tên | Công việc |
| --- | --- | --- |
| 24120157 | Lê Thái Vinh | Dịch vụ và chat, CSS chung, quy tắc, brief và tích hợp |
| 24120394 | Nguyễn Đặng Khôi Nguyên | Admin tư vấn và xử lý lịch |
| 24120136 | Trần Lê Xuân Tân | Lịch chụp, tài liệu prototype, AI log và báo cáo tự chấm |

#### Tài liệu và minh chứng

- [PROTOTYPE.md](PROTOTYPE.md) ghi luồng ba màn, ảnh đối chiếu và phạm vi mô phỏng.
- [AGENTS.md](AGENTS.md) ghi quy tắc dự án. [DESIGN.md](DESIGN.md) ghi token,
  typography và thành phần dùng chung.
- Đặc tả riêng cho [Dịch vụ](docs/design/services.md),
  [Admin](docs/design/admin-scheduling.md) và [Lịch chụp](docs/design/my-appointments.md).
- [docs/pa1](docs/pa1/README.md) giữ bộ tham chiếu GradStudio, có ghi tác giả
  nguồn. Minh chứng của giao diện trước đổi hướng nằm trong lịch sử Git.
- [brief.md](brief.md) lưu prompt đã dùng. [AI-LOG.md](AI-LOG.md) ghi nhật
  ký theo từng thành viên và các lượt tích hợp chung.
- [Kiểm tra lối tạo booking tĩnh và FAQ](checks/static-booking-review-2026-11-11.json)
  ghi kết quả mới nhất ở ba độ rộng với JS bật/tắt.
- [Kiểm tra ba sửa đổi trước đó](checks/three-fixes-2026-11-11.json) ghi trạng thái
  Admin, hành động khách bị khóa và cuộn trang ở ba độ rộng.
- [Kết quả kiểm chứng trước lượt sửa này](checks/review-2026-11-11.md) ghi năm vấn đề,
  phép thử thực tế và các mục chờ xác nhận. [Báo cáo tự đánh giá](SELF_ASSESSMENT_REPORT.md)
  để nhóm chốt điểm sau khi đối chiếu rubric.
- [screenshots](screenshots/) giữ chín ảnh toàn trang khi tắt JavaScript.
  [checks](checks/) giữ kết quả W3C Nu theo tệp HTML và SHA-256 của dữ liệu
  đã gửi.

#### Kiểm tra trước khi nộp

Tắt JavaScript, tải lại bằng `file://` và thử 360, 768, 1280 px. Dùng
Accessibility pane để rà landmark, heading, label và tên điều khiển.
Thử link và bàn phím, xem chữ dài, ảnh, zoom 200%, reduced motion và
tương phản trên nền thực. Khi HTML thay đổi, upload lại tệp đó lên W3C Nu
và cập nhật minh chứng theo bản cuối.

HTML5 và CSS thuần, với script tương đối có `defer` để nâng cấp tương
tác. Ba trang nạp `css/common.css` trước CSS riêng. Font và giấy phép OFL
nằm trong `assets/fonts/shared/`.
