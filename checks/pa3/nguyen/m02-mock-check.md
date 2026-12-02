# M02 · Kết quả kiểm thử handler mock

- Ngày chạy **01/12/2026**, giờ Việt Nam.
- Lệnh ở gốc repo `node --test checks/pa3/nguyen/check-m02.mjs`.
- Môi trường Node.js **22.20.0**. Bộ test khởi động HTTP loopback trên cổng tạm, truyền auth fixture, catalogue fixture và bộ nối công việc/nhắc lịch kiểm thử vào các handler M02.
- Kết quả Node test runner **6 pass, 0 fail, 0 skip**.

| Ca chạy | Kết quả |
| --- | --- |
| CLI contract checker trên state mới | Đạt. Checker chạy 30 ví dụ M02 qua 18 route và một ví dụ đăng nhập fixture. Console báo 31/31 ví dụ, coverage 19/19 và 0 FAIL. |
| Tạo booking và xác nhận cọc | Đạt. Chưa giữ slot khi Chờ cọc 30%. Clash giữ nguyên state. Xác nhận cọc lặp giữ một bộ công việc. |
| Đổi/hủy và cấu hình nhắc | Đạt. Đổi offset giữ nhắc cũ. Đổi lịch trùng hoặc adapter lỗi giữ state. Đổi lịch thành công dùng offset mới nhất. Hủy gỡ công việc/nhắc trong adapter kiểm thử. |
| Phân quyền, lỗi trường và nhận ảnh | Đạt. Các ca 400/401/403/404/409 được kiểm tra. Lưu link giữ `booked`; action hợp lệ mới chuyển `completed`. |
| G3 và gắn gói | Đạt. Hội thoại có thể mở khi chưa chọn gói và Admin truyền gói từ catalogue lúc gửi đề xuất. |
| Tệp ảnh demo G10 | Đạt. Tệp WebP có trong thư mục public và khớp tệp nguồn của repo. |

Chạy checker với `mock/server.mjs`, auth và API index dùng chung **NOT RUN**. [Kết quả kiểm thử React trên preview M02](m02-ui-check.md).
