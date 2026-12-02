# Bước 6 · Kiểm tích hợp GS-1024

Ngày 02/12/2026, Windows. Worktree `test/pa3-integration`, HEAD `be64f4879980aad95a62e50436cbdabbc44f19a4`.
Preview `http://127.0.0.1:4173` chạy bundle `assets/index-DDLUu2-m.js` chứa
router/đăng nhập chưa commit. Mock `normal` ở `http://localhost:3001` chạy
entry và core mock chưa commit trong cùng worktree. Các PID 22836 (preview)
và 19696 (mock) giống nhau trước và sau ca. Dùng tài khoản demo từ
[FRONTEND.md](../../../FRONTEND.md#demo-accounts).

Lúc bắt đầu, `GET /api/bookings/GS-1024` trả `404 NOT_FOUND`. Hội thoại
`conv-linh-01` có tin hỏi khung 09:00, chưa có đề xuất hoặc booking.
Các chuyển trạng thái dưới đây diễn ra trong lượt kiểm trên cùng một phiên mock.

| Ca | Kết quả | Route và mã HTTP | Ảnh và điều quan sát được |
| --- | --- | --- | --- |
| Thảo gửi đề xuất | **PASS** | `/admin/conversations/conv-linh-01/schedule`, POST proposal `201` | [Giờ và tài nguyên đã gửi](screens/step6-00-thao-de-xuat.jpg), Mai 13:00–14:00, Tuấn 14:00–16:00, Phòng B ngày 24/10/2026. |
| Linh mở UI phản hồi | **FAIL** | `/` sau đăng nhập, trang mở được. UI không có lối vào hội thoại hoặc phản hồi. | [Menu tài khoản Linh](screens/step6-00-linh-thieu-ui-phan-hoi.jpg) chỉ có Lịch chụp và Nhắc lịch. |
| Linh đồng ý qua API | **PASS** | `POST /api/conversations/conv-linh-01/proposals/proposal-01/decision` → `200 accepted` | [Màn Thảo sau cập nhật](screens/step6-00-thao-da-nhan-dong-y.jpg) hiện Khách đã đồng ý và mở nút Tạo booking. |
| Tạo GS-1024 Chờ cọc 30% | **PASS** | `POST /api/bookings` → `201`, `/bookings/GS-1024` từ GET booking `200` | [Chi tiết GS-1024 của Linh](screens/step6-01-gs-1024-cho-coc.jpg) hiện Chờ cọc 30% và 540.000 ₫. |
| Cọc thử thất bại | **PASS** | `/payments/result/pay-GS-1024-deposit-1`, POST test-result `200` | [Kết quả thất bại](screens/step6-02-coc-that-bai-van-cho-coc.jpg) vẫn hiện Chờ cọc 30%. `200` là mã mock nhận kết quả thử. |
| Cọc thử thành công và nhắc lịch | **PASS** | `/payments/result/pay-GS-1024-deposit-2`, POST test-result `200` và `/account/reminders` | [Đã đặt lịch và đã thanh toán cọc](screens/step6-03a-coc-thanh-cong-da-dat-lich.jpg), [nhắc lịch cho GS-1024](screens/step6-03b-nhac-lich-gs-1024.jpg) hiển thị mốc 13:00 ngày 24/10/2026. |
| Mai thấy việc makeup | **PASS** | `/staff/jobs/job-GS-1024-makeup`, GET job `200` | [Việc của Mai](screens/step6-04a-mai-viec-makeup.jpg) hiện GS-1024 và 13:00–14:00. |
| Tuấn thấy việc chụp | **PASS** | `/staff/jobs/job-GS-1024-shoot`, GET job `200` | [Việc của Tuấn](screens/step6-04b-tuan-viec-chup.jpg) hiện GS-1024, Phòng B, 14:00–16:00. |
| Tuấn hoàn tất việc và upload | **PASS** | `/staff/jobs/job-GS-1024-shoot`, PATCH job `200` hai lượt, `POST /api/jobs/job-GS-1024-shoot/previews` → `201` | [Hoàn tất và upload](screens/step6-05-tuan-hoan-tat-va-upload.jpg) hiện Đã hoàn thành và thông báo đã thêm ảnh. File thử là `screenshots/my-appointments-360.png`. |
| Linh thấy preview mới | **PASS** | `/bookings/GS-1024/gallery`, GET gallery `200` | [Gallery trước upload](screens/step6-06a-gallery-truoc-upload.jpg) trống. [Gallery sau upload](screens/step6-06b-linh-thay-preview-moi.jpg) hiện Ảnh 01 và ảnh tải thành công. API trả `preview-GS-1024-1`. |
| Đối chiếu byte ảnh tải lên và ảnh hiển thị | **NOT RUN** | Mock trả ảnh minh họa `/demo/gs-1027-final.webp` cho bản ghi preview mới. | Bằng chứng xác nhận bản ghi gắn đúng booking và ảnh minh họa hiển thị. |

Cuối lượt, `GS-1024` là `booked`, cọc `paid`, gallery có một preview. Mock
và preview tiếp tục chạy với state đó.
