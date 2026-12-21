# Nội dung PR nháp PA4-N

Base: `main` · Head: `feature/34-pa4-nguyen`

Đã tạo theo yêu cầu người dùng: [Draft PR #41](https://github.com/TLXT/gradstudio/pull/41), head `6f11dd7022f3a3ac0e0d3ae4c4f64b5d8665825a`. Nội dung trong khối dưới là body đã gửi; cập nhật về sau cần đối chiếu head thực tế, không coi working tree là đã có trên PR.

Title: `feat(pa4-n): add scheduling, chat, Superadmin and reminder backend`

~~~~markdown
Refs #34

Backend phần Nguyên đã có kiểm tra lịch R1, chat văn bản và đọc booking bền vững, phản hồi proposal, API Superadmin/settings, đổi/hủy booking chờ cọc, lưu final link có điều kiện và worker email R9. PR nháp này bàn giao phần hiện có để review/tích hợp; chưa đóng toàn bộ task.

## Thay đổi

- Thêm schema/seed PostgreSQL và helper booking dùng chung; kiểm lịch tài nguyên, opening hours, transaction/advisory lock và transition gates.
- Chat/list/detail/messages/decision theo ownership; booking reads lấy snapshot DB. Chưa có Admin tạo proposal hoặc tạo booking/tính giá từ catalogue.
- Superadmin dùng users chung, bcryptjs, lỗi email trùng và settings atomic. Frontend API client G11 được kiểm trực tiếp với server thật.
- Booking chờ cọc đổi/hủy được; final link có validation và payment/photo gates, lưu link không tự complete.
- Nodemailer 10.6.10/config SMTP đã được người dùng cho phép; `npm run reminders` gửi một lượt theo config.now(), cập nhật sent sau SMTP accept, failed retry ở lượt sau. Giữ khóa booking rồi reminder. Có cửa sổ gửi trùng nếu process/DB chết sau SMTP accept; không cam kết exactly-once.
- Bổ sung contract PA4, checklist, plan, BACKEND, handoff, prompt và AI log thật. Không đưa `.env` hoặc credential vào PR; CA certificate là certificate công khai.

## Kiểm chứng trên source đã commit

- Hồi quy 79/79 pass: 34 nền + R1 9 + N3 12 + N4 6 + N5 6 + R9 7 + helper verification 5. PostgreSQL 18 cluster test riêng đã dừng, không chạm Supabase.
- R9 dùng SMTP TCP thu thư loopback thật, kiểm recipient/body/status, due/future/cancelled, retry sau 451 và hai runner; chưa SMTP nhà cung cấp.
- Verification API client Superadmin 2/2 pass, dùng feature/client hiện có qua HTTP thật; không thay kiểm browser.
- Client cài đúng lockfile/build đạt; Vite cảnh báo JS chunk trên 500 kB. Đây không phải nghiệm thu mọi màn.
- Lịch sử test consumer trước implementation được giữ. Lượt đỏ ban đầu của endpoint/worker mới do thiếu route/entrypoint là lỗi hạ tầng, không nhận là RED nghiệp vụ hợp lệ.

## Còn thiếu / điểm tích hợp cần review

- R2/R3: Admin proposal, POST booking, kiểm catalogue và tính tiền server, form booking_request. Catalogue của Vinh đã tìm thấy tại nhánh `Vinh_issues`, commit `50e3be9adac6d369666af0856401dc825e797d11`; chưa tích hợp trong head này.
- R7 booked reschedule/cancel còn trả 503 BOOKING_WORK_UNAVAILABLE trước ghi vì thiếu adapter đồng bộ jobs/reminders. Helper `planBookingWork` của Tân tại `29157bf557ba96fb8ac19a370720c69a34c63680` chỉ insert khi tạo, chưa thay adapter đổi/hủy. Không nhận R7 đầy đủ.
- Tân cần review schema booking, thứ tự khóa studio → booking → reminders và helper exports. Payment/gallery/reminders API chưa merge trong head này; R9 test chỉ dùng schema tham chiếu có nguồn, không là module production thay thế.
- UI end-to-end, responsive/accessibility/rendered HTML validator, bản cài sạch, rubric PA4 gốc và review đồng đội chưa hoàn tất. Browser fixture/report đang ở working tree, chưa nằm trong commit head khi soạn PR; không dùng làm bằng chứng file đã có trong PR.
- Không merge/đóng #34 cho tới khi hoàn tất chức năng, kiểm liên gói và hồ sơ.
~~~~
