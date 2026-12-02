# Kiểm giao diện PA03 theo prototype PA02

Ngày 02/12/2026. Worktree `test/pa3-integration`, HEAD `cb3cf2c` cùng diff
giao diện chưa commit. Đã đối chiếu `index.html`, `admin-scheduling.html`,
`my-appointments.html` và 9 ảnh PA02 ở 360, 768, 1280 px trước khi chỉnh.
Preview dùng `npm.cmd run build` và vẫn chạy tại `http://127.0.0.1:4173`.

## Kết quả thực tế

| Ca | Kết quả | Quan sát |
| --- | --- | --- |
| Dịch vụ và ảnh local | **PASS** | Nút Xem gói chụp tới đúng `#goi-chup`. Poster tải được. Cả ba ảnh WebP đặt tại đường dẫn contract trả `200 image/webp`. Danh mục `404` hiện lỗi và nút Thử lại chạy lại request. |
| Khách mở hội thoại | **PASS** | Từ Chat với studio trên trang dịch vụ, đăng nhập Linh quay về hội thoại. Thử gửi rỗng báo sát ô nhập. Gửi tin tư vấn mẫu tạo hội thoại `201` và hiện nội dung. |
| Admin tư vấn và tạo booking | **PASS** | Hội thoại → Kiểm tra lịch → Kiểm tra tài nguyên → Gửi đề xuất `201` → Linh bấm Đồng ý lịch `200` → Thảo cập nhật phản hồi → Tạo booking `201` → Xem booking GS-1024 → Về hội thoại. |
| Lịch, thanh toán thử và quay lại | **PASS** | Danh sách → chi tiết GS-1024 → cọc thử. Chưa chọn kết quả báo cạnh radio. Thất bại giữ Chờ cọc 30%; lần tiếp thành công chuyển Đã đặt lịch. Cả hai kết quả có link về booking, từ chi tiết trở lại danh sách. |
| Gallery và Staff | **PASS** | Chi tiết → Thư viện ảnh → Về lịch chụp. Gallery 4173 tải ảnh mô phỏng đã có từ Bước 6. Tuấn vào danh sách, mở việc chụp GS-1024 rồi quay lại bằng Tất cả công việc. |
| Responsive sau chỉnh | **PASS** | 9 màn ở 360 và 1280 px có một H1, không tràn ngang. Đã kiểm kích thước thực của 18 JPEG. |
| Danh mục gói có dữ liệu và tư vấn từ thẻ gói | **NOT RUN** | Mock hiện trả `404` cho `GET /api/catalogue`. Chưa có phản hồi thực tế để kiểm layout thẻ, ảnh theo ID, số tiền và lối tư vấn từng gói. |
| Ca ngoài lượt | **NOT RUN** | Thanh toán 70%, Nhận ảnh, upload mới, chạy lại toàn bộ checker HTTP, W3C Nu, zoom 200% và kiểm responsive bản chỉnh ở 768 px. |

Ca ghi dữ liệu chạy trên mock normal cách ly với seed gốc, dùng cùng bundle
Vite mới. Hai dịch vụ kiểm thử tạm đã dừng. Preview 4173 và mock 3001 giữ
nguyên tiến trình, GS-1024 trên phiên đó vẫn đã cọc và có `preview-GS-1024-1`.

## Ảnh trình duyệt

| Màn | Route | 360 px | 1280 px |
| --- | --- | --- | --- |
| Dịch vụ | `/dich-vu` | [360](ui-pa02-screens/services-360.jpg) | [1280](ui-pa02-screens/services-1280.jpg) |
| Hội thoại Admin | `/admin/conversations/conv-linh-01` | [360](ui-pa02-screens/admin-hoi-thoai-360.jpg) | [1280](ui-pa02-screens/admin-hoi-thoai-1280.jpg) |
| Lịch tài nguyên và booking Admin | `/admin/conversations/conv-linh-01/schedule` | [360](ui-pa02-screens/admin-kiem-tra-lich-360.jpg) | [1280](ui-pa02-screens/admin-kiem-tra-lich-1280.jpg) |
| Hội thoại Linh sau khi đồng ý | `/conversations/conv-linh-01` | [360](ui-pa02-screens/linh-hoi-thoai-360.jpg) | [1280](ui-pa02-screens/linh-hoi-thoai-1280.jpg) |
| Danh sách lịch chụp | `/bookings` | [360](ui-pa02-screens/lich-chup-danh-sach-360.jpg) | [1280](ui-pa02-screens/lich-chup-danh-sach-1280.jpg) |
| Vé hẹn, timeline và chi phí | `/bookings/GS-1024` | [360](ui-pa02-screens/lich-chup-chi-tiet-360.jpg) | [1280](ui-pa02-screens/lich-chup-chi-tiet-1280.jpg) |
| Việc chụp của Tuấn | `/staff/jobs/job-GS-1024-shoot` | [360](ui-pa02-screens/staff-cong-viec-360.jpg) | [1280](ui-pa02-screens/staff-cong-viec-1280.jpg) |
| Gallery có ảnh xem trước | `/bookings/GS-1024/gallery` | [360](ui-pa02-screens/gallery-360.jpg) | [1280](ui-pa02-screens/gallery-1280.jpg) |
| Cổng thanh toán thử đang chờ | `/payments/test/pay-GS-1030-deposit-1` | [360](ui-pa02-screens/thanh-toan-thu-360.jpg) | [1280](ui-pa02-screens/thanh-toan-thu-1280.jpg) |

Ảnh cổng thử dùng phiên đang chờ của GS-1030 trên mock cách ly. Hai kết quả
cọc được thử với GS-1024. Ảnh Staff và gallery dùng dữ liệu đã lưu ở Bước 6.
Poster và ba ảnh catalogue tái sử dụng các file có nguồn trong
[PROTOTYPE.md](../../../PROTOTYPE.md#nguồn-ảnh-và-video).
