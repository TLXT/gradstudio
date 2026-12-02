# GradStudio — PA03 và bản PA02

## PA03 — G1/G2, frontend Customer chat/proposal P07–P08 và mock M01

INDEX-PA02-F3 đã đưa bố cục/tương tác index PA02 vào React: hero/video local,
Polaroid, kệ album/lật trang/dialog, tư vấn/footer và inline chat; sửa initial/F5
không tự focus hero. [Report/ảnh/giới hạn kiểm](checks/pa3/vinh/index-pa02-frontend/report.md).

P06 đã có G1 công khai: studio/services/packages/extras/photos/reviews từ API,
loading/error Retry/empty cả nested lists. P05 G2/login/home bốn roles được giữ;
frontend chat/request P07 đã có nhưng handler Nguyên chưa checkout nên HTTP chat404,
CustomerG6 đã có frontend phản hồi qua API, còn thiếu contract tên nhân sự/phòng cho Customer; G3/G6 hai phía và feature Nguyên/Tân chưa nghiệm thu. Node >=22.12 (đã dùng 24.14.1/24.22.1); không mở client bằng file://.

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
[handoff P06](docs/handoffs/vinh.md#pa3-m01-p06). CTA tư vấn hiện mở /?packageId=…#chat,
giữ gói qua đăng nhập rồi quay lại; /customer/chat vẫn có để mở trực tiếp. [P07 report](checks/pa3/vinh/p07-report.md)
tách UI fixture checks và HTTP thật; cần Nguyên bàn giao handler/seed trước chạy G3.
[P08 report](checks/pa3/vinh/p08-report.md): proposal decision UI có accept/decline,
không tự tạo booking/giữ lịch. HTTP G6/Admin NOT RUN, W3C bị429; cần retest sau tích hợp.
Dependencies Vinh đã cho phép được khóa trong client/package.json/package-lock.json;
không cài thêm framework/form/icon library.

- [AGENTS](AGENTS.md), [DESIGN](DESIGN.md): giữ lịch sử/diện mạo PA02.
- [API index](docs/api/README.md): contract đã commit; P05–P07 không sửa docs/api/ hoặc mock/.
- [Handoff P07 và blocker](docs/handoffs/vinh.md#pa3-m01-p07), [prompt](brief.md#pa3-m01-p07), [AI-LOG](AI-LOG.md#pa3-m01-p07).
- M02/M03 chưa có source local. Baseline ba gói chưa đủ dữ liệu; review/sửa/retest trước merge/Done vẫn cần.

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
