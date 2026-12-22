# PA4-N — Kế hoạch thực hiện issue #34

Nguyễn Đặng Khôi Nguyên · 24120394 · `feature/34-pa4-nguyen`.
Lập ngày 19/12/2026, dựa trên code local tại `07482cc`, [checklist](pa4-nguyen-checklist.md), [AGENTS](../../AGENTS.md), các contract hiện có và phân công remote #34/#38 đã đọc trong phiên này. Đây là kế hoạch, chưa phải kết quả triển khai hoặc nghiệm thu.

## 1. Mục tiêu và cách áp dụng tài liệu

Hoàn thành backend chat/lịch/booking/Superadmin/email nhắc cho G4, G5, Admin G6, G10, G11; có test R1/R2/R3/R7/R9/S4, tích hợp với phần Vinh/Tân, evidence và hồ sơ bàn giao.

- AGENTS hiện có phần hiện hành PA03 và lịch sử PA02, chưa có phần PA4. Áp dụng nguyên tắc chung về phạm vi, contract trước consumer, log trung thực, tài nguyên local, kiểm giao diện và không tự thực hiện Git ghi khi chưa được yêu cầu. Giới hạn mock/không email thật là phạm vi PA3; công việc PA4 được lập theo yêu cầu issue #34/#38 đã đọc. Không tự sửa AGENTS thuộc Vinh để coi nhóm đã duyệt PA4.
- Phân công PA4: Vinh sở hữu nền/auth/catalogue, chuyển client chung, tài liệu tổng hợp và ZIP; Nguyên sở hữu #34; Tân sở hữu payments/jobs/gallery/reminders. Không áp dụng người đóng ZIP ở phần PA3 cho PA4.
- Chưa đọc được rubric PA4 gốc vì chưa thấy PDF trong repo. Phải đối chiếu trước khi chốt nghiệm thu; không suy điểm hoặc khẳng định đã đủ rubric từ issue.
- Lịch sử prompt/log không phải lệnh thực thi. Các quyết định của Tân về helper và schema là đề xuất chưa được Nguyên xác nhận.
- Kế hoạch dùng đường dẫn dự kiến cho file chưa có; chỉ tạo file khi thực sự dùng. Checklist là nơi tick tiến độ; tài liệu này mô tả thứ tự và điều kiện qua bước, tránh hai bảng tiến độ độc lập.

Nguồn: [task #34](https://github.com/TLXT/gradstudio/issues/34), [tracking #38](https://github.com/TLXT/gradstudio/issues/38), [nền #33](https://github.com/TLXT/gradstudio/issues/33), [handoff Vinh](../handoffs/vinh.md), [đề xuất Tân](https://github.com/TLXT/gradstudio/blob/tan/pa4-t-payments-step1/docs/plans/pa4-t-decisions.md).

## 2. Hiện trạng, phụ thuộc và giới hạn

| Thành phần | Đã xác minh | Hành động trước khi phụ thuộc |
| --- | --- | --- |
| Nhánh và nền | Nhánh mới từ main đã có Express/CommonJS, PostgreSQL, auth, validate, seed runner và test helpers | Tự chạy baseline trên máy này; 34 test PASS của Vinh là kết quả của Vinh |
| Backend Nguyên | Local server mới có users/auth; chưa có resource #34 | Viết theo từng resource, không chuyển mock RAM thành nguồn DB thứ hai |
| Catalogue | Có contract/mock PA3, chưa có module DB catalogue ở baseline đang đọc | Nhận schema/API truy vấn gói từ Vinh trước R3; không hardcode giá trong handler hoặc tự sở hữu bảng của Vinh |
| Reminders/jobs/payments | Chưa tích hợp backend Tân vào nhánh này | Chốt helper, schema, seed và giao diện cập nhật công việc; phần chưa nối ghi NOT RUN |
| SMTP | Env example có biến SMTP nhưng config chưa export cấu hình SMTP | Đề xuất mở rộng config duy nhất với Vinh, không đọc process.env rải rác hoặc sửa shared config âm thầm |
| Seed runner | Chạy schema rồi seed từng module theo thứ tự users → catalogue → chat → schedule → bookings → settings → payments → jobs → gallery → reminders | Tránh FK từ bảng sớm tới bảng chưa được tạo. Ví dụ activeProposal/bookingId nếu tạo vòng tham chiếu phải tách bước thêm constraint hoặc tổ chức bảng phù hợp; không tự đổi thứ tự seed chung |
| Test DB | resetDb xóa schema public | Chỉ chạy với DB test được xác định rõ; không dùng DB chứa dữ liệu cần giữ |
| Rubric PA4 và quyền sở hữu chung | AGENTS chưa cập nhật PA4, PDF PA4 chưa xác minh | Chuẩn bị danh sách thiếu và gửi người dùng trong báo cáo; tài liệu/thiết kế độc lập vẫn tiếp tục được |

Không chờ toàn bộ issue người khác đóng. Chỉ dừng phần thực sự thiếu contract/resource; có thể chuẩn bị test, validation, schema riêng và tài liệu của phần độc lập.

## 3. Quy trình bắt buộc cho mỗi lát cắt

1. Đọc status/diff, xác định thay đổi sẵn có. Giữ các thay đổi tài liệu hiện tại, không reset hoặc ghi đè. Người dùng thực hiện commit mốc theo AGENTS/#38 trước lượt AI triển khai kế tiếp; lượt lập kế hoạch này không tự tạo commit.
2. Đối chiếu contract. Nếu cần đổi, ghi Changes, request/response/error và ảnh hưởng consumer; người dùng commit/review contract trước code. Không sửa contract/seed chỉ để làm test qua.
3. Viết test HTTP thật với tên bắt đầu bằng mã rule. Trong cùng test có luồng hợp lệ và luồng bị chặn; kiểm dữ liệu trước/sau, không chỉ status.
4. Chạy test đỏ và ghi nguyên nhân. Lỗi thiếu module, server không lên, DB hỏng hoặc endpoint 404 chỉ là thiếu hạ tầng, không phải bằng chứng rule đã đỏ đúng lý do. Phải làm rõ đường HTTP hợp lệ trước khi nhận test đỏ nghiệp vụ. Test khung nếu có phải có lịch sử riêng; không dựng lại baseline giả.
5. Người dùng commit test đỏ; triển khai code tối thiểu cho lát cắt. Không trộn test mới và code đầu tiên vào một commit để mô phỏng test-first.
6. Chạy test mục tiêu; đạt rồi chạy các test liên quan/nền bị ảnh hưởng. Sau thay đổi mới hoặc lỗi mới mới mở rộng/chạy lại. Sau lượt AI chạy `git diff -- server/test` để xem mọi thay đổi test.
7. Cập nhật checklist, evidence, handoff, prompt nguyên văn và AI log với kết quả thật. Người dùng commit code xanh và gửi PR khi đến mốc bàn giao; assistant chỉ làm Git ghi nếu có yêu cầu cụ thể mới.

## 4. Các giai đoạn thực hiện

Ước lượng sau là phân bổ đề xuất của khoảng 37 giờ trong issue, gồm tự kiểm theo từng phần. Không phải cam kết thời lượng và chưa tính thời gian chờ rubric, môi trường hoặc đồng đội.

| Mã | Giai đoạn | Ước lượng | Phụ thuộc | Đầu ra qua bước |
| --- | --- | --- | --- | --- |
| N0 | Baseline và phạm vi | 2h | Nền #33 | Chạy được nền, ghi rõ blocker |
| N1 | Contract/data model/test matrix | 3h | N0, schema giao nhau | Contract đủ triển khai, kế hoạch test rõ |
| N2 | R1, booking foundation, helper dùng chung | 8h | N1 | Bàn giao đầu tiên cho Tân |
| N3 | Chat, R2/R3 và đọc booking | 6h | N2, catalogue Vinh | G4–G6 Admin chạy HTTP thật |
| N4 | R7, final link, S4 | 5h | N3, jobs/reminders Tân | Đổi/hủy/quyền nhất quán |
| N5 | Superadmin và settings | 4h | N1, user store, settings foundation | G11, login Admin mới |
| N6 | R9 email | 5h | N2/N5, reminders Tân, SMTP | Gửi đến hạn, chống gửi lại |
| N7 | Client thật, hồi quy và bàn giao | 4h | N3–N6, Vinh/Tân tích hợp | Evidence và PR đủ review |

### N0 — Xác nhận baseline

**Thao tác:** đọc rubric nếu có, các Changes API, config/db/auth/validate/test helpers và handoff. Kiểm Node theo package engines, dependency có sẵn, PostgreSQL test và cách cấu hình env. Không in secret ra log. Cài bằng `npm ci --ignore-scripts` trong server khi cần; chỉ chạy seed/reset sau khi xác định DB test. Chạy baseline `npm test` trong server, lưu kết quả thật.

**Đầu ra:** ghi vào handoff/checks phiên bản môi trường, HEAD, lệnh baseline, lỗi và NOT RUN. Phân biệt lỗi môi trường với rule fail. Danh sách cần Vinh/Tân cung cấp gồm catalogue schema, bảng reminders và cơ chế cập nhật jobs.

**Qua bước khi:** nền chạy trên DB test hoặc đã xác định blocker cụ thể; phần bị chặn không nhận PASS. Chưa bắt đầu code nghiệp vụ phụ thuộc môi trường đang hỏng.

### N1 — Chốt contract và thiết kế dữ liệu

**File thuộc Nguyên:** `docs/api/03-chat.md`, `04-schedule.md`, `05-bookings.md`, `10-admins.md`, `11-settings.md`; phần PA4 nối thêm vào `docs/handoffs/nguyen.md`. Với `07-reminders.md` và file chung chỉ chuẩn bị đề xuất để owner cập nhật.

**Thực hiện:**

1. Lập mapping method/path → role → request/response → rule → test. Giữ relative `/api`, error envelope và tên hiển thị từ contract.
2. Chốt ID, timestamptz và múi giờ +07:00, cách so khoảng `[start,end)` để hai khoảng tiếp giáp không bị coi trùng; đối chiếu giờ mở cửa và makeup trước chụp.
3. Thiết kế bảng conversations/messages/proposals, tài nguyên/lịch bận, bookings và settings. Dùng users chung; booking tham chiếu package thật, giữ snapshot tiền do server tính. Tên bảng là thiết kế đề xuất, chốt trước consumer.
4. Unique liên kết booking–conversation để chặn tạo đôi; FK/status/check phù hợp. Thiết kế seed không tạo vòng FK hoặc trông chờ bảng được tạo ở module muộn hơn.
5. Chốt helper với Tân: transaction client đầu vào, dữ liệu conflict, trạng thái cho phép, ai khóa gì, ai ghi payment/jobs/reminders. Ghi cách gọi cho cả kiểm tra booking đã lưu và kiểm tra lịch mới.
6. Chốt fixtures có sẵn GS-1024 cho test payment với fixtures hội thoại chưa có booking cho test create. Không dùng cùng ID cho hai trạng thái mâu thuẫn hoặc xóa seed để ví dụ qua.

**Qua bước khi:** contract thay đổi được commit theo quy trình; các điểm chưa chốt ghi rõ, không coi comment tạm là đồng ý của Nguyên. Matrix test có ca thành công, 400/401/403/404/409 khi áp dụng và thứ tự phụ thuộc.

### N2 — R1 và bộ helper để Tân bắt đầu nối

**File dự kiến:** `server/src/modules/schedule/{schema.sql,seed.js,routes.js,service.js}`, `bookings/{schema.sql,seed.js,service.js}`, phần settings tối thiểu đọc offset; test `server/test/r1-schedule.test.js` và test helper/transition phù hợp. Tên file có thể điều chỉnh theo code thật, cập nhật handoff.

**Thực hiện:**

1. Seed Mai bận 08:00–12:00 ngày 24/10/2026, Tuấn và Phòng B; seed các booking thống nhất với Tân và cấu hình mặc định.
2. Viết GET tài nguyên và POST check, trả nhãn người/phòng, conflict theo contract và gợi ý. Giờ 09:00 phải nêu lý do; makeup 13:00–14:00/chụp 14:00–16:00 hợp lệ.
3. Tách kiểm tra đọc không ghi với thao tác giữ tài nguyên. Pending không giữ slot; booked giữ lịch. Kiểm tra đổi lịch loại đúng booking hiện tại.
4. Chọn cơ chế khóa tài nguyên nhất quán ở DB trong transaction; khóa dòng booking đơn lẻ chưa đủ để ngăn hai booking khác nhau tranh cùng phòng/người. Thứ tự khóa ổn định để giảm deadlock.
5. Export ba helper theo chữ ký đã thống nhất; offset mặc định 24 và đọc từ DB. Hàm transition chỉ cho bước hợp lệ, không bỏ qua điều kiện nghiệp vụ của caller.
6. Test giới hạn khoảng, cùng người/khác phòng, cùng phòng/khác người, pending không chặn, exclude chính mình và hai lượt xác nhận đồng thời. Test HTTP phối hợp R4 chỉ nhận hoàn tất khi payment Tân có thật.

**Bàn giao H1:** schema, fixtures, ví dụ gọi ba helper trong `db.tx`, conflict shape, khóa/transaction ownership, test đã chạy và phần chưa nối. Gửi sớm qua tài liệu/PR do người dùng thực hiện; không chờ xong email/UI.

### N3 — Chat, agreement, R2 và R3

**File dự kiến:** `server/src/modules/chat/{schema.sql,seed.js,routes.js,service.js}`, bookings routes/serializer, test chat/R2/R3; đăng ký router theo cơ chế nền. Bất kỳ sửa `server/src/routes.js` nào đều ghi rõ phạm vi và so diff tránh mất router người khác.

**Thực hiện:**

1. GET/POST conversations, GET detail, POST message; lọc trạng thái và phạm vi người dùng từ JWT.
2. Admin gửi proposal dựa trên R1; khách sở hữu accept/decline. Tạo mới thay proposal cũ; accept lặp cùng quyết định trả kết quả đã ghi; phản hồi trái ngược/stale trả 409.
3. POST bookings chỉ nhận conversation/proposal theo contract. Trong transaction, khóa/kiểm proposal hiệu lực đã accepted và hội thoại chưa có booking, rồi tạo chờ cọc và liên kết hội thoại.
4. Query giá gói từ catalogue Vinh, tính tiền bằng integer VND theo quy tắc làm tròn đã chốt. Thử body chèn giá/cọc hoặc ID gói khác; không lấy tiền từ component/mock fallback.
5. GET list/detail serialize đủ nhãn tài nguyên, trạng thái và tiền mà UI đang đọc; không lộ final link cho khách trước điều kiện gallery.
6. Test trước agreement, sau decline, stale proposal, accept đúng, tạo lặp/đồng thời, giả giá, package không tồn tại; xác minh booking mới chưa chiếm slot.

**Qua bước khi:** G4/G5/Admin G6 chạy HTTP thật bằng đúng vai trò; state tồn tại sau restart server, số tiền Premium đúng 1.800.000/540.000/1.260.000. Nếu catalogue chưa bàn giao, R3 còn blocker; không thay bằng hardcode để tuyên bố xong.

### N4 — R7, final link và S4

**File dự kiến:** bookings service/routes và test `r7-bookings.test.js`, `s4-m02-access.test.js`; giao diện đồng bộ jobs/reminders do hai owner chốt, không tự sửa bảng Tân ngoài giao diện đó.

1. PATCH schedule: validate, khóa, chạy R1 với lịch mới; clash rollback toàn bộ. Thành công đổi lịch, tài nguyên, công việc và nhắc trong cùng transaction.
2. POST cancel: kiểm trạng thái, chuyển qua helper, giải phóng tài nguyên, hủy/cập nhật công việc và nhắc. Chốt rõ hành vi cancel lặp theo contract.
3. PATCH final-link: validate đường dẫn local/https, từ chối giá trị không hợp lệ và thiếu điều kiện thanh toán/ảnh. Chỉ lưu link, không tự complete booking.
4. S4 xuyên mọi endpoint: customer2 không đọc/sửa Linh, list không lẫn dữ liệu; Linh không dùng mutation Admin; Admin không dùng Superadmin. Test cả ID không tồn tại và ID người khác theo policy contract.
5. Test rollback khi bước cập nhật dữ liệu liên quan lỗi; lịch cũ, jobs và reminders không bị cập nhật dở. Đổi giờ trùng phải giữ nguyên thời điểm nhắc; đổi thành công dùng offset mới nhất.

**Qua bước khi:** test mutation/quyền và test liên gói chạy trên DB thật; ca thiếu module Tân ghi NOT RUN. Chỉ phần R7 có đồng bộ hoàn chỉnh mới được tick xong.

### N5 — Superadmin và cấu hình

**File dự kiến:** `server/src/modules/admins/{routes.js,service.js}`, `settings/{schema.sql,seed.js,routes.js,service.js}` và test tương ứng. Admins dùng bảng users, không tạo bảng tài khoản song song. Seed runner chưa có admins; không phụ thuộc tự phát hiện module admins để tạo tài khoản.

1. GET/POST admins: validate input, email normalized/unique, hash theo nền, không trả password hash và không chấp nhận role nâng quyền.
2. Dùng auth login thật để chứng minh Admin mới đăng nhập được; kiểm tạo email trùng và role thường bị chặn.
3. GET/PUT settings: giờ mặc định 08:00–19:00 hằng ngày, offset mặc định 24 theo quyết định đã có; chốt giới hạn và quyền đọc/ghi từ contract.
4. Sửa setting không dời nhắc đã lập; đổi lịch booking mới tính lại theo offset mới. Test liên kết với N4/N6 sau khi đủ module.

**Qua bước khi:** API và G11 giữ dữ liệu sau reload/restart, quyền áp dụng ở API và UI. N2 đã dùng settings tối thiểu thì mở rộng cùng module, không viết bản thứ hai.

### N6 — R9 email nhắc

**File dự kiến:** runner/email worker dưới module reminders theo quyền sở hữu đã chốt với Tân, test `server/test/r9-reminders.test.js`, script reminders và phần mở rộng config được phối hợp. Không tự tạo schema reminders thứ hai.

1. Đề xuất dùng lệnh `npm run reminders` cho lượt chạy có thể tái hiện; chỉ chốt sau đọc rubric. Nodemailer là ứng viên, chưa cài; kiểm package theo quy ước dependency trước khi chọn.
2. Cấu hình SMTP đi qua module config duy nhất; env example chỉ placeholder. Không commit .env hoặc log SMTP credential.
3. Chọn reminder đến hạn theo `config.now()`, loại cancelled, đọc booking hiện hành và gửi email có mã booking, giờ địa phương, địa điểm. Email và API account đọc cùng bản ghi.
4. Khóa/claim việc gửi để hai runner không cùng gửi; chốt trạng thái/schema với Tân. Chỉ ghi sent sau SMTP chấp nhận; lỗi ghi failed và retry có kiểm soát.
5. Phân biệt chống gửi lại sau thành công bình thường với tình huống process chết giữa SMTP accept và commit DB. Không hứa exactly-once qua SMTP; ghi giới hạn và cách giảm trùng, không che ca lỗi.
6. Test HTTP thay đổi booking/settings với DB thật; chạy worker và đọc lại trạng thái qua API reminders của Tân. Dùng SMTP test có thể quan sát thư, kiểm chưa đến hạn/đến hạn/chạy lại/lỗi gửi/hủy/đổi giờ/hai runner.

**Qua bước khi:** có bằng chứng thư đã gửi và dữ liệu nhắc đúng, không chỉ stub/mock transport. Phép thử dùng SMTP giả hoặc server thu thư cục bộ phải ghi rõ loại bằng chứng; đối chiếu mức chấp nhận của rubric trước nghiệm thu.

### N7 — Client thật và bàn giao cuối

1. Nhận cách Vinh phục vụ `client/dist/` và API thật. Không tự đổi proxy/router/shared auth để che lỗi tích hợp.
2. Chạy G4/G5/G6 Admin/G10/G11 với đúng role, khách accept thực từ API chung; giữ state giữa bước story. Dùng booking riêng cho hủy và clash để không phá luồng chính.
3. Kiểm lý do 09:00, lỗi field, 409, giữ draft, chống submit đôi, Retry và empty. Slow/error kiểm có kiểm soát; không mặc định production server phải có MOCK_MODE PA3.
4. Kiểm direct/F5/Back, 360/768/1280 px, zoom 200%, nội dung dài, keyboard/focus và reduced motion ở phần UI bị ảnh hưởng. Nếu sửa DOM, kiểm rendered HTML bằng W3C theo quy tắc liên quan; không nhận bằng chứng PA3 cũ cho source PA4 mới.
5. Chạy lại rule test và regression cần thiết sau tích hợp; lưu request/status/trạng thái trước–sau, ảnh/log và commit. Kiểm server restart đọc lại dữ liệu DB.
6. Bổ sung BACKEND phần cá nhân, handoff, AI log/brief; gửi Vinh evidence cho báo cáo và ZIP. Không tự chấm điểm hoặc ghi peer-approved.

**Bàn giao H2:** source/test/schema/seed, contract Changes, cách chạy, env names, Rules and checks, evidence, Not done, PR review. Chỉ đề nghị đóng #34 khi chức năng + liên gói + review + hồ sơ đủ.

## 5. Test và bằng chứng tối thiểu

| Nhóm | Ca cần chứng minh | Bằng chứng |
| --- | --- | --- |
| R1 | 09:00 clash; 14:00 free; khoảng tiếp giáp; pending không chặn; tranh tài nguyên | HTTP + DB before/after; test cạnh tranh khi có R4 |
| R2 | Chưa chốt/decline/stale bị chặn; accept tạo được; tạo lặp chỉ một booking | HTTP + count/liên kết DB |
| R3 | Premium đúng tiền; giả giá không ảnh hưởng; package lấy DB | Response + snapshot DB/contract |
| R7 | Clash rollback; đổi cập nhật đồng bộ; hủy giải phóng; link đủ điều kiện | HTTP + booking/jobs/reminders trước/sau |
| R9 | Đến hạn, gửi lại, hủy, đổi giờ, SMTP lỗi và hai runner | Thư SMTP test + trạng thái DB/API + log worker |
| S4/G11 | Khác chủ/sai role bị chặn; list đúng scope; tài khoản mới login được | HTTP thật theo 7 tài khoản demo |
| UI | Luồng đúng role, API thật, lỗi đọc được và responsive phần Nguyên | Ảnh/log trình duyệt, route/role/viewport/commit |

Evidence dự kiến ở `checks/pa4/nguyen/` theo từng rule/ngày, chỉ tạo khi có nội dung thật. Ghi command, thời gian, môi trường, seed/prerequisite, kết quả và giới hạn. Không lưu token/secret hoặc tạo ảnh/log giả.

Lệnh kiểm dự kiến chạy trong `server/`: `npm test`, hoặc `node --env-file-if-exists=.env --test --test-concurrency=1 test/<file>.test.js` cho lát cắt; `npm run seed` chỉ trên DB test đã xác nhận. Từ root chạy `git diff --check` và `git diff -- server/test`. Đây là lệnh kế hoạch, chưa phải lệnh đã chạy nghiệp vụ.

## 6. Lịch đề xuất và xử lý chậm

| Thời gian | Mục tiêu | Cần bàn giao |
| --- | --- | --- |
| 19/12, lượt chuẩn bị | Kế hoạch, xác định blocker và commit mốc do người dùng thực hiện | Plan/checklist/log |
| 20/12 | N0–N2, sớm chốt helper/schema/seed | H1 cho Tân; N3 bắt đầu khi có catalogue |
| 21/12 | N3–N6, tự kiểm rule và quyền | Quy tắc xanh có test; phần chưa xong nêu rõ |
| 22/12 | N7 với Vinh/Tân, sửa lỗi tích hợp | Evidence và bản review |
| 23/12 | Retest phần sửa, chốt hồ sơ trước đóng ZIP | Vinh tổng hợp; hạn nộp 22:00 UTC+7 |

Đây là mục tiêu phân bổ, chưa xác nhận quỹ giờ làm việc của người dùng. Khoảng 37 giờ dồn trước mốc 21/12 có rủi ro cao; không giảm nghiệm thu hoặc đánh dấu xong để giữ lịch. Nếu chậm, ưu tiên H1 và R1/R2/R3, ghi rõ phần thiếu, điều chỉnh mốc với nhóm thay vì chặn im lặng. Không tự gửi tin/comment thay người dùng.

## 7. Trạng thái kế hoạch và bước bắt đầu

Kế hoạch được soạn ở lượt này; triển khai backend, DB, SMTP, test HTTP, build và UI đều **NOT RUN**. Các thay đổi trước lượt lập kế hoạch ở brief/AI log/checklist được giữ lại, chưa commit.

Bước tiếp theo là N0: rà rubric/môi trường và baseline; đồng thời chuẩn bị danh sách cần chốt ở N1. Sau khi người dùng commit mốc tài liệu, các lượt code đi theo contract → test đỏ đã kiểm chứng/commit → code → test xanh → review. Yêu cầu hiện tại chỉ lập kế hoạch, chưa cho phép tự thực thi toàn bộ N0–N7.

## 8. Cập nhật thực hiện ngày 19/12/2026

Người dùng đã yêu cầu thực hiện plan ở prompt tiếp theo; giới hạn chỉ lập plan ở mục 7 là bối cảnh của lượt trước. Quy tắc commit trước code/test-first và phạm vi file vẫn áp dụng.

- N0: cài dependency có sẵn, 15/15 test không DB đạt. Người dùng chưa cấu hình được DB nên sau đó tự tạo cluster test tạm, chạy đủ 34/34 test nền (gồm seed/resetDb) và dừng instance; không chạm DB người dùng. [Bằng chứng](../../checks/pa4/nguyen/n0-baseline-2026-12-19.md).
- N1: đã soạn [model, helper, seed và test matrix](pa4-nguyen-n1-design.md), thêm phần PA4/Changes cho 03–05/10/11. Đây là draft sẵn review/commit, chưa baseline.
- Gate hiện tại: tài liệu/contract chưa commit, HEAD vẫn 07482cc; cần người dùng commit mốc theo AGENTS/plan trước triển khai code. Có thể tái tạo DB test bằng runner; test rule còn chưa viết và không được giả đỏ nghiệp vụ bằng 404.
- N2–N7 và test rule PA4: chưa thực hiện, **NOT RUN**. Rubric PA4, catalogue DB, adapter jobs/reminders và review helper vẫn là phụ thuộc chưa giải quyết.

### Sau commit 5e73837

Người dùng xác nhận đã commit; Git xác minh `5e73837 docs(pa4-n): prepare contracts and verify foundation baseline`, working tree sạch. Đã chuyển sang bước viết test N2: 9 test HTTP R1/S4, runner chọn file riêng và không ghi đè evidence baseline. Kết quả trước implementation là 9 lỗi prerequisite 404, **chưa được tính RED nghiệp vụ**. [Báo cáo](../../checks/pa4/nguyen/n2-r1-preimplementation-2026-12-19.md).

Chờ lưu mốc test consumer riêng trước khi code, không ghi N2 xong hoặc coi tất cả test requirement đã được đáp ứng. Test/implementation/ghi nhận business RED cần lịch sử thật; không chỉnh expected/seed hoặc viết handler sai có chủ đích để làm đẹp quá trình.

### Sau commit ec2b267 — N2 implementation

Đã xác minh commit test và working tree sạch. N2 có hai API lịch, schema/seed bốn module làm foundation, ba helper dùng chung cộng lockBookingResources. HTTP R1/S4 giữ nguyên đạt 9/9; hồi quy nền và verification helper/RLS bổ sung đạt 48/48. [Báo cáo triển khai](../../checks/pa4/nguyen/n2-implementation-2026-12-19.md).

H1 có source/export để Tân review, chưa có consumer/review được xác nhận. Lịch sử 404 RED không được tính RED nghiệp vụ và chưa đạt phần yêu cầu đó. Chưa có API chat/bookings/G11 hoặc R3 giá catalogue. Bước kế tiếp là commit code N2 xanh của người dùng trước lượt AI tiếp; N3 cần interface catalogue Vinh và test consumer riêng. Supabase mới organization, xem [bước tạo project](pa4-nguyen-supabase.md), chưa dùng thay test cluster.
