# GradStudio — PA03 và bản PA02

## PA03 — có mock M01, chưa có ứng dụng React

P04 ngày 02/12/2026 đã có mock core/auth/catalogue, đọc seed và dùng state RAM
chung, chỉ Node built-ins; không cài dependency. Chạy từ repo root:

```powershell
node mock/server.mjs
```

Cổng mặc định 3001, `MOCK_MODE` normal/slow/error/empty; token demo còn hợp lệ
qua restart. Hiện chỉ login/me/catalogue, chưa có handler Nguyên/Tân trong checkout.
Hướng dẫn mode/state/registration và kiểm lại: [mock/README.md](mock/README.md).

React/Vite/React Router sẽ viết mới trong `client/`; hiện chưa có client/package/
lockfile/build, dev/preview/Vite proxy và browser checks **NOT RUN**. Source React
không mở bằng file://. Không viết lệnh như thể frontend đã chạy.

| Thành viên | Phạm vi PA03 |
| --- | --- |
| Lê Thái Vinh — 24120157 | M01/#25: G1, G2, G3, Customer G6; auth/catalogue/nền chung và FRONTEND. |
| Nguyễn Đặng Khôi Nguyên — 24120394 | M02/#26: G4, G5, Admin G6, G10, G11; chat/proposals/booking-transitions. |
| Trần Lê Xuân Tân — 24120136 | M03/#27: G7–G9; payments/jobs/gallery; báo cáo và dist/ZIP cuối. |

Nhóm cho Vinh dùng contract đã commit làm mốc tạm, tự quyết interface thuộc phạm
vi mình và review sau; không chờ review từng bước. Nếu phải đổi contract/schema,
người dùng commit contract trước mock/consumer. Review/sửa/retest trước nghiệm
thu/merge/Done vẫn bắt buộc, không ghi Nguyên/Tân đã duyệt khi chưa có xác nhận.

- [AGENTS](AGENTS.md), [DESIGN](DESIGN.md): rules PA03 và kế thừa diện mạo PA02.
- [API index](docs/api/README.md), [FRONTEND](FRONTEND.md): contract tạm và trạng thái tích hợp.
- [Handoff P04](docs/handoffs/vinh.md#pa3-m01-p04), [báo cáo checks](checks/pa3/vinh/p04-report.md).
- [Prompt P04](brief.md#pa3-m01-p04), [AI-LOG P04](AI-LOG.md#pa3-m01-p04); giữ lịch sử PA02/P01–P03.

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
