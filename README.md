# GradStudio — PA03 và bản PA02

## PA03 — đang chuẩn bị tài liệu

PA03 được giao viết mới bằng React, Vite và React Router trong `client/`.
Tại bước P01 ngày 02/12/2026, repo chưa có `client/`, `mock/`, `docs/api/`,
package/lockfile hay bản build PA03. Lượt này chỉ sửa tài liệu; chưa tạo ứng dụng,
server giả hoặc cài thư viện. Chưa có kết quả chạy/build/test PA03.

PA03 cần chạy ứng dụng bằng công cụ dự án và server giả theo contract,
không mở source React bằng `file://`. Hướng dẫn lệnh cụ thể sẽ được bổ sung
sau khi source, dependencies và scripts thực sự tồn tại và đã kiểm tra.
Trạng thái dev/preview/build/mock/contract checker: **NOT RUN**.

Thứ tự triển khai: thống nhất và commit/review contract → viết/commit mock
→ frontend gọi API. Frontend chỉ gọi relative `/api`; không tự sửa contract
hoặc mock để UI chạy. Mỗi người làm contract/mock/frontend/checks phần mình.

| Thành viên | Phạm vi PA03 |
| --- | --- |
| Lê Thái Vinh — 24120157 | M01/#25: G1, G2, G3, Customer G6; điều phối nền chung và FRONTEND. |
| Nguyễn Đặng Khôi Nguyên — 24120394 | M02/#26: G4, G5, Admin G6, G10, G11; chat/proposals/booking-transitions. |
| Trần Lê Xuân Tân — 24120136 | M03/#27: G7–G9; payments/jobs/gallery; tổng hợp báo cáo và dist/ZIP cuối. |

- [AGENTS.md](AGENTS.md): quy tắc PA03, ownership, contract/mock và cách ghi nhận.
- [DESIGN.md](DESIGN.md): PA03 kế thừa diện mạo/bố cục PA02 theo yêu cầu Vinh;
  giữ phần PA02 gốc để tra cứu. Cách tổ chức CSS, routes và thư viện còn cần thống nhất.
- [Handoff Vinh](docs/handoffs/vinh.md): thay đổi P01, bổ sung quyết định kế thừa
  thiết kế PA02 và các nội dung kỹ thuật chờ Nguyên/Tân xác nhận.
- [brief.md](brief.md#pa3-m01-p01): nguyên văn message P01, giữ prompt PA02.
- [AI-LOG.md](AI-LOG.md#pa3-m01-p01): log P01 dưới `## PA#3`, giữ entries PA02.

`FRONTEND.md`, resource contracts và hướng dẫn chạy PA03 sẽ được chuẩn bị
ở các bước sau; P01 không tạo file rỗng để lấp cấu trúc.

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
