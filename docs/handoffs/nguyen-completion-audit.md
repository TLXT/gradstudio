# PA4-N — Rà bàn giao phần cá nhân

Ngày 22/12/2026. Phạm vi issue #34 và plan N0–N7; áp dụng yêu cầu mới của người dùng: “Nếu chỉ còn nghiệm thu của đồng đội thì coi như xong goal”. Hoàn tất phần triển khai/kiểm độc lập và bàn giao cá nhân không đồng nghĩa merge PR, đóng #34 hoặc chứng nhận cả bài nộp.

| Yêu cầu phần Nguyên | Bằng chứng đã kiểm |
| --- | --- |
| Contract/model/schema/seed, API và error/auth dùng nền chung | docs/api/03–05/10/11, modules chat/schedule/bookings/settings, seed verification và bảng Rules and checks trong BACKEND.md |
| G4 chat, form yêu cầu, proposal và decision | n3-chat-booking.test.js 12; n3-opening-requests.test.js 4; r2-r3-create-booking.test.js 8; browser G4 gửi/đọc lại và đổi trạng thái |
| R1 lịch bận, alternative, pending không giữ slot, booked giữ slot | r1-schedule.test.js 9; verify-n2-helpers.cjs 5; browser G5 conflict 09:00 và phương án 13:00/14:00 rảnh |
| R2 agreement/current proposal, chống tạo lặp/concurrency | r2-r3-create-booking.test.js và verify-booking-agreement-quotes.cjs 2/2 (stale accepted create bị chặn, valid control tạo được) |
| R3 giá/quota từ catalogue DB, 30/70, snapshot, injection | r2-r3-create-booking.test.js: thay giá/quota DB, đọc snapshot sau restart; verification quote invalid/fixed và valid control |
| R7 pending/booked đổi/hủy, work-sync/rollback/release/concurrency/final link | n4-booking-mutations.test.js 6; r7-booked-work.test.js 6; verify-r7-email-lifecycle.cjs 3; browser G10 server conflict, cancel, F5 |
| S4 chat/booking và G11 role, admin hash/login/settings | HTTP role/ownership tests trong R1/N3/N4/R2-R3/N5; n5-superadmin.test.js 6; G11 browser report và verify-superadmin-client.cjs 2 |
| R9 SMTP due/repeat/failure/retry/cancel và config.now | r9-reminders.test.js 7; verify-r7-email-lifecycle.cjs HTTP đổi/hủy → real CLI → local TCP SMTP, reset delivery cho lịch mới và cancel suppress |
| Helpers cho Tân | checkClash, applyBookingTransition, getReminderOffsetHours, lockBookingResources; adapter syncBookingWork, lock order/policy/limits trong contract/handoff |
| Client dist G4/G5/G10/G11 với real API | n7-admin-browser-2026-12-22.md, n7-superadmin-browser-2026-12-22.md; build pass, API consumer verification; không đổi frontend để né API |
| Hồ sơ và publish | BACKEND.md, plan/checklist, brief/AI-LOG, handoff, TAP/JSON; Draft PR #41 có owner dependencies, source/tests/docs và evidence |

Các số test trên là nhóm khác nhau có overlap, không cộng thành một suite mới chưa chạy. Báo cáo G3 ghi 96/96 qua ba cluster trước adapter R7; R7 có 17/17 + 22/22 related, lifecycle 3/3 và edge checks 2/2 sau đó. Raw failure evidence được giữ, gồm OOM/PG error trong lượt full bị ngắt và hai lỗi setup test đã sửa rõ ràng. Không ghi lại lịch sử giả.

## Bàn giao ngoài phần kiểm độc lập

- Vinh: tích hợp module catalogue production đã có, package FK và shell/config chung khi ghép. Nguyên đã có read adapter và test theo nguyên schema/seed owner, không tự nhận module production đã merge.
- Tân: review adapter work-sync theo schema công bố, ghép payment/jobs/gallery/reminders API và kiểm các consumer của Tân, gallery/receive/final-link, email/account reminder dùng chung trên bản production tích hợp.
- Nhóm: review PR, kiểm bản ghép/ZIP, rubric PDF gốc chưa có trong repo, tiêu chí nộp chung, responsive/validator đầy đủ và quyết định điểm. Những mục này không được ghi PASS; theo điều kiện người dùng, không chờ peer acceptance để kết thúc goal cá nhân.

## Ngoại lệ quy trình đã công khai

Một số test đỏ ban đầu là 404/missing entrypoint, không đạt định nghĩa RED nghiệp vụ của issue #34. Đã ghi trong evidence/PR; không tái dựng lịch sử hoặc nhận tiêu chí này PASS. Test G3 có endpoint và catalogue controls trước khi fail 503; R7 có pending-mutation control và schema owner trước guard 503. Một prerequisite settings dùng nhầm Admin được sửa riêng sang Superadmin; một INSERT verification thiếu task_type được sửa setup, giữ expected và log cũ. Các ngoại lệ lịch sử để reviewer đánh giá, không che bằng kết quả xanh về sau.

Kết luận bàn giao: không còn thay đổi backend độc lập hoặc lỗi UI quan sát được cần sửa trong lượt kiểm phần Nguyên. Chưa chứng nhận mọi tiêu chí rubric hoặc toàn sản phẩm đã nghiệm thu. Các bước còn lại là ghép/review/nghiệm thu chung nêu trên, giữ Draft PR và #34 mở.
