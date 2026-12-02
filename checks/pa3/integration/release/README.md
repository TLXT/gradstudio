# Kiểm trước khi đưa PA3 vào main

Build trên worktree `test/pa3-full` từ mốc `1b6f907a1e6f2ba22933231417fbfd6a67b9b7ea` cùng diff được stage trong lượt chốt. Ảnh và log ở thư mục này thuộc lần build đó. Minh chứng [audit và lượt sửa trước](../fixes-1b6f907.md) thuộc lần audit hoặc build trước khi dọn các liên kết. Xem tên bundle đã kiểm trong [log build](build.txt).

- **Build PASS.** Vite đã xuất HTML, CSS, JS và assets vào `client/dist`. Có cảnh báo bundle JS vượt 500 kB. [Log](build.txt)
- **Smoke PASS ở 360 và 1280 px.** Một link Xem gói chụp trên trang chủ. Từ Lịch chụp đăng nhập Linh, mở danh sách, chi tiết GS-1030, thư viện rỗng, bấm nút làm mới duy nhất và quay về đúng chi tiết. Customer và Admin đều quay về danh sách hội thoại từ link trong màn chi tiết. Edge ghi 0 pageerror. [Log](smoke.txt) · [Response /api](api.json)
- **Checker nguyên gốc PASS.** Mock normal mới ở cổng riêng, checker strict 81/81 ví dụ và 32/32 endpoint. [Log](checker.txt) · [JSON](checker.json)

| Màn | 360 px | 1280 px |
| --- | --- | --- |
| Linh · `/bookings/GS-1030/gallery` · sau Làm mới thư viện ảnh | [Ảnh](gallery-GS-1030-360.png) | [Ảnh](gallery-GS-1030-1280.png) |
| Linh · `/bookings/GS-1030` · sau Về chi tiết lịch chụp | [Ảnh](booking-GS-1030-360.png) | [Ảnh](booking-GS-1030-1280.png) |
