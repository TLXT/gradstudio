# Góc studio và album ảnh PA03

Ngày 02/12/2026. Worktree `test/pa3-integration`, nền `cb3cf2c`
và diff giao diện chưa commit. Build Vite 7.3.8 phục vụ tại
`http://127.0.0.1:4173`.

| Ca | Kết quả | Quan sát |
| --- | --- | --- |
| Dịch vụ → Xem bộ ảnh → Góc studio | **PASS** | Mở ảnh tham khảo, đổi ảnh bằng nút hoặc mũi tên, đóng bằng Escape và trả focus. Lối Thử máy ảnh đưa qua đăng nhập Linh và mở Lịch chụp. |
| Dây treo và khay ảnh | **PASS** | Thả bằng kẹp hoặc kéo kẹp xuống khay, kéo tay nắm ảnh về kẹp. Chọn ảnh trong khay bằng Space rồi gõ 1 để treo. Chọn ảnh mới rồi bấm kẹp đang có ảnh đưa ảnh cũ xuống khay. |
| Máy ảnh và màu phim | **PASS** | Enter bắt đầu in và focus còn trên máy sau khi ảnh xuất hiện. In tấm đen trắng và hoài niệm từ ảnh local. Tắt chuyển động vẫn in được. |
| Giới hạn và sắp lại | **PASS** | Đủ chín ảnh thì máy báo giới hạn. Nút Sắp lại khôi phục ba kẹp và khay trống, giữ tùy chọn tắt chuyển động. |
| Gallery | **PASS** | Mở lớn ảnh GS-1024, Escape đóng và trả focus. Checkbox giữ nguyên giá trị khi xem ảnh. |
| Kích thước | **PASS** | Màn Góc studio và album ở 360 và 1280 px. Đối chiếu kích thước JPEG đã lưu. |
| Các ca khác | **NOT RUN** | Chạm và kéo trên điện thoại thật, reduced motion của hệ điều hành, W3C Nu và chạy lại các luồng nghiệp vụ đầy đủ. |

| Màn | 360 px | 1280 px |
| --- | --- | --- |
| Góc studio sau khi in và treo ảnh | [360](studio-photos-screens/goc-studio-360.jpg) | [1280](studio-photos-screens/goc-studio-1280.jpg) |
| Album Dịch vụ | [360](studio-photos-screens/bo-anh-dich-vu-360.jpg) | [1280](studio-photos-screens/bo-anh-dich-vu-1280.jpg) |

Góc studio dùng ảnh minh họa và giữ vị trí ảnh trong phiên màn hình.
Ảnh Gallery tiếp tục lấy từ API của booking. Nguồn ba ảnh và máy ảnh của
prototype nằm trong [PROTOTYPE.md](../../../PROTOTYPE.md#nguồn-ảnh-và-video)
và `my-appointments.html`.

## Cầm trực tiếp vào Polaroid

Kiểm lại bản build Vite 7.3.8 tại preview 4173 với tài khoản demo Linh. Ảnh chụp lúc đang giữ và kéo nghiêng tấm thứ hai trên dây.

| Ca | Kết quả | Quan sát |
| --- | --- | --- |
| Giữ và lắc bằng chuột ở 360 và 1280 px | **PASS** | Ảnh theo con trỏ và nghiêng trái/phải. Kéo từ kẹp xuống khay và lên lại bằng chính tấm ảnh. Thả ảnh không mở hộp xem. |
| Bấm nhẹ, bàn phím và hủy kéo | **PASS** | Click hoặc Enter mở ảnh lớn, Escape đóng và trả focus. Escape khi kéo giữ nguyên vị trí ảnh. Space và phím 2 vẫn treo ảnh lên kẹp thứ hai. |
| Cảm ứng mô phỏng ở 360 × 760 px | **PASS** | Lắc qua lại, kéo và thả theo hai chiều. Chạm ngay sau khi thả vẫn mở ảnh lớn. |
| Giảm chuyển động mô phỏng | **PASS** | Khi trình duyệt báo prefers-reduced-motion, ảnh vẫn kéo được và giữ góc 0°. |
| Điện thoại thật | **NOT RUN** | Kiểm thử cảm ứng dùng mô phỏng trên Edge. |

Ảnh minh chứng [360 px](studio-photos-screens/cam-anh-360.jpg) và [1280 px](studio-photos-screens/cam-anh-1280.jpg).
