# Đề xuất cải thiện UI và thao tác G7–G9 · 22/12/2026

Ngày 22/12 Tân yêu cầu "Làm theo thứ tự". Đã làm: B1, B2, B3, A1, A2, A3, A4, C1, C2.
C3 có sẵn (về lại trang thì danh sách tự tải lại). Cùng ngày làm thêm nhóm 4: B4, B5, B7, C5.
Sau đó làm nốt B6, B8, B9, C4, C6. Tất cả mục trong đề xuất đã làm. Giao diện vẫn theo bản FE PA3
(nhật ký ảnh); các đề xuất chỉ làm thao tác thật hơn và mượt hơn, không đổi bố cục.

## Hiện trạng đo được (1280×900, nhánh `tan/pa4-t-payments-step1`)

| Chỗ | Code | Quan sát |
| --- | --- | --- |
| Cuộn phim ngày | `customer-bookings/DateFilm.jsx`, `css/my-appointments.css` (`.appointments-film-*`) | Chỉ khung chọn trượt qua 7 ô đứng yên; dải phim và lỗ phim không chạy. Kéo chỉ trong tuần hiện tại. Thả tay thì nhảy thẳng vào ô (chuyển cảnh 320 ms), không có quán tính. |
| Chọn ngày không có lịch | `AppointmentNotebookPage.jsx` | Kéo sang 22/10: mọi thẻ cuộc hẹn biến mất, chỉ còn "Chưa có lịch chụp nào ở mục này". |
| Góc ảnh lưu niệm | `studio-photos/mountStudio.js` | Đã có trọng lực, va chạm, xoay quanh điểm cầm, ném khi thả. Sau 2 lần bấm máy ảnh: một ảnh **đứng lơ lửng** giữa khung (y=493 trong khung 452–1011), che dòng đếm "0/9 ảnh". |
| Khung chứa ảnh | `.appointments-studio` | Cao 559 px, ảnh rơi xuống đáy (y=877) xa dây phơi, ra ngoài màn hình 900 px. |
| Vận tốc khi ném | `mountStudio.js` dòng ~520 | Lấy từ một lần di chuyển cuối, nên cú ném lúc mạnh lúc không. |
| Va chạm | `contacts()` | Dùng hộp bao thẳng của ảnh đã xoay, nên ảnh nghiêng chồng lên nhau có khe hở hoặc đè mép. |
| Thanh toán | `payments/payment-start.jsx`, `payments/routes.jsx` | Bấm cọc là rời trang sang VNPay ngay. Trang kết quả là thẻ chữ đơn giản, khác hẳn phong cách nhật ký. |
| Header ở khung hẹp (430 px) | `client/src/app/` (file chung của Vinh) | Chữ "GradStudio" đè lên tên người dùng. Chỉ báo Vinh, không tự sửa. |

## Đề xuất

Mức công: S ≈ dưới 1 giờ, M ≈ 2–3 giờ, L ≈ nửa ngày trở lên.

### A. Cuộn phim ngày thật như cuộn phim

1. **Dải phim chạy, khung đứng yên (M).** Khung chọn cố định ở giữa; dải phim gồm tuần trước, tuần này và tuần sau trượt bên dưới, kéo theo đúng ngón tay 1:1. Lỗ phim ở viền chạy cùng dải (`background-position` theo độ dời). Qua mép tuần thì nạp thêm tuần, nhãn tháng đổi khi sang tháng mới.
2. **Quán tính và hút vào ô (M).** Ước lượng vận tốc từ các điểm con trỏ trong 80 ms cuối; thả tay thì dải trượt tiếp, chậm dần, rồi hút vào ngày gần nhất bằng lò xo có giảm chấn (không nảy quá). Ở mép có hiệu ứng dây thun.
3. **Lăn chuột ngang, trackpad và rung nhẹ (S).** Nhận `wheel` ngang; trên điện thoại rung 5 ms mỗi khi qua một ngày (`navigator.vibrate`, máy không hỗ trợ thì bỏ qua).
4. **Ngày không có lịch không xóa danh sách (S).** Giữ thẻ cuộc hẹn, hiện dòng "Không có lịch ngày 22/10 · Gần nhất: Thứ Bảy 24/10" kèm nút nhảy tới.
5. **Giữ nguyên phần truy cập:** phím mũi tên, Home, End, nút ←/→, `aria-pressed`. Khi bật giảm chuyển động: không quán tính, hút ngay.

### B. Ảnh có vật lý thật hơn

1. **Sửa lỗi trước (S).** Ảnh lơ lửng: khi vòng mô phỏng dừng (giới hạn 2,4 s hoặc trang bị ẩn) phải xếp ảnh xuống đáy, không để giữa chừng. Giảm chiều cao khung chứa còn khoảng 260–300 px để ảnh rơi gần dây phơi và nằm trong màn hình. Không để ảnh che dòng đếm.
2. **Bước thời gian cố định (S).** Mô phỏng theo bước 1/120 s cộng dồn, để máy nhanh hay chậm thì ảnh rơi như nhau.
3. **Ném đúng lực (S).** Vận tốc và vận tốc quay lấy trung bình 80 ms cuối; lực quay theo khoảng cách từ điểm cầm tới tâm ảnh (đã có công thức mô-men, chỉ cần đổi nguồn vận tốc).
4. **Cầm ảnh có độ nhấc (M).** Khi cầm: ảnh to lên khoảng 4%, bóng đổ xa và mờ hơn theo độ cao, nghiêng nhẹ 3D theo hướng kéo (`perspective` + `rotateX`/`rotateY` theo vận tốc). Khi thả: bóng thu lại lúc chạm đáy.
5. **Ảnh treo đung đưa (M).** Ảnh trên kẹp là con lắc quanh kẹp, dao động tắt dần khi vừa treo, khi bị ảnh khác chạm, hoặc khi cuộn trang nhanh (gió nhẹ).
6. **Dây phơi võng theo sức nặng (M).** Dây là đường cong, võng thêm theo số ảnh treo; vị trí kẹp đi theo đường cong.
7. **Giấy rơi như giấy (S).** Lực cản không khí lớn hơn khi rơi nhanh, thêm dao động ngang nhỏ để ảnh lả lướt chứ không rơi như đá.
8. **Va chạm theo hình chữ nhật xoay (L).** Dùng định lý trục tách (SAT) cho hai hình chữ nhật xoay, cộng ma sát, để ảnh nghiêng chồng khít lên nhau và đứng yên đúng chỗ.
9. **Nối với dữ liệu thật (M).** Khi booking đã có ảnh preview, máy ảnh in ra chính ảnh của khách (tải có Bearer như thư viện), thay ảnh minh họa. Đây là chỗ web "trả" ảnh cho khách một cách có cảm xúc.

### C. Luồng giữa khách và web mượt hơn

1. **Xác nhận trước khi sang VNPay (S).** Một hộp xác nhận nhỏ: số tiền, mã booking, dòng "Bạn sẽ được chuyển sang trang VNPay thử nghiệm", nút Tiếp tục/Hủy, nút có trạng thái đang chuyển. Dùng `<dialog>` có tên, Escape và trả focus.
2. **Trang kết quả theo phong cách nhật ký (M).** Thẻ vé giống thẻ cuộc hẹn, có con dấu "ĐÃ ĐẶT LỊCH" đóng xuống (hoặc "CHƯA THÀNH CÔNG"), nút lớn "Về cuộc hẹn GS-1024" cuộn tới đúng thẻ.
3. **Tự cập nhật sau khi quay về (S).** Về lại `/bookings` thì tải lại danh sách và làm nổi thẻ vừa đổi trạng thái; không bắt khách bấm "Kiểm tra lại".
4. **Chuyển trang có liền mạch (M).** View Transitions API: thẻ cuộc hẹn trong danh sách "mở" thành trang chi tiết, ảnh trong thư viện phóng thành trình xem ảnh. Trình duyệt không hỗ trợ hoặc bật giảm chuyển động thì chuyển trang như cũ.
5. **Khung chờ có hình (S).** Thay chữ "Đang tải…" bằng khung xương đúng hình thẻ, để trang không nhảy khi dữ liệu về.
6. **Thư viện ảnh (M).** Thanh dưới dính cố định "Đã chọn 12/30 · Lưu lựa chọn"; chọn ảnh có hiệu ứng kẹp ghim; ảnh mới nhân viên vừa tải lên có nhãn "Mới".

## Thứ tự đề nghị nếu làm trước hạn nộp 23/12 22:00

1. B1, B2, B3, A4 (sửa lỗi và đổi nhỏ, ít rủi ro).
2. A1, A2, A3 (cuộn phim thật).
3. C1, C2, C3 (luồng thanh toán).
4. Nếu còn thời gian: B4, B5, B7, C5.
5. Để sau hạn nộp: B6, B8, B9, C4, C6.

Mỗi mục làm xong phải kiểm lại: bàn phím, giảm chuyển động, 360/768/1280 px, một h1, test server, và ghi AI-LOG.
