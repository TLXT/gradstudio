# Nội dung PR nháp PA4-N

Base: `main` · Head: `feature/34-pa4-nguyen`

Đã tạo theo yêu cầu người dùng: [Draft PR #41](https://github.com/TLXT/gradstudio/pull/41). Head ban đầu 6f11dd7; body dưới được cập nhật theo source đã kiểm tại 4739493, dùng cho lần cập nhật PR tiếp theo. Không coi file chưa commit là đã có trên PR.

Title: `feat(pa4-n): add scheduling, chat, Superadmin and reminder backend`

~~~~markdown
Refs #34

Backend phần Nguyên đã có R1, chat và form yêu cầu, proposal/agreement, tạo booking lấy giá/quota từ catalogue DB, Superadmin/settings, đổi/hủy booking chờ cọc, final link có điều kiện và worker email R9. PR nháp bàn giao phần hiện có để review/tích hợp; chưa đóng toàn bộ task.

## Thay đổi

- Thêm schema/seed PostgreSQL và helper booking dùng chung; kiểm lịch tài nguyên, opening hours, transaction/advisory lock và transition gates.
- Chat/list/detail/messages/decision theo ownership. Mở hội thoại từ gói/form kiểm IDs và ngày/giờ/dịch vụ thêm trước khi ghi. Admin proposal kiểm R1 và thay active proposal atomic; tạo booking kiểm accepted/current agreement và chống tạo đôi. Giá/quota đọc từ catalogue DB, lưu snapshot và không giữ slot trước cọc.
- Superadmin dùng users chung, bcryptjs, lỗi email trùng và settings atomic. Frontend API client G11 được kiểm trực tiếp với server thật.
- Booking chờ cọc đổi/hủy được; final link có validation và payment/photo gates, lưu link không tự complete.
- Nodemailer 10.6.10/config SMTP đã được người dùng cho phép; `npm run reminders` gửi một lượt theo config.now(), cập nhật sent sau SMTP accept, failed retry ở lượt sau. Giữ khóa booking rồi reminder. Có cửa sổ gửi trùng nếu process/DB chết sau SMTP accept; không cam kết exactly-once.
- Bổ sung contract PA4, checklist, plan, BACKEND, handoff, prompt và AI log thật. Không đưa `.env` hoặc credential vào PR; CA certificate là certificate công khai.

## Kiểm chứng trên source đã commit

- Hồi quy chia ba DB tạm: 27/27 consumers, 34/34 nền và 35/35 resources, tổng 96/96. Có TAP/JSON và báo cáo checks/pa4/nguyen/n3-opening-2026-12-22.md; tất cả cluster của ba lượt đã dừng, không chạm Supabase.
- Lượt full trước đó có lỗi concurrency assertion, PostgreSQL XX000 và Node out-of-memory rồi bị ngắt; giữ nguyên TAP lỗi, chưa xác định chính xác nguyên nhân assertion. Ba lượt mới dùng nguyên test/source và đều đạt, không nhận lượt full cũ là PASS.
- R9 dùng SMTP TCP thu thư loopback thật, kiểm recipient/body/status, due/future/cancelled, retry sau 451 và hai runner; chưa SMTP nhà cung cấp.
- Verification API client Superadmin 2/2 pass, dùng feature/client hiện có qua HTTP thật; không thay kiểm browser.
- Client cài đúng lockfile/build đạt; Vite cảnh báo JS chunk trên 500 kB. Đây không phải nghiệm thu mọi màn.
- Lịch sử test consumer trước implementation được giữ. Lượt đỏ ban đầu của endpoint/worker mới do thiếu route/entrypoint là lỗi hạ tầng, không nhận là RED nghiệp vụ hợp lệ.

## Còn thiếu / điểm tích hợp cần review

Cập nhật R7 tại fe05d1c: adapter `bookings/work-sync.js` phía Nguyên đã triển khai booked đổi/hủy atomic với jobs/reminders. 17/17 mục tiêu/helper + 22/22 R1/G11/R9 đạt. Evidence: `checks/pa4/nguyen/r7-booked-2026-12-22.md`. Không còn chờ Tân viết adapter phía booking; cần Tân review policy/schema và kiểm trên module/API production. Các ghi chú phụ thuộc trước đây về thiếu adapter bên dưới được thay thế bởi cập nhật này. Thiếu bảng owner vẫn 503/rollback; gallery final-link/receive chưa kiểm tích hợp.

### Đang chờ phần việc của ai?

| Người / phạm vi | Cần bàn giao hoặc phối hợp | Ảnh hưởng đến PR này |
| --- | --- | --- |
| **Lê Thái Vinh — catalogue và nền tích hợp** | Review/tích hợp catalogue production đã có ở Vinh_issues 50e3be9; thống nhất query/schema và khóa ngoại package với phần Nguyên. Đây là chờ tích hợp module đã có, không khẳng định Vinh chưa viết catalogue. | Chưa nghiệm thu mở chat từ catalogue → proposal → tạo booking trên bản ghép thật. |
| **Trần Lê Xuân Tân — [PA4-T #35](https://github.com/TLXT/gradstudio/issues/35), [PR #40](https://github.com/TLXT/gradstudio/pull/40)** | Chốt interface đồng bộ đổi/hủy jobs–reminders với Nguyên; tích hợp payments/jobs/gallery/reminders và review helper/khóa/transaction chung. planBookingWork ở b2eca312 chỉ tạo mới, chưa đồng bộ đổi/hủy. | R7 booked mutation vẫn chặn 503; chưa kiểm liên gói cọc/đổi/hủy/nhận ảnh hoặc email và reminders API cùng dữ liệu production. |
| **Nguyễn Đặng Khôi Nguyên — [PA4-N #34](https://github.com/TLXT/gradstudio/issues/34), PR này** | Sau khi chốt điểm nối, hoàn thiện R7 phía booking, package FK/integration, kiểm thêm stale/quote và chạy UI/liên gói, cập nhật hồ sơ/evidence và xử lý review. | Task #34 còn mở; các việc này vẫn thuộc Nguyên, không chuyển trách nhiệm sang Vinh/Tân. |

PR giữ **Draft** để bàn giao phần hiện có trong lúc chờ phối hợp; chưa merge hoặc đóng #34. Reviewer cần đối chiếu owner/source thực tế trước khi nhận toàn luồng đạt.

- Catalogue production/FK và UI đầy đủ: schema/seed của Vinh tại Vinh_issues 50e3be9 đã được dùng nguyên làm prerequisite test; chưa tích hợp module production. Read adapter không fallback giá seed booking. Cần kiểm lại các nhánh stale accepted proposal create và gói chưa có quote cố định.
- R7 booked reschedule/cancel còn trả 503 BOOKING_WORK_UNAVAILABLE trước ghi vì thiếu adapter đồng bộ jobs/reminders. Đã đọc lại jobs/work.js của Tân tại b2eca312aa47041f829f436eaf33a21aa0bf45cb: planBookingWork vẫn chỉ insert khi tạo, chưa thay adapter đổi/hủy. Không nhận R7 đầy đủ.
- Tân cần review schema booking, thứ tự khóa studio → booking → reminders và helper exports. Payment/gallery/reminders API chưa merge trong head này; R9 test chỉ dùng schema tham chiếu có nguồn, không là module production thay thế.
- Browser fixture/report G11 đã commit: direct route qua sign-in, save offset/F5, list Admin, Back và logout. Chưa kiểm đủ UI end-to-end, responsive/accessibility/rendered HTML validator, bản cài sạch, rubric PA4 gốc và review đồng đội.
- Không merge/đóng #34 cho tới khi hoàn tất chức năng, kiểm liên gói và hồ sơ.
~~~~
