# N2 — R1 và booking foundation đã triển khai

Ngày 19/12/2026 · Nguyên (24120394) · nhánh feature/34-pa4-nguyen.
HEAD trước sửa: `ec2b267 test(pa4-n): add R1 HTTP contract tests before implementation`, working tree sạch. Người dùng xác nhận đã commit và mới tạo workspace/organization Supabase, chưa có project database.

## Source thực tế

- `server/src/modules/schedule/`: schema studio_resources/resource_busy, seed Mai/Tuấn/Phòng B và lịch Mai bận, service kiểm thời gian/tài nguyên/xung đột/gợi ý và router hai endpoint Admin.
- `server/src/modules/bookings/`: schema booking có FK users/resources/conversation/proposal, seed GS-1024/GS-1030–GS-1033 và helper dùng cùng transaction với Tân. Chưa có HTTP bookings hoặc tính tiền từ catalogue; số tiền trong seed là dữ liệu mẫu, không phải handler R3.
- `server/src/modules/chat/`: schema và seed hội thoại phục vụ FK booking foundation, chưa có API chat. Proposal accepted gắn mỗi booking seed; hội thoại create riêng chưa có proposal/booking. Không có FK vòng từ chat về bảng bookings tạo sau.
- `server/src/modules/settings/`: schema/seed và getter giờ mở cửa/offset; chưa có HTTP Superadmin settings hoặc admins.
- `server/src/routes.js`: chỉ thêm schedule router, giữ auth router; ảnh hưởng chung được kiểm lại bằng toàn bộ test nền.
- Các bảng mới bật RLS, không mở policy Data API. Backend dùng role DB owner; schema users của Vinh chưa sửa, không coi đây là kiểm bảo mật toàn project Supabase.
- Không sửa test đã commit trong server/test; không thêm dependency, không đổi config/auth/db/seed runner chung hoặc frontend/mock PA3.

## Kết quả thật

| Lượt | Test | Kết quả | Evidence |
| --- | --- | --- | --- |
| Trước code, lịch sử ec2b267 | 9 HTTP R1/S4 | 0 pass/9 fail do 404 hạ tầng; không tính RED nghiệp vụ | [Báo cáo cũ](n2-r1-preimplementation-2026-12-19.md) |
| Implementation đầu | 9 HTTP R1/S4, không sửa test | 9 pass/0 fail, duration 10918.6277 ms | [TAP](n2-r1-implementation-first-2026-12-19.tap), [metadata](n2-r1-implementation-first-2026-12-19.json) |
| Sau bổ sung RLS và kiểm helper | 34 nền + 9 R1/S4 + 5 verification bổ sung | 48 pass/0 fail/0 skipped, duration 36746.3333 ms | [TAP](n2-full-and-helpers-2026-12-19.tap), [metadata](n2-full-and-helpers-2026-12-19.json) |

Mỗi lượt dùng cluster PostgreSQL 18 mới ở tmp/ bị ignore, role/DB chỉ dùng test, port loopback tạm; pg_ctl stop exit 0 và instance đã dừng. Không tạo `.env`, không kết nối DB có sẵn hoặc Supabase. Test hợp lệ thực sự trả HTTP 200; các ca validation/quyền có control thành công.

### Lệnh tái hiện lượt đầy đủ

```powershell
python checks/pa4/nguyen/run-isolated-baseline.py --test-file auth.test.js --test-file boot.test.js --test-file errors.test.js --test-file helpers.test.js --test-file seed.test.js --test-file r1-schedule.test.js --check-file verify-n2-helpers.cjs --evidence-prefix n2-full-rerun-01
```

Chạy từ root; mỗi lần chọn evidence prefix mới. Runner không ghi đè evidence cũ. `verify-n2-helpers.cjs` được viết sau implementation, ghi rõ đây là verification bổ sung, không dùng thay bằng chứng test-first. Test này dùng HTTP control thật, rồi kiểm helper/transaction trực tiếp; không giả endpoint payment để nhận R4 đã xong.

## Hành vi đã kiểm chứng

- Hai API tài nguyên/check đọc DB, Mai bận 08:00–12:00 khiến phương án 09:00 clash, gợi ý chứa makeup 13:00/chụp 14:00 và tất cả gợi ý đều qua checker.
- Gợi ý được tính bằng dịch chuyển khoảng cùng tài nguyên/thời lượng theo bước 30 phút, tối đa 6 phương án, không hardcode giờ 14:00. Gợi ý có thể gồm giờ hợp lệ khác; UI cần hiển thị lựa chọn API trả.
- Khoảng [start,end), offset tương đương, giờ mở cửa, ngày không có thật, field dư, tài nguyên sai loại và quyền Admin được kiểm bằng HTTP.
- Pending/cancelled không chiếm lịch, booked/completed giữ các khoảng tương ứng; check không tạo/sửa booking hoặc khoảng bận.
- Helper read-only giữ nguyên booking rows, đọc offset trong transaction, trả 404 cho ID thiếu, trả conflict cho fixture 09:00.
- Transition khóa studio rồi booking, recheck khi booked, từ chối bước sai hoặc delivery chưa đủ tiền/ảnh/link. Hai booking cùng tranh tài nguyên chỉ một booked; lỗi downstream khiến transaction rollback toàn bộ thay đổi booking.
- Seed chạy lại không tạo trùng và khôi phục booking fixture; RLS của 7 bảng mới bật, role non-owner có SELECT grant nhưng không policy không đọc được booking/conversation. Đây là kiểm PostgreSQL cục bộ, không phải kiểm Data API Supabase thật.

## Giới hạn và phần chưa hoàn thành

- Lịch sử RED đầu tiên là 404, không có bằng chứng RED nghiệp vụ hợp lệ trước GREEN đầu. Không chỉnh lịch sử, không cố ý viết handler sai để tạo RED; điều kiện rubric về RED vẫn chưa được nhận hoàn thành.
- Lock tuần tự hóa lượt ghi toàn studio, phù hợp demo nhưng giảm concurrency. Caller Tân phải cùng transaction và thứ tự studio lock trước booking row lock; consumer chưa review/chạy nên chưa nhận H1 tích hợp hoàn tất.
- Helper có guard cơ bản cho chuyển trạng thái, caller vẫn chịu trách nhiệm xác minh gateway/ownership/job và cập nhật payment/jobs/reminders atomic. Đổi/hủy HTTP R7, payment R4/R6 và nhắc R9 **NOT RUN**.
- Catalogue DB chưa có: package_id chưa FK catalogue, chưa có query giá thật/R3; snapshots tiền chỉ tồn tại trong seed. Không thêm catalogue giả.
- Chat mới có schema/seed, chưa endpoint N3; settings mới getter, chưa G11. Chưa có adapter jobs/reminders backend của Tân.
- Supabase project/remote seed/SSL/UI/build/SMTP **NOT RUN**. Rubric PA4 gốc vẫn chưa có trong repo.

Mốc tiếp theo: người dùng commit code N2 xanh, review bàn giao helper với Tân; chuẩn bị test consumer cho N3 theo contract và giải quyết interface catalogue với Vinh. Chưa đóng #34 hoặc nhận review thay đồng đội.
