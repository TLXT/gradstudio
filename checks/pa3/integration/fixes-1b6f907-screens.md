# Ảnh GradStudio PA3 sau sửa

Build từ test/pa3-full ở 1b6f907 cộng diff trước audit và diff sửa mới. Đối chiếu source/dist trong fixes-1b6f907-published.txt.

| Ảnh | Route | Vai trò | Mode | Width | Thao tác và kết quả |
| --- | --- | --- | --- | ---: | --- |
| [fixes-1b6f907-g1-360.png](screens/fixes-1b6f907-g1-360.png) | / | visitor | normal | 360 | Catalogue và khung ảnh do API cấp. |
| [fixes-1b6f907-g1-768.png](screens/fixes-1b6f907-g1-768.png) | / | visitor | normal | 768 | Catalogue và khung ảnh do API cấp. |
| [fixes-1b6f907-g1-1280.png](screens/fixes-1b6f907-g1-1280.png) | / | visitor | normal | 1280 | Catalogue và khung ảnh do API cấp. |
| [fixes-1b6f907-g5-clash.png](screens/fixes-1b6f907-g5-clash.png) | /admin/conversations/conv-linh-01/schedule | thao | normal | 1280 | Thảo kiểm 09:00, Mai bận và có giờ thay thế. |
| [fixes-1b6f907-g6-linh-ten-tai-nguyen.png](screens/fixes-1b6f907-g6-linh-ten-tai-nguyen.png) | /customer/chat/conv-linh-01 | linh | normal | 1280 | Linh thấy Mai, Tuấn và Phòng B từ API. |
| [fixes-1b6f907-g7-gs-1024-uu-tien.png](screens/fixes-1b6f907-g7-gs-1024-uu-tien.png) | /bookings | linh | normal | 1280 | Booking mới cập nhật GS-1024 hiện trước GS-1030 ở hero và vé. |
| [fixes-1b6f907-g7-gs-1024-coc-fail.png](screens/fixes-1b6f907-g7-gs-1024-coc-fail.png) | /payments/result/pay-GS-1024-deposit-1 | linh | normal | 1280 | Cọc fail và booking Chờ cọc 30%. |
| [fixes-1b6f907-g7-gs-1024-coc-success.png](screens/fixes-1b6f907-g7-gs-1024-coc-success.png) | /payments/result/pay-GS-1024-deposit-2 | linh | normal | 1280 | Cọc success và booking Đã đặt lịch. |
| [fixes-1b6f907-g9-gs-1024-preview.png](screens/fixes-1b6f907-g9-gs-1024-preview.png) | /bookings/GS-1024/gallery | linh | normal | 1280 | Ảnh mới hiển thị trong đúng gallery GS-1024. |
| [fixes-1b6f907-g9-gs-1024-nhan-anh-360.png](screens/fixes-1b6f907-g9-gs-1024-nhan-anh-360.png) | /bookings/GS-1024/gallery | linh | normal | 360 | Đã nhận ảnh, chú thích nằm dưới ảnh và booking Hoàn thành. |
| [fixes-1b6f907-g9-gs-1024-nhan-anh-768.png](screens/fixes-1b6f907-g9-gs-1024-nhan-anh-768.png) | /bookings/GS-1024/gallery | linh | normal | 768 | Đã nhận ảnh, chú thích nằm dưới ảnh và booking Hoàn thành. |
| [fixes-1b6f907-g9-gs-1024-nhan-anh-1280.png](screens/fixes-1b6f907-g9-gs-1024-nhan-anh-1280.png) | /bookings/GS-1024/gallery | linh | normal | 1280 | Đã nhận ảnh, chú thích nằm dưới ảnh và booking Hoàn thành. |
| [fixes-1b6f907-studio-reset-360.png](screens/fixes-1b6f907-studio-reset-360.png) | /bookings | linh | normal | 360 | Đặt lại studio, không còn img trống trong DOM. |
| [fixes-1b6f907-slow-nhac-lich.png](screens/fixes-1b6f907-slow-nhac-lich.png) | /account/reminders | linh | slow | 360 | Loading của Nhắc lịch trong lúc chờ mock slow. |
| [fixes-1b6f907-error-before-retry.png](screens/fixes-1b6f907-error-before-retry.png) | /bookings | linh | error | 360 | Khách thấy lỗi 500 ở danh sách booking. |
| [fixes-1b6f907-error-after-retry.png](screens/fixes-1b6f907-error-after-retry.png) | /bookings | linh | normal | 360 | Cùng tab tải lại booking sau khi mock về normal. |
| [fixes-1b6f907-empty-catalogue.png](screens/fixes-1b6f907-empty-catalogue.png) | / | linh | empty | 360 | Bộ ảnh tham khảo có empty state, không còn ảnh tĩnh. |
| [fixes-1b6f907-empty-staff-upload.png](screens/fixes-1b6f907-empty-staff-upload.png) | /staff/jobs/job-GS-1031-edit | tuan | empty | 360 | Staff edit thiếu MIME, hiện thông báo và ẩn form upload. |
