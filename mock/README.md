# Mock GradStudio PA03

Chạy bằng Node built-ins từ gốc repo, với `node mock/server.mjs`. Mặc định PORT=3001 và MOCK_MODE=normal. Tuỳ chọn PORT=0 lấy cổng tự do và in cổng thực trong stderr. Stdout ghi method, path, status.

| Mode | Hành vi |
| --- | --- |
| normal | Seed đủ luồng. Mỗi request chờ khoảng 150 ms. |
| slow | Cùng dữ liệu với normal, chờ 2 giây. |
| error | Trả 500 MOCK_ERROR theo envelope chung. POST auth/login vẫn hoạt động. |
| empty | Mọi danh sách trả rỗng, kể cả danh sách lồng và styleFrames. Đối tượng detail giữ thông tin scalar. |

Mock giữ một state RAM cho tài khoản, lịch, hội thoại, công việc, thanh toán thử và giao ảnh. Restart đặt lại seed. Token tài khoản seed vẫn dùng được sau restart, vì quyền xác định từ kho user chung. Các thao tác email, thanh toán và upload là mô phỏng PA3. Upload lưu metadata và trả URL preview local.

Route, schema lỗi, ví dụ và lệnh checker xem [API index](../docs/api/README.md). Lịch sử P04 và M2 xem [bằng chứng P04](../checks/pa3/vinh/p04-report.md) và [bằng chứng M2](../checks/pa3/vinh/index-pa02-mock/report.md).

## Changes

| Ngày Việt Nam | Người | Nội dung và lý do |
| --- | --- | --- |
| 02/12/2026 | Vinh — M01/P04 | Tạo core/config/state/auth/catalogue/modes và seed đúng contract đã commit; thêm kiểm tra/evidence. Chỉ đăng ký peer handler có thật, giữ thiếu M02/M03 là NOT RUN; không sửa endpoint/schema. |
| 02/12/2026 | Vinh — M01/INDEX-PA02-M2 | Cập nhật seed/projection catalogue theo contract61b508617b5d5102b662293050bfb77acaad2657; kiểm7HTTP+1unit,checker auth9/catalogue2; giữ core/auth/users/modes, không frontend hoặc resourcepeer. |
| 02/12/2026 | Codex · sửa sau audit | Một serializer lỗi cho toàn bộ handlers và multipart. Bổ sung nhãn tài nguyên, updatedAt và styleFrames như contract. |
