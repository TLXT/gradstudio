# PA4-N · N1 — Thiết kế triển khai và bàn giao contract

Ngày 19/12/2026 · Nguyên — 24120394 · issue #34 · HEAD khảo sát `07482cc`.
Tài liệu này cụ thể hóa [N1 trong plan](pa4-nguyen-plan.md) và các bổ sung PA4 trong API resource. Đây là quyết định thiết kế đề xuất cho phần Nguyên, chưa là xác nhận của Vinh/Tân, chưa có migration/handler/test rule PA4 được thực thi.

## 1. Phạm vi contract PA4

Giữ method/path, shape JSON, field errors và quyền đã có của PA3; thay mock RAM bằng PostgreSQL. API không có MOCK_MODE ở server thật. Dữ liệu phải tồn tại sau restart và chỉ đổi khi có request/seed chủ động. Test PA4 dùng token nền #33 và DB test riêng. Không thay ứng dụng React hoặc mock PA3 ở bước này.

| Contract | Endpoint | Quyền | Rule/test dự kiến |
| --- | --- | --- | --- |
| 03 | GET/POST conversations, GET detail, POST messages | GET/list/message: Admin hoặc khách sở hữu; create: khách | Chat, S4 |
| 03 | POST proposals | Admin | R1, R2, S4 |
| 03 | POST proposal decision | Khách sở hữu | R2, S4 |
| 04 | GET schedule/resources, POST schedule/check | Admin | R1, S4 |
| 05 | GET bookings, GET detail | Admin hoặc khách sở hữu | R3, S4 |
| 05 | POST bookings | Admin | R2, R3, S4 |
| 05 | PATCH schedule, POST cancel, PATCH final-link | Admin | R7, S4 |
| 10 | GET/POST admins | Superadmin | S4/G11 |
| 11 | GET/PUT settings | Superadmin | G11, R1, R7, R9 |

Sai ownership đọc entity trả 404 theo API index; sai role trả 403; thiếu token trả 401. Unknown fields trả 400, kể cả `role` khi tạo Admin và các trường tiền khi tạo booking. Lựa chọn từ chối role phù hợp contract hiện có thay vì bỏ qua như wording issue; không cho phép client đổi role.

## 2. Model DB và thứ tự khởi tạo

| Module / bảng dự kiến | Trường chính | Constraint và ghi chú |
| --- | --- | --- |
| chat / conversations | id, customer_id, package_id nullable, status, created_at, updated_at | customer FK users, status enum/check; package tham chiếu catalogue sau khi Vinh chốt bảng |
| chat / messages | id, conversation_id, author_id, kind, text, request_data nullable, created_at | FK conversation/users; kind/text/request theo contract 03 |
| chat / proposals | id, conversation_id, package_id, schedule JSONB, status, is_active, created_at, decided_at | FK conversation; partial unique mỗi conversation có tối đa một is_active=true; kiểm JSON ở API; vô hiệu cũ và ghi mới cùng transaction |
| schedule / studio_resources | id, name, kind, user_id nullable | kind makeup/photographer/room, user FK users cho staff; không tự suy chức năng nhân viên từ role staff |
| schedule / resource_busy | id, resource_id, starts_at, ends_at, reason | FK resource, starts_at < ends_at; dùng cho bận cố định như Mai 08:00–12:00 |
| bookings / bookings | id, conversation_id, proposal_id, customer_id, package_id, status; các cột giao Tân ở mục 3 | unique conversation_id và proposal_id; liên kết proposal đúng conversation kiểm trong transaction; seed fixture cần conversation/proposal phù hợp |
| settings / studio_settings | id cố định studio, opens_at, closes_at, reminder_offset_hours, time_zone | một row, opens < closes, offset integer 1–168, Asia/Ho_Chi_Minh |
| users (Vinh) | giữ nguyên | Admin mới vào users; bcryptjs theo nền; không thêm admins store |
| catalogue (Vinh) | tên bảng và query giá CHƯA CHỐT | Không hardcode dữ liệu gói vào service. Đợi interface trước R3/FK package |
| jobs/reminders (Tân) | schema theo 07/08 PA4 của Tân | Không tạo bảng thứ hai hoặc giả module Tân để tick nghiệm thu |

Seed runner hiện chạy schema rồi seed từng module, không chạy toàn bộ schema trước. Vì chat chạy trước bookings, không thêm FK conversations.booking_id tới bảng bookings chưa tồn tại. Response conversation.bookingId được query bằng bookings.conversation_id sau khi bảng có, không giữ hai nguồn liên kết. activeProposal được query từ proposals.is_active, không cần FK vòng. FK catalogue chỉ được viết sau khi biết bảng thực của Vinh.

Lịch bận booking được đọc từ bookings có status booked; completed vẫn cần bảo toàn lịch sử chiếm dụng trong khoảng đã diễn ra, chính sách truy vấn lịch sử này phải thống nhất trong kiểm thử R1. cancelled/pending_deposit không chiếm tài nguyên. Cùng nhân viên không được trùng giữa vai trò makeup và photographer nếu một người hỗ trợ cả hai. Phòng chỉ bị chiếm trong khoảng chụp.

## 3. Giao diện cần Tân review trước consumer

Đề xuất dùng đúng tên/path trong tài liệu Tân ngày 19/12: CommonJS, async, export từ `server/src/modules/bookings/service.js`.

| Hàm | Đầu vào / kết quả | Trách nhiệm |
| --- | --- | --- |
| checkClash(client, { bookingId, excludeBookingId = bookingId }) | client của transaction hiện tại; trả [] hoặc conflict array theo 04 | Chỉ đọc, không ghi. Đọc booking theo ID; không có trả AppError 404. Kiểm nhân viên/phòng/giờ mở cửa, loại đúng booking yêu cầu |
| applyBookingTransition(bookingId, to, client) | Trả row booking sau cập nhật | Khóa booking, kiểm bước; pending_deposit→booked, booked→completed, pending_deposit/booked→cancelled. Bước khác 409. Không tự ghi payment/jobs/reminders |
| getReminderOffsetHours(client) | Trả integer 1–168 | Đọc studio_settings qua transaction; mặc định 24 khi row chưa seed; thiếu bảng là lỗi tích hợp, không nuốt lỗi để trả thành công |

Ngoài helper theo bookingId, module schedule cần hàm nội bộ kiểm trực tiếp schedule cho POST check/proposal và lịch mới G10. Không buộc ghi booking tạm để kiểm tra lịch.

**Điểm cần review quan trọng:** checkClash là read-only nên một lần check riêng lẻ chưa chống race. Đề xuất mọi thao tác chiếm/đổi/giải phóng tài nguyên lấy cùng transaction advisory lock cho studio theo key cố định trước mọi booking row lock; giữ tới COMMIT/ROLLBACK. Đổi/hủy dùng cùng thứ tự studio → booking. Tân cần lấy cùng lock trước checkClash; transition sang booked kiểm lại R1 dưới lock trước ghi để không tin kết quả check cũ. Chi tiết key/hàm acquire lock phải bàn giao cùng code H1, không tự cho rằng Tân đã dùng đúng. Khóa toàn studio đơn giản, chấp nhận tuần tự hóa lượt ghi demo; POST check đọc không khóa giữ slot. Khi có deadlock/retry, không tự lặp giao dịch thanh toán bên ngoài.

### Cột bookings cần giữ tương thích với Tân

- id, customer_id, package_id: text; photo_quota: integer.
- status: pending_deposit/booked/completed/cancelled.
- total_amount, deposit_amount, balance_amount: integer VND; tổng > 0, cọc + còn lại = tổng.
- deposit_status, balance_status: pending/paid; quyền ghi payment thuộc Tân.
- photographer_id, makeup_id nullable, room_id: text.
- shoot_starts_at, shoot_ends_at, makeup_starts_at nullable, makeup_ends_at nullable: timestamptz, cặp makeup cùng null hoặc cùng có; thứ tự thời gian hợp lệ.
- final_file_url nullable, photos_ready boolean; photos_ready thuộc Tân, final_file_url thuộc Admin của Nguyên.
- created_at, updated_at: timestamptz.
- Bổ sung Nguyên: conversation_id, proposal_id, package_name snapshot nếu contract/query catalogue cần; không đổi cột Tân đang đọc.

Tân tạo job/nhắc sau cọc và gọi helper trong cùng client. Đổi/hủy phía Nguyên cần adapter đồng bộ jobs/reminders cùng transaction, chưa có interface backend tương đương callback RAM PA3. Chưa có adapter thì trả 503 BOOKING_WORK_UNAVAILABLE cho mutation cần đồng bộ và rollback; không báo thành công rồi bỏ dữ liệu liên quan.

## 4. Seed và câu chuyện kiểm thử

PA3 examples cũ giả định GS-1024 chưa tồn tại trước create. Phân công seed PA4 của Tân lại cần GS-1024 chờ cọc ngay từ seed. Tách hai nhóm bài thử, không âm thầm dùng lại cùng premise.

| Fixture PA4 dự kiến | Trạng thái đầu | Mục đích |
| --- | --- | --- |
| GS-1024 / hội thoại và proposal seed riêng đã accepted | pending_deposit, 24/10 makeup 13:00–14:00, chụp 14:00–16:00 | R4/payment của Tân, không dùng POST create để tạo lại |
| conv-linh-create-pa4 | chưa có proposal/booking, customer-linh | R2/R3: tạo proposal → decline → proposal mới → accept → POST bookings, dùng ID response mới |
| conv-customer2-pa4 | customer-2, chưa có booking | S4 phạm vi hội thoại và danh sách |
| GS-1030 | pending_deposit, Mai makeup 08:00–09:00, chụp 09:00–11:00 ngày 24/10 | Ca recheck cọc clash |
| GS-1031 | booked, 27/10 14:00–16:00, cọc paid, balance pending | Tân seed job chụp xong/selection/edit pending |
| GS-1032 | booked, 28/10 14:00–16:00, paid cả hai, photos_ready true, link local | Nhận ảnh; Tân seed dữ liệu gallery tương ứng |
| GS-1033 | booked, 29/10 14:00–16:00, đã cọc | Tân seed 31 preview cho quota test |
| Fixture R7 riêng được tạo/seed tường minh | booked hoặc pending theo test | Đổi/hủy không phá GS-1024 của story |

Booking create mới dùng mã API cấp, không trả trùng GS-1024 đã seed. Ví dụ PA4 đọc ID response cho bước sau; không thay ID expected của checker PA3 để tuyên bố checker PA3 vẫn chạy nguyên trạng trên seed khác. Nếu rubric yêu cầu create phải ra GS-1024 thì cần seed profile riêng được ghi rõ, không xóa seed ngầm. Điểm này còn cần đối chiếu rubric gốc.

## 5. Quy tắc nghiệp vụ đã cụ thể hóa

- Timestamp phải hợp lệ và có offset, normalize +07:00 khi trả lịch; so khoảng [start,end), không so chuỗi ISO. Chặn ngày không tồn tại, makeup kết thúc sau shoot bắt đầu, nguồn staff/phòng không hợp lệ và thời lượng không dương.
- Proposal gửi mới kiểm R1 nhưng không giữ slot. Accept chỉ lưu agreement. Create khóa hội thoại/proposal, unique liên kết ở DB là hàng rào cuối chống tạo đôi.
- R3 lấy giá/nhãn/quota từ catalogue DB thực, snapshot booking. Cọc = Math.round(total_amount * 30 / 100), balance = total - deposit; total phải integer an toàn và vừa giới hạn integer DB. Mốc Premium cho ra 540000/1260000. Cách làm tròn này là bổ sung contract PA4 cần review.
- R7 cho pending_deposit/booked; cancelled/completed trả 409. Cancel lặp trả 409; tài nguyên đã giải phóng không bị đổi thêm. Mọi cập nhật jobs/reminders lỗi phải rollback lịch/booking.
- Final link chỉ lưu khi balance/deposit paid và photos_ready=true. Sai kiểu/URL 400; chưa đủ điều kiện 409. Chặn URL hai dấu //, javascript và ký tự điều khiển; link test dùng file local có thật. Lưu link không complete booking.
- Admin mới name/email/password theo 10; unknown role trả 400; unique email chuẩn hóa bắt lỗi đồng thời; không trả hash và không log body đăng nhập/tạo Admin.
- PUT settings atomic cả openingHours/offset; không dời nhắc hiện tại. Đổi booking thành công lấy offset mới và mốc sớm nhất. Không đổi ngày mẫu theo đồng hồ máy.
- R9 dùng config.now(), SMTP qua config duy nhất. Chọn lệnh npm run reminders (đề xuất, chưa cài thư viện hoặc đổi config). Hai worker phải claim/khóa thống nhất với Tân; chỉ sent sau SMTP chấp nhận, failed có retry rõ; ghi giới hạn process chết giữa SMTP accept và DB commit.

## 6. Test matrix sẵn sàng chuyển thành test HTTP

Mỗi hàng chuyển thành test tên bắt đầu rule ID. Trong cùng test có request hợp lệ; luôn kiểm state trước/sau. Danh sách này là thiết kế test, chưa phải server/test đã chạy hoặc test đỏ đã commit.

| ID | Ca thành công | Ca bị chặn / bất biến |
| --- | --- | --- |
| R1-a | POST check 14:00 available=true | 09:00 false, reason Mai 08:00–12:00, alternative hợp lệ cùng thời lượng/tài nguyên |
| R1-b | Khoảng kết thúc 12:00 nối tiếp khoảng bắt đầu 12:00 | Giao nhau một phút cùng staff/room phải clash |
| R1-c | Pending booking không chặn | Booked chặn cả người/phòng; exclude chỉ bỏ chính booking đó |
| R1-d | Request lịch đúng và nguồn tài nguyên thật | Ngày không tồn tại, thiếu offset, khoảng đảo, sai nghề, query/field dư trả 400 |
| R1/R4 | Một cọc giữ tài nguyên thành công | Hai request cạnh tranh chỉ một bộ booking/jobs/reminders, request kia conflict; chờ Tân để có HTTP R4 |
| R2-a | Accept current proposal rồi POST tạo booking 201 | Chưa accept/declined/stale trả 409; không thêm booking |
| R2-b | Accept lặp cùng quyết định trả 200 | Decision trái ngược hoặc tạo proposal sau booking trả 409 |
| R2-c | Hai create hợp lệ đồng thời | Chỉ một 201, còn lại 409; một booking một conversation, pending chưa chiếm lịch |
| R3 | Create và GET đúng giá gói DB, quota, 30/70 | Inject giá/total/deposit/role/client customer_id bị 400; package không có không được tạo |
| R7-a | Đổi sang giờ trống trả 200, jobs/nhắc cùng lịch | Đổi clash 409 giữ nguyên toàn bộ trước–sau |
| R7-b | Hủy booked trả 200 và giải phóng lịch | Completed/cancelled không đổi; adapter lỗi 503 rollback |
| R7-c | Lưu link local đủ điều kiện rồi gallery đọc | Link sai 400, chưa paid/photos_ready 409; không tự completed |
| S4-a | Linh đọc hội thoại/booking của mình và list đúng scope | customer2 đọc ID Linh trả 404; thiếu token 401; staff sai role 403 |
| S4-b | Admin được mutation booking, Superadmin tạo Admin/settings | Linh mutation Admin 403; Admin mutation G11 403 |
| S4/G11 | Superadmin tạo Admin, login mới qua auth/me | Duplicate email 409, role trong body 400, không trả hash |
| G11/R7 | PUT setting hợp lệ rồi đổi lịch áp dụng offset mới | PUT lỗi không đổi cả hai nhóm, nhắc cũ giữ thời điểm cho tới đổi lịch |
| R9-a | Qua HTTP chuẩn bị booking rồi worker gửi đúng giờ | Chưa tới hạn không gửi; repeat không gửi lại; cancelled không gửi |
| R9-b | Retry sau SMTP fail có kết quả quan sát được | Không ghi sent khi lỗi; hai runner không gửi trùng bình thường; ghi crash-window limitation |

Chỉ nhận đỏ nghiệp vụ khi HTTP đi tới hành vi đang kiểm; thiếu route/DB/module là blocker hạ tầng. Không sửa test để bù thiếu endpoint, không tự thêm fixture Tân hoặc sửa giá catalogue Vinh để test qua.

## 7. Các mốc chưa được vượt

1. Commit tài liệu/contract PA4 trước code đã có: `5e73837`, xác minh sau khi người dùng báo đã commit. Test consumer R1/S4 đã được chuẩn bị ở lượt sau; chưa commit và chưa có RED nghiệp vụ hợp lệ. Assistant không tự commit theo AGENTS.
2. DB test: ban đầu thiếu server/.env nhưng đã giải quyết cho baseline bằng runner tạo instance test tạm, chạy 34/34 test rồi dừng. Các lần sau có thể dùng cùng phương pháp; không dùng DB mặc định trên máy. Chưa có DB dev thường trực cho thao tác UI/manual.
3. Rubric PA4 gốc: chưa có trong repo local/remote main đã kiểm tra. Chưa thể xác nhận chi tiết chấm hoặc giải quyết dứt điểm seed profile.
4. Catalogue schema và adapter jobs/reminders: chưa có ở baseline. Đã có đề xuất bàn giao cho Tân, chưa có review hay giao diện catalogue DB do Vinh cung cấp.

Chỉ đánh dấu checklist tương ứng khi điều kiện thật sự xong. Thiết kế này đủ review contract/N1, chưa coi N1 đã baseline hoặc H1 đã có code.
