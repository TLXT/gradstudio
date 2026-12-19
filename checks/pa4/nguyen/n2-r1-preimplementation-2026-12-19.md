# N2 — R1/S4 HTTP contract tests trước implementation

Ngày 19/12/2026 · Nguyên (24120394) · nhánh feature/34-pa4-nguyen.
HEAD trước viết test: `5e73837`, commit tài liệu/contract đã được người dùng xác nhận. Working tree sạch trước lượt này.

## Thay đổi thực tế

- Thêm `server/test/r1-schedule.test.js`: 8 test R1 và 1 test S4 schedule, gọi HTTP thật qua app/core/auth hiện có; không gắn router giả hoặc mock DB.
- Test dùng resetDb trên cluster test mới, seed runner thật. Mỗi test đều yêu cầu request hợp lệ thành công trước khi đối chiếu ca bị chặn; lỗi prerequisite được mô tả riêng.
- Mở rộng runner để nhận `--test-file` và `--evidence-prefix`, giữ baseline evidence cũ; từ chối ghi đè tên evidence đã có. Default suite giữ riêng 5 file nền thay vì tự kéo test nghiệp vụ mới vào bằng glob.
- Chưa sửa server/src, schema/seed hay contract trong lượt này. Chưa triển khai helper Tân hoặc R1 handler.

## Coverage đã viết, chưa chứng minh đạt

| Test | Nội dung |
| --- | --- |
| R1 roster/free | Danh sách Mai/Tuấn/Phòng B từ API, lịch 14:00 hợp lệ |
| R1 conflict/alternatives | Mai bận 08:00–12:00, reason có chữ, gợi ý giữ tài nguyên/thời lượng và được gọi check lại |
| R1 boundaries | Khoảng tiếp giáp không trùng; lệch một phút có trùng; offset khác cùng thời điểm cho kết quả tương đương |
| R1 validation | Ngày không tồn tại, thiếu offset, thời gian đảo, makeup sau shoot, sai nghề/phòng và unknown fields |
| R1 booking visibility | Pending/cancelled không chiếm; booked chặn staff/phòng. SQL đổi trạng thái chỉ là setup fixture R1, không là test payment R4 |
| R1 database busy | Thêm/xóa khoảng bận phòng bằng SQL trong DB test; API phản ánh dữ liệu thật |
| R1 opening hours | Đúng giờ đóng cửa được chấp nhận, quá giờ bị chặn; đọc thay đổi settings DB |
| R1 read-only | Check lặp không tạo/sửa booking hoặc lịch bận |
| S4 schedule | Admin request hợp lệ; không token 401; customer/staff/Superadmin 403 theo contract |

## Lệnh và kết quả thật

```text
node --check server/test/r1-schedule.test.js
python checks/pa4/nguyen/run-isolated-baseline.py --test-file r1-schedule.test.js --evidence-prefix n2-r1-preimplementation-2026-12-19
```

- Syntax JavaScript đạt.
- Runner dùng PostgreSQL cluster mới dưới tmp/ bị ignore, bind 127.0.0.1:56643; không dùng DB người dùng.
- 9 tests, 0 pass, 9 fail, 0 skipped; duration 8818.5034 ms; exit 1.
- Cả 9 thất bại ở `requireEndpoint`: expected 200, actual 404. App khởi động và DB seed users/auth được, nhưng router schedule chưa được đăng ký/triển khai.
- pg_ctl stop exit 0; temporary_server_stopped=true.
- [TAP thật](n2-r1-preimplementation-2026-12-19.tap), [metadata](n2-r1-preimplementation-2026-12-19.json).

**Phân loại:** Đây là RED do thiếu endpoint, không phải RED nghiệp vụ hợp lệ của R1/S4 theo plan/rubric trong issue. Chưa có request lịch hợp lệ trả 200, nên không tick mục test đỏ đúng nguyên nhân hoặc chức năng rule. Không sửa expected thành 404, không thêm router giả, không skip và không ghi PASS.

## Mốc kế tiếp

Lưu test consumer trước implementation bằng commit riêng của người dùng; message đề xuất `test(pa4-n): add R1 HTTP contract tests before implementation`. Message không khẳng định đã có business RED hợp lệ. Sau mốc đó xây dựng endpoint/schema/seed thật; ghi lại những bước fail tiếp theo và chỉ nhận RED nghiệp vụ khi request hợp lệ đã tới handler. Nếu cần phân tách thêm baseline endpoint và rule tests để đủ lịch sử rubric, ghi rõ và bàn giao từng mốc, không tái dựng lịch sử hoặc cố ý viết sai handler để tạo RED.

34 test nền vẫn có bằng chứng đạt ở lượt N0; chưa chạy lại toàn suite với test mới nên không ghi toàn suite đang xanh. R1 concurrency/R4, helper transition, các resource N3–N7: **NOT RUN**.
