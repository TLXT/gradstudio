# PA4-N — Checklist của Nguyễn Đặng Khôi Nguyên

**MSSV:** 24120394 · **GitHub:** @ImSoul0511 · **Task:** [#34](https://github.com/TLXT/gradstudio/issues/34) · **Ưu tiên:** P0 · **Ước lượng của issue:** khoảng 37 giờ.

Nhánh: `feature/34-pa4-nguyen`, tạo ngày 19/12/2026 từ remote main `07482cc299e8d2325b3c8d2abec998a0aab34ce4` (đã merge nền #33 qua PR #39).

Checklist này theo phân công PA4 #34/#38 đã đọc ngày 19/12/2026. PA3 #26 đã đóng; các checklist PA3 cũ giữ làm lịch sử. Chỉ tick khi có kết quả kiểm chứng; mục chưa tick là chưa xác nhận hoàn tất. Không coi code mock PA3 là backend PA4 đã xong.

[Kế hoạch thực hiện chi tiết N0–N7](pa4-nguyen-plan.md) mô tả thứ tự, file dự kiến, phụ thuộc, kiểm thử và điều kiện qua từng bước. Tiến độ chức năng tiếp tục tick tại checklist này.

## 1. Chuẩn bị và nguồn yêu cầu

**Chốt bàn giao cá nhân 22/12:** backend và phần kiểm độc lập đã có evidence, gồm browser G4/G5/G10 bổ sung. Theo điều kiện mới, không chờ đồng đội nghiệm thu để kết thúc goal cá nhân. Xem [completion audit](../handoffs/nguyen-completion-audit.md) cho mapping yêu cầu, ngoại lệ lịch sử RED và các bước ghép/review còn mở. Những ô tổng/peer acceptance giữ nguyên để không nhận toàn issue/nhóm đã PASS.

- [x] Đọc remote, xác định #34 là task hiện hành của Nguyên, #33 đã đóng.
- [x] Đọc bàn giao nền của Vinh và đề xuất tạm của Tân trên remote.
- [x] Kiểm tra working tree sạch trước khi tạo nhánh mới từ main remote.
- [x] Tạo và chuyển sang `feature/34-pa4-nguyen`.
- [x] Đọc mẫu brief/AI log, lưu nguyên văn hai prompt thực tế của phiên và ghi log cá nhân.
- [x] Tạo checklist này để theo dõi công việc.
- [ ] Đọc rubric PA4 gốc `PA4-rubric-express-back-end.pdf` và đối chiếu từng tiêu chí. Chưa thấy file này trong các đường dẫn yêu cầu đã kiểm tra; chưa xác nhận nội dung PDF.
- [x] Rà lại contract hiện hành `docs/api/03-chat.md`, `04-schedule.md`, `05-bookings.md`, `10-admins.md`, `11-settings.md` và phần giao `06`–`09` trước triển khai. Đã soạn bổ sung PA4 và [thiết kế N1](pa4-nguyen-n1-design.md); chưa commit/review, chưa xác nhận giao diện DB của đồng đội.
- [x] Kiểm tra môi trường Node, cài đặt theo quy ước nhóm và PostgreSQL dành riêng cho test; tự chạy nền #33. Node v22.20.0, cài dependency theo lockfile, chạy 34/34 test nền trên cluster PostgreSQL tạm và đã dừng; có TAP/metadata thật.

N0 ban đầu chạy 15 test không DB khi người dùng chưa cấu hình DB. Sau đó runner tự tạo cluster PostgreSQL test tách biệt bằng binaries sẵn có, chạy đủ 34/34 test nền rồi dừng; không chạm DB người dùng. `server/.env` vẫn không có và không cần cho runner này. Rubric PA4 vẫn chưa có. [Kết quả N0](../../checks/pa4/nguyen/n0-baseline-2026-12-19.md).

Nguồn: [tracking #38](https://github.com/TLXT/gradstudio/issues/38), [nền #33](https://github.com/TLXT/gradstudio/issues/33), [handoff Vinh](../handoffs/vinh.md).

## 2. Contract, test trước code và điểm nối với Tân

- [x] Đối chiếu thay đổi cần thiết; ghi `## Changes`, commit contract trước code khi contract đổi. Contract PA4 đã commit tại 5e73837 trước test ec2b267 và implementation N2; còn review giao diện với đồng đội.
- [ ] Viết test HTTP có tên bắt đầu bằng R1, R2, R3, R7, R9 và S4 cho phạm vi Nguyên.
- [ ] Mỗi test có cả request hợp lệ phải thành công và ca bị chặn; xác minh test đỏ đúng nguyên nhân, không chỉ vì endpoint trả 404.
- [ ] Người dùng commit test đỏ trước khi triển khai code; giữ lịch sử thực, không dựng lại thứ tự commit.
- [ ] Chốt chữ ký và vị trí export `checkClash`, `applyBookingTransition`, `getReminderOffsetHours` với Tân.
- [ ] Chốt cột booking, trạng thái và quyền ghi giữa Nguyên/Tân; mọi lượt ghi liên quan dùng cùng transaction.
- [ ] Đối chiếu cột bảng reminders trong `07-reminders.md`: Tân sở hữu bảng/endpoint; Nguyên phụ trách gửi email và cập nhật trạng thái gửi theo giao diện đã chốt.
- [ ] Chốt seed `GS-1024`, `GS-1030`–`GS-1033`: Nguyên seed booking/lịch bận, Tân seed payments/jobs/previews tương ứng.

Commit tài liệu/contract đã được xác minh ở `5e73837`. Lượt N2 tiếp theo đã viết 9 test HTTP R1/S4 schedule và chạy trên cluster PostgreSQL tạm: 9 fail do endpoint 404, **chưa phải RED nghiệp vụ hợp lệ**; chưa tick hai mục viết đủ test mọi rule/đỏ đúng nguyên nhân. [Kết quả N2 trước implementation](../../checks/pa4/nguyen/n2-r1-preimplementation-2026-12-19.md). Chưa viết implementation trước khi người dùng lưu mốc test.

Đề xuất của Tân **chưa được Nguyên xác nhận**: [pa4-t-decisions.md](https://github.com/TLXT/gradstudio/blob/tan/pa4-t-payments-step1/docs/plans/pa4-t-decisions.md). Không tự coi đề xuất là contract đã chốt hoặc gửi xác nhận thay người dùng.

## 3. Resource và quy tắc backend

### Chat — khoảng 6 giờ

Cập nhật G3: handler selected package/booking_request đã đạt 4/4 test giữ nguyên từ 98ca45a; hồi quy chia ba DB tạm đạt 96/96. [Evidence](../../checks/pa4/nguyen/n3-opening-2026-12-22.md). Chưa tích hợp catalogue production hoặc nghiệm thu toàn UI; các ghi nhận RED phía dưới giữ làm lịch sử.

- [x] `GET/POST /api/conversations` và `GET /api/conversations/{id}`. G3 text/package/form đã kiểm HTTP với schema/seed catalogue owner trong DB tạm; production/UI còn chờ tích hợp.
- [x] `POST /api/conversations/{id}/messages`, lưu đúng hội thoại và đọc được từ hai phía. N3 kiểm cả thứ tự, concurrent replies và restart app.
- [x] Admin gửi proposal; khách sở hữu accept/decline qua endpoint decision. Đã kiểm HTTP với catalogue owner schema/seed trong DB tạm; chưa nghiệm thu production/UI.
- [x] Lọc và cập nhật trạng thái hội thoại theo contract; không giả phản hồi khách ở Admin. Đã kiểm unanswered/advising/confirmed và filter empty; completed lifecycle còn chờ tích hợp giao ảnh.

### R1 — Kiểm tra lịch — khoảng 6 giờ

- [x] `GET /api/schedule/resources?date=` và `POST /api/schedule/check`.
- [x] Xung đột 24/10/2026: phương án 09:00 báo Mai bận 08:00–12:00 bằng chữ, có gợi ý giờ rảnh.
- [x] Phương án makeup Mai 13:00–14:00, chụp Tuấn/Phòng B 14:00–16:00 hợp lệ.
- [x] Booking đã đặt chặn người/phòng; chờ cọc chưa chiếm lịch.
- [x] Thiết kế transaction/khóa phù hợp để hai request đồng thời không cùng giữ tài nguyên. Kiểm helper thực tế cho hai booking tranh lịch; payment R4 của Tân chưa tích hợp.
- [ ] Export helper kiểm tra lịch để Tân tái sử dụng ở R4, kiểm lại sau tích hợp.

Đã export helper và kiểm cục bộ; mục cuối còn chờ consumer Tân/review. [Kết quả N2](../../checks/pa4/nguyen/n2-implementation-2026-12-19.md): 9 HTTP R1/S4 đạt, tổng 48/48 gồm nền và verification bổ sung. Test cũ giữ nguyên; RED ban đầu do 404 vẫn không được tính RED nghiệp vụ hợp lệ.

### R2/R3 — Tạo, đọc booking và tính tiền — khoảng 7 giờ

Chuẩn bị tiếp sau PR #41: server/test/r2-r3-create-booking.test.js dùng schema.sql/seed.js/data.json nguyên của Vinh tại 50e3be9, lưu snapshot test-only có SHA-256 và nguồn tại checks/pa4/nguyen/fixtures/vinh-catalogue/README.md. Lượt kiểm 8 ca: 1 prerequisite catalogue đạt, 7 ca thiếu POST proposal trả 404 (10196.8853 ms); không nhận RED nghiệp vụ hoặc R3 hoàn tất. Chưa viết implementation, chưa đưa module catalogue vào production. Chờ commit test trước code; không coi 79/79 lịch sử bao gồm file mới này.

- [x] `POST /api/bookings`: chưa có agreement trả 409; sau accept tạo booking gắn đúng hội thoại, trạng thái chờ cọc. Test R2/R3 8/8, dùng catalogue thật trong DB test; chưa tích hợp module production.
- [x] Chặn proposal đã bị từ chối/hết hiệu lực và request tạo lặp theo contract. Verification bổ sung r2-r3-edge-verification-2026-12-22 đạt 2/2, bao gồm accepted proposal bị thay và fixed quote gates; không sửa backend.

Điều kiện goal mới: người dùng cho phép kết thúc khi chỉ còn đồng đội nghiệm thu. Own browser G4/G5/G10 chưa có đủ evidence nên vẫn cần hoàn thiện phần này, không gộp thành peer acceptance. Các ghi chú thiếu stale/quote verification bên dưới là lịch sử trước verification bổ sung.
- [x] Server lấy giá gói, tính tổng/cọc/còn lại: 1.800.000/540.000/1.260.000 VND cho Premium; từ chối field tiền từ client. Test còn đổi giá catalogue thành 2.000.001/quota 31, tạo snapshot 600.000/1.400.001 và kiểm sau restart. Production integration còn mở.
- [x] `GET /api/bookings` và `GET /api/bookings/{id}` trả đúng dữ liệu và payment status. Đã đọc snapshot tạo mới bằng R3 trong test, không chỉ seed booking.
- [ ] Export helper chuyển trạng thái; Tân không tự nhân bản nguồn trạng thái booking.

Sau commit test 564aabf: thêm read adapter bookings/catalogue.js và API propose/create. R2/R3 8/8 pass (10174.9229 ms); hồi quy 92/92 pass (65663.0059 ms), cluster tạm dừng. Không sửa test đã commit, không tạo jobs/reminders hoặc giữ slot ở pending create. Chưa tick mục stale/repeat tổng vì còn cần kiểm create bằng proposal accepted đã bị thay trong bản tích hợp; code kiểm is_active/status và unique liên kết.

Chuẩn bị tiếp `n3-opening-requests.test.js`: 4 ca, 1 pass/3 fail 503 (5971.511 ms). Mỗi ca đã có text-create 201 và catalogue DB thật làm control; handler hiện tại vẫn chặn gói/form nên chưa đạt. Chưa viết implementation G3. Kết quả 92/92 là trước file test G3 mới, không nhận toàn suite hiện tại xanh.

### R7 — Đổi/hủy và final link — khoảng 4 giờ

Cập nhật: adapter Nguyên tại bookings/work-sync.js đã triển khai theo contract 773d34c. Booked đổi/hủy đồng bộ đúng bảng owner trong cùng transaction; 17/17 mục tiêu/helper và 22/22 hồi quy liên quan đạt. [Evidence](../../checks/pa4/nguyen/r7-booked-2026-12-22.md). Các ô phụ thuộc gallery/receive và nghiệm thu bản ghép vẫn để mở; không còn chờ Tân viết adapter phía booking.

Phase 1 đã có pending reschedule/cancel, clash rollback booking và final-link/permission, 6/6 test mục tiêu và 72/72 hồi quy trước SMTP config. Chưa hoàn tất các mục bên dưới vì booked work-sync, gallery và nhận ảnh còn cần tích hợp thật. Không coi lỗi 503 bảo toàn dữ liệu là booked mutation thành công.

- [x] `PATCH /api/bookings/{id}/schedule`: kiểm lại R1, clash giữ booking/jobs/reminders; tested cả booked/pending.
- [x] Đổi giờ thành công đồng bộ jobs/reminders theo schema Tân; offset mới, resource.user_id, makeup removal/restoration và cạnh tranh lịch đã kiểm. Peer integration/review chưa xong.
- [x] `POST /api/bookings/{id}/cancel`: booked/pending hợp lệ, giải phóng lịch và hủy work đúng booking; lặp 409, booking khác nguyên vẹn.
- [ ] `PATCH /api/bookings/{id}/final-link`: kiểm tra quyền, dữ liệu và điều kiện; gallery khách đọc được link.
- [ ] Chỉ thao tác nhận ảnh đủ điều kiện mới hoàn thành booking; lưu link đơn thuần không hoàn thành.

### S4 — Quyền chat/booking — khoảng 2 giờ

- [ ] Không token trả 401; sai role bị chặn theo contract.
- [ ] customer2 không đọc được hội thoại của Linh hoặc GS-1024; danh sách khách chỉ có dữ liệu của mình.
- [ ] Linh không được tạo/đổi/hủy booking hoặc thêm final link bằng API Admin.
- [ ] Admin thường không tạo Admin hoặc thay đổi settings.

### Superadmin — khoảng 4 giờ

- [x] `GET/POST /api/admins` dùng user store chung, mật khẩu qua cơ chế hash của nền; tài khoản mới đăng nhập được. Test N5 dùng auth thật và restart app.
- [x] Client không thể nâng quyền bằng trường `role` trong body. Test N5 xác nhận 400 và quyền Superadmin trên cả đọc/ghi.
- [x] `GET/PUT /api/settings`, validate giờ mở cửa và `reminderOffsetHours`, mặc định offset 24 giờ. Đã kiểm atomic validation, lưu DB và restart.
- [ ] Export helper đọc offset cho Tân; đối chiếu quyết định đã ghi về giữ nhắc cũ khi đổi setting và tính lại khi đổi lịch.

N5 API đã có: 6/6 test mục tiêu và 66/66 hồi quy đạt ngày 22/12/2026. Phần helper đã export; lifecycle reminders thật và G11 trên client build vẫn chưa kiểm, không tick thay bằng kết quả DB getter.

### R9 — Email nhắc — khoảng 5 giờ

Test R9 đã commit tại d56b8fd trước implementation. Worker hiện đạt 7/7 test trên PostgreSQL tạm và SMTP TCP thu thư cục bộ (5978.6332 ms). Dùng schema tham chiếu từ Tân; chưa tích hợp production reminders/API hoặc nhận R9 hoàn thành toàn bộ.

Người dùng đã cho phép Nodemailer 10.6.10 và SMTP config. Worker đọc config.smtp, config.now(), chỉ cập nhật email_status/sent_at trên bảng reminders của Tân; không tự tạo schema production. Giữ khóa booking rồi reminder trong lúc gửi, ghi sent sau SMTP accept. SMTP bên ngoài và API account reminders chưa kiểm tích hợp.

- [x] Chọn Nodemailer 10.6.10 và lệnh `npm run reminders`; ghi vào BACKEND. Chưa có scheduler hoặc xác nhận rubric gốc.
- [x] Cấu hình `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` qua config duy nhất; chỉ placeholder trong env example.
- [x] Dùng `config.now()` và dữ liệu reminders; test nội dung có mã booking, giờ Việt Nam và địa điểm.
- [ ] Gửi đúng hạn theo rubric; chạy lại không gửi lặp, booking đã hủy không nhận email.
- [x] SMTP cục bộ trả 451 ghi failed/sent_at null; lần chạy sau gửi được, đánh dấu sent. Không retry ngay trong cùng lượt. Chưa kiểm lỗi SMTP nhà cung cấp thật.
- [ ] Lời nhắc email và `GET /api/me/reminders` của Tân dùng cùng dữ liệu.

### Schema và seed — khoảng 2 giờ

- [x] Thêm `schema.sql` + `seed.js` vào `server/src/modules/{chat,schedule,bookings,settings}/` và các module riêng thực sự cần dùng; không tạo file rỗng. Chat seed hỗ trợ FK booking foundation, chưa có HTTP chat.
- [ ] Đăng ký router vào nền chung; query có tham số và dùng validate/AppError/auth của #33.
- [x] Seed đúng story Linh/Mai/Tuấn/Phòng B và hội thoại customer2, chạy lại không tạo bản ghi trùng. Đã kiểm seed lặp booking/resources trong verification N2; chưa có catalogue FK hoặc dữ liệu jobs/gallery của Tân.
- [ ] Kiểm tra thứ tự schema/seed và khóa ngoại với module catalogue/users của Vinh, module của Tân.

## 4. Tích hợp và kiểm thử

- [ ] Chạy test từng quy tắc rồi suite backend; lưu lệnh, môi trường, kết quả và commit liên quan.
- [ ] Kiểm cùng Tân: cọc thành công recheck và tạo đúng một bộ booking/jobs/reminders; ca tài nguyên vừa bận không giữ slot hoặc phân công sai.
- [ ] Kiểm toàn luồng: khách hỏi → đề xuất → từ chối/đồng ý → tạo booking → cọc → đổi/hủy hoặc hoàn tất thanh toán/giao ảnh.
- [ ] Kiểm R7 với công việc/lời nhắc thật; R9 với dữ liệu reminders thật và SMTP kiểm thử.
- [ ] Kiểm G4/G5/G10/G11 từ client build trên server thật; lỗi nghiệp vụ từ server hiện rõ ở UI.

Kiểm bổ sung N7 ngày 22/12: `npm ci --ignore-scripts --no-audit --no-fund` cài 24 package theo lockfile client, không sửa package/lock. `npm run build` đạt (133 modules); cảnh báo JS chunk 524.50 kB. Build tạo cùng nội dung hai assets đã tracked, chỉ chuẩn hóa lại CRLF của working tree sau đối chiếu byte đã bỏ CRLF; không sửa source/dist nội dung. `verify-superadmin-client.cjs` kiểm API client chung và feature Superadmin thật qua Express/DB tạm, 2/2 đạt (3359.4457 ms), gồm create/refetch/login/duplicate và settings/save/nested errors/role. Đây không render React hoặc kiểm trình duyệt, nên chưa tick mục toàn bộ client build/UI.

Lượt browser tiếp sau đã có [kết quả G11 preview](../../checks/pa4/nguyen/n7-superadmin-browser-2026-12-22.md): direct route → sign-in → quay lại settings, lưu offset 36, F5 vẫn 36, list Admin từ API, Back và logout. Dùng Chrome thật và DB tạm, fixture dừng thành công. Chưa kiểm các viewport/validator/form lỗi/UI đầy đủ hoặc G4/G5/G10, nên giữ mục tổng N7 chưa hoàn thành. Verification client đã commit tại 6f11dd7.

Verification sau code `verify-m02-clients.cjs` đạt 3/3 (1861.264 ms) trên DB tạm: customer-chat và Admin chat dùng cùng thread thật, scheduling roster/check/clash/field errors, pending reschedule/cancel và final-link/role/ownership qua API clients của frontend. Chưa kiểm tạo proposal/booking, booked mutation hoặc DOM; không thay kết quả suite đầy đủ trước đó bằng số tổng cộng chưa chạy cùng nhau.
- [ ] Sửa UI thuộc phần Nguyên khi thiếu; kiểm responsive/bàn phím/trạng thái bị ảnh hưởng, không sửa màn đồng đội ngoài phạm vi.
- [ ] Kiểm seed trên DB rỗng và seed lại; bản cài sạch theo quy trình nhóm.

## 5. Hồ sơ và nghiệm thu

- [ ] Bổ sung phần cá nhân trong BACKEND.md: Data model; Rules and checks cho R1/R2/R3/R7/R9/S4; Reminders, file/test/request minh họa.
- [ ] Mỗi prompt thật tiếp theo lưu nguyên văn đúng một lần vào root brief; ghi Tool/Asked/Kept/Changed/Rejected/Checks thật dưới PA#4 trong AI log.
- [ ] Sau lượt dùng AI chạy `git diff -- server/test`; không sửa test/contract/seed chỉ để cho qua; ghi lỗi thật và NOT RUN khi chưa chạy.
- [ ] Cập nhật handoff Nguyên với exports, schema/seed, điểm nối, checks, lỗi còn lại và PR/commit thực tế.
- [ ] Người dùng thực hiện các commit mốc trước lượt AI tiếp theo theo #38; assistant không tự commit/push/merge ngoài yêu cầu cụ thể.
- [ ] Có người khác review trước merge; PR trung gian dùng `Refs #34`, chỉ đóng issue khi đủ nghiệm thu.
- [x] Theo yêu cầu tạo PR trước khi chờ, đã đẩy commit head 6f11dd7 và mở [Draft PR #41](https://github.com/TLXT/gradstudio/pull/41) vào main, dùng Refs #34; chưa merge/đóng issue. Browser checks và tài liệu đang sửa chưa nằm trong head này.

Phụ thuộc R2/R3 cập nhật 22/12: catalogue đã tìm thấy trên `Vinh_issues` tại 50e3be9 (schema/seed/routes/data), chưa có trên main; không tiếp tục coi toàn bộ remote thiếu module. Cần review/tích hợp module thực trước consumer R3. Tân tại 29157bf chưa có adapter đồng bộ đổi/hủy; PR #41 ghi rõ phần cần phối hợp. Không tự sửa module đồng đội hoặc nhận đã review.
- [ ] Gửi evidence cuối cho Vinh để tích hợp, self-assessment và ZIP; Nguyên không sở hữu đóng ZIP theo phân công PA4.

## 6. Mốc của issue và ưu tiên

| Mốc | Hạn giờ Việt Nam | Trạng thái ở lượt chuẩn bị 19/12 |
| --- | --- | --- |
| Contract và test đỏ | 17/12/2026 | Mốc đã qua; chưa xác minh có bàn giao PA4-N, cần xử lý trước code |
| Quy tắc/resource và test | 21/12/2026 | Chưa xác nhận hoàn thành |
| Tích hợp và hồ sơ | 23/12/2026 | Chưa xác nhận hoàn thành |
| Nộp chung | 22:00 ngày 23/12/2026 | Vinh điều phối |

Ưu tiên bàn giao helper, schema và seed cho Tân sớm. Nền #33 đã có trên main dù #34 còn mang nhãn blocked tại thời điểm đọc. Không tự đổi nhãn hoặc gửi comment khi chưa được yêu cầu.

## 7. Nhật ký tiến độ

| Ngày | Công việc | Bằng chứng | Còn lại |
| --- | --- | --- | --- |
| 19/12/2026 | Đọc remote, tạo nhánh từ main, lưu prompt/log và lập checklist | [Brief](../../brief.md#pa4-nguyen-branch-checklist), [AI log](../../AI-LOG.md#pa4-nguyen-branch-checklist), nhánh `feature/34-pa4-nguyen` tại `07482cc` | Toàn bộ triển khai và kiểm thử PA4-N chưa thực hiện trong lượt này |
| 19/12/2026 | Lập kế hoạch chi tiết N0–N7, đối chiếu AGENTS, contract và code nền | [Plan](pa4-nguyen-plan.md), [Brief](../../brief.md#pa4-nguyen-detailed-plan), [AI log](../../AI-LOG.md#pa4-nguyen-detailed-plan) | Chưa chạy baseline/triển khai PA4-N; rubric, catalogue và điểm nối Tân cần xác minh |
| 19/12/2026 | N0: 15 test không DB rồi 34/34 test nền trên PostgreSQL tạm đạt; chuẩn bị N1/data model/test matrix và bổ sung 5 contract PA4 | [N0](../../checks/pa4/nguyen/n0-baseline-2026-12-19.md), [N1](pa4-nguyen-n1-design.md), [AI log](../../AI-LOG.md#pa4-nguyen-start-n0-n1) | Chờ commit contract; chưa code backend/test rule, chưa review giao diện với đồng đội hoặc đọc rubric gốc |
| 19/12/2026 | Xác minh commit 5e73837; thêm 9 test R1/S4 HTTP, chạy ra 404 hạ tầng | [N2](../../checks/pa4/nguyen/n2-r1-preimplementation-2026-12-19.md), [AI log](../../AI-LOG.md#pa4-nguyen-n2-tests) | Chờ commit test consumer trước implementation; chưa có RED nghiệp vụ hợp lệ hoặc endpoint lịch |
| 19/12/2026 | Xác minh ec2b267; triển khai lịch, schema/seed foundation và helper; 48/48 kiểm thử/verification đạt | [N2 implementation](../../checks/pa4/nguyen/n2-implementation-2026-12-19.md), [AI log](../../AI-LOG.md#pa4-nguyen-n2-implementation) | Chờ commit code xanh, review helper Tân, catalogue Vinh và N3; Supabase mới organization, chưa nối |

## 8. Kiểm tra tài liệu lượt chuẩn bị

- Trạng thái trước sửa: working tree sạch trên nhánh mới.
- `git diff --check` không báo lỗi; `git diff -- server/test` rỗng. Phạm vi thay đổi chỉ gồm brief, AI log và checklist này.
- Kiểm bằng Python: hai prompt được lưu nguyên văn, mỗi prompt đúng một lần; anchor mới không trùng; link nội bộ mới tới file và anchor có thật. Có 6 mục chuẩn bị đã xong, 63 mục còn chờ.
- Lượt kiểm prompt đầu thất bại do PowerShell truyền tiếng Việt sang Python bằng encoding mặc định; đặt encoding đường pipe thành UTF-8 và chạy lại đạt, không thay prompt để vượt kiểm tra.
- Backend/DB/test HTTP/UI: **NOT RUN**; lượt này chỉ chuẩn bị nhánh và tài liệu.
