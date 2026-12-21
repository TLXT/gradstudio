# T52 · Nhật ký lịch chụp · 22/12/2026

M03 Trần Lê Xuân Tân 24120136 · PA04 · Refs #35 · Mốc trước sửa `01faaec`.

## Môi trường và tái hiện

- `npm --prefix client test` đạt 10/10 bài nền chung. Build Vite và chạy preview từ thư mục tạm ngoài repo. Không dùng hoặc ghi vào dist đang thay đổi.
- Dùng Edge headless với Playwright sẵn trên máy. Khởi động `createMockServer({ mode: 'normal' })` ở cổng cục bộ trống và proxy Vite vào đó. Đăng nhập Linh bằng API mock, mở `/bookings`. Chạy tay với `node mock/server.mjs` và `npm --prefix client run dev` như README khi cổng 3001 trống.
- Dữ liệu kiểm thử cùng ngày chỉ bổ sung trong phản hồi GET /api/bookings trên trình duyệt. Sao chép GS-1030 thành GS-1024, thay giờ makeup thành 13–14h và giờ chụp thành 14–16h theo seed PA04. Các thử nghiệm thay trạng thái, đồng hồ hoặc phản hồi được nêu riêng dưới đây. Không sửa mock hay tạo giao dịch.
- Ảnh chụp đầu trang [360 px](360.png), [768 px](768.png), [1280 px](1280.png). Cả ba và 1024 px có một h1, chiều rộng cuộn bằng viewport. Không thấy nút, link hoặc summary hiển thị dưới 44 px trong main ở lần đo trang đầu. Chi tiết GS-1031 kiểm ở 361 px.

## Kết quả trên bản build

| Thao tác | Kết quả quan sát |
| --- | --- |
| Đổi phiếu cả ở đầu trang và bên dưới cuộn phim | 07:50 cho GS-1030, 12:50 cho GS-1024. Đúng mã trên [vé và lịch trình](desk.png) cùng hộp xác nhận cọc. Đóng bằng Escape trước khi mở VNPay. |
| Đánh dấu việc, nhập địa chỉ, ghim ảnh và ghi chú GS-1024 | URL Maps mã hóa đúng địa chỉ. Trang phong cách có ảnh. GS-1030 giữ ô chưa chọn. F5 đúng phiếu, checklist và ghi chú GS-1024. Ghi chú chi tiết GS-1031 đọc lại được từ danh sách. |
| Tới ngày 25/10, gợi ý, ngày có lịch tiếp theo, [lịch tháng](month.png), Hôm nay | Ngày trống không có vé, sổ hoặc hộp thanh toán. Chuyển sang ngày có lịch, hiện nút Chọn ảnh khi gallery cho phép. |
| Giả lập 26/10/2026 00:30 giờ Việt Nam, gallery GS-1033 trả danh sách rỗng | [Còn 3 ngày tới 29/10](countdown.png), nút Xem lịch trình. Không sửa ngày seed. |
| Đổi trạng thái GS-1030 thành cancelled, GS-1032 thành completed trong phản hồi danh sách | Phiếu hủy không có nút in, hộp cọc hay sổ. Phiếu hoàn thành có Xem album và tiến độ 100%. |
| [Lật ảnh, viết lời nhắn](studio.png), treo, mở [toàn màn hình](expanded.png), in thêm, Escape, F5 | Khôi phục 3 ảnh, 1 ảnh treo và lời nhắn. Thử riêng với minh họa ở 1280 px, tọa độ trái/trên, mặt ảnh và số kẹp của cả hai ảnh giống hệt trước và sau F5. |
| Bỏ can thiệp danh sách, dùng mock gốc. Phím 2, tháo kẹp, kéo thả sang kẹp 1 và in tổng cộng 10 lần | [Khay giữ 9 ảnh, 1 ảnh treo](nine.png). Thư viện chỉ có một preview vẫn in tiếp được. |
| Bật giảm chuyển động, sau đó thử lại với chuyển động bình thường | Chuyển được các trang sổ ở cả hai chế độ. Sau khi cuộn nhanh từ sổ và bấm máy, opacity của ảnh in là 0 ở khoảng 200 ms và 1 ở khoảng 1850 ms. |
| Chặn GET danh sách ở trình duyệt để thêm 1,5 giây trễ, trả 500 rồi trả normal khi Thử lại, và trả [] | Có khung chờ, lỗi và khôi phục vé không tải lại trang, danh sách rỗng không còn vé hoặc hộp thanh toán. 500 chủ động là lỗi dự kiến. |

## Giới hạn

NOT RUN với Express/PostgreSQL PA04, VNPay, Google Maps bên ngoài, điện thoại thật, zoom trình duyệt 200%, W3C Nu, restart mock và toàn bộ ma trận vai trò. Bài thử lỗi/chậm/rỗng chỉ thay phản hồi danh sách trong trình duyệt. Nhánh server này còn thiếu catalogue, cần kiểm lại ghim ảnh sau tích hợp. Chưa có địa chỉ chính thức trong API. Bố cục và sổ lưu trên trình duyệt, không đồng bộ thiết bị.
