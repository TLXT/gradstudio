# Handoff M02 · Admin tư vấn, xử lý lịch và Superadmin

**Nguyễn Đặng Khôi Nguyên (24120394)** · G4, G5, phần Admin của G6, G10, G11. Contract đang chờ review. Handler và các route React M02 đã chạy với bộ nối kiểm thử. UI khách ở G3/G6 do Vinh triển khai và dùng chung API chat. [Issue #26](https://github.com/TLXT/gradstudio/issues/26) · [PR #28](https://github.com/TLXT/gradstudio/pull/28)

## Tài liệu và dữ liệu đã chuẩn bị

| Tệp | Nội dung |
| --- | --- |
| [03-chat.md](../api/03-chat.md) | G3 mở chat/form yêu cầu, G4 danh sách/chi tiết/trả lời và luồng gửi, đồng ý hoặc từ chối đề xuất. |
| [04-schedule.md](../api/04-schedule.md) | Chọn tài nguyên, kiểm tra clash và gợi ý khung giờ G5. |
| [05-bookings.md](../api/05-bookings.md) | G6 tạo booking, G10 đọc/đổi/hủy/lưu link ảnh và dữ liệu chung cho G7–G9. |
| [10-admins.md](../api/10-admins.md), [11-settings.md](../api/11-settings.md) | G11 danh sách/tạo Admin, đọc/lưu giờ mở cửa và thời gian nhắc. |
| [availability.json](../../mock/data/availability.json) | Seed giờ bận của Mai, các ID tài nguyên và mốc 14:00 được ưu tiên khi gợi ý giờ của story. |
| [settings.json](../../mock/data/settings.json) | Seed mặc định 08:00–19:00, nhắc 24 giờ, múi giờ `Asia/Ho_Chi_Minh`. |
| [conversations.json](../../mock/data/conversations.json), [bookings.json](../../mock/data/bookings.json) | Seed hội thoại trước agreement và hai booking dùng cho đổi/hủy/lưu link. GS-1024 được tạo qua API trong quá trình kiểm thử. |
| [m02-routes.mjs](../../mock/lib/m02-routes.mjs) | Xuất `m02Routes` từ năm handler chat, schedule, bookings, admins và settings để core đăng ký 18 route. |
| [booking-transitions.mjs](../../mock/lib/booking-transitions.mjs) | Tạo booking, kiểm tra lại khi cọc, đổi/hủy, tính giờ nhắc và chuyển hoàn thành khi khách nhận ảnh. |
| [gs-1027-final.webp](../../client/public/demo/gs-1027-final.webp) | Ảnh demo cục bộ cho link giao ảnh, lấy từ ảnh mũ và bằng tốt nghiệp của Feyza Tuğba. [Nguồn và giấy phép](../../PROTOTYPE.md) |
| [check-m02.mjs](../../checks/pa3/nguyen/check-m02.mjs) | Kiểm tra HTTP, dữ liệu trả về và các chuyển trạng thái trên Node. |
| [M02 routes](../../client/src/features/m02/routes.jsx) | Bảy route React, tập hợp từ các feature `admin-conversations`, `admin-scheduling`, `admin-bookings` và `superadmin`. |
| [check-m02-ui.mjs](../../checks/pa3/nguyen/check-m02-ui.mjs) | Build và kiểm thử giao diện trên Chrome headless với bộ nối mock trên loopback. |

## Giao diện kết nối React

Import `createM02Routes({ request, loadPackages })` từ `client/src/features/m02/routes.jsx` một lần khi đăng ký router. Hàm trả `{ admin, superadmin }` là hai mảng route objects cho guard tương ứng của app. Layout chung cung cấp landmark `main`.

- `request(path, { method, body, signal })` nhận đường dẫn tương đối `/api/…`. Mặc định GET. `body` là object JS nếu có. Adapter dùng auth chung, trả dữ liệu JSON đã tách khỏi envelope và ném lỗi có `message`, `fieldErrors`, `conflicts` khi có. Có thể gắn metadata qua `error.body`. Truyền `signal` khi đọc để đóng request cũ khi đổi route.
- `loadPackages(_key, { signal })` dùng catalogue chung. Trả mảng `[{ id, name }]` cho hội thoại G3 chưa gắn gói. UI chỉ gọi loader nếu cần chọn gói.
- `m02.css` scope theo `.m02-page` và ưu tiên token nhận diện có sẵn. Không cần cài component library riêng cho M02.

| Browser path | Role | Bước | API |
| --- | --- | --- | --- |
| `/admin/conversations` | Admin | G4 | GET danh sách và lọc theo `status`. |
| `/admin/conversations/:conversationId` | Admin | G4, G5 | GET chi tiết, POST tin nhắn, link tới tư vấn. |
| `/admin/conversations/:conversationId/schedule` | Admin | G5, G6 | GET chi tiết/tài nguyên, POST check/proposal/create booking. Dùng catalogue cho hội thoại chưa có gói. |
| `/admin/bookings` | Admin | G10 | GET danh sách booking và lọc trạng thái. |
| `/admin/bookings/:bookingId` | Admin | G10 | GET chi tiết/tài nguyên, PATCH đổi lịch, POST hủy, PATCH link ảnh. |
| `/superadmin/admins` | Superadmin | G11 | GET/POST `/api/admins`. |
| `/superadmin/settings` | Superadmin | G11 | GET/PUT `/api/settings`. |

Đường dẫn đã kiểm trên bộ nối thử dùng seed `conv-linh-01`, `GS-1026`, `GS-1027`. Route `/admin/bookings/GS-1024` đến được sau khi Admin tạo booking G6. Khi nhập vào bảng Routes của `FRONTEND.md`, ghi điều kiện sau G6 cho ID này.

## Giao diện kết nối mock core

- **Vinh:** Import `m02Routes` và đăng ký theo `method`, `path`, `roles`. Gọi `handle({ state, user, params, query, body, planBookingWork })`. `query` là `URLSearchParams`, `params` là object tham số đường dẫn, `user` lấy từ auth chung. Handler trả `{ status, body }` và ném `M02Error` có `status`, `message`, tùy trường hợp có `fieldErrors` hoặc `conflicts`. Core áp dụng error envelope, mode và request log chung.
- **State:** Nạp bốn seed vào `state.availability`, `state.settings`, `state.conversations` và `state.bookings`. Handler cần `state.users` dạng mảng dùng chung với đăng nhập. Catalogue cần `state.catalogue.packages`, `shootTypes`, `extras`; package có `id`, `name`, `price` là số nguyên VND. Kiểm tra ID Linh của auth khớp `customer-linh` hoặc chuyển về cùng ID trong seed.
- **Tân:** Gọi `confirmDeposit(state, bookingId, planBookingWork)` sau phản hồi thành công từ test gateway. Helper kiểm tra lịch trước khi ghi. Khi cập nhật booking đã giữ slot, `planBookingWork({ state, previous, next, reminderAt })` nhận bản sao của state và trả đầy đủ hai mảng `{ jobs, reminders }`. Adapter phải dùng đồng bộ và giữ các bản ghi của booking khác. Helper chỉ ghi booking, job và reminder sau khi adapter trả thành công.
- **Giao ảnh:** Gallery dùng `finalFileUrl` qua state chung và gọi `receiveFinalFiles(state, bookingId, customerId)` khi khách bấm **Nhận ảnh**. Tân cần nối trạng thái chuẩn bị ảnh với `photosReady` và thanh toán 70% với `payment.balanceStatus`. Khi thiếu bộ nối công việc, thao tác cần cập nhật job/reminder dừng với `503` và giữ dữ liệu hiện tại.

## Endpoint để Vinh ghép vào index

Các endpoint dưới đây là bản nháp để review. Auth dùng Bearer, role và error envelope từ API chung. Khách chỉ thao tác trên hội thoại và đọc booking thuộc tài khoản mình.

| Method | Path | Role | Bước | Contract |
| --- | --- | --- | --- | --- |
| GET | `/api/conversations` | Admin, Khách | G3, G4 | [Chat](../api/03-chat.md) |
| POST | `/api/conversations` | Khách | G3 | [Chat](../api/03-chat.md) |
| GET | `/api/conversations/{conversationId}` | Admin, Khách sở hữu | G3, G4, G6 | [Chat](../api/03-chat.md) |
| POST | `/api/conversations/{conversationId}/messages` | Admin, Khách sở hữu | G3, G4 | [Chat](../api/03-chat.md) |
| POST | `/api/conversations/{conversationId}/proposals` | Admin | G5 | [Chat](../api/03-chat.md) |
| POST | `/api/conversations/{conversationId}/proposals/{proposalId}/decision` | Khách sở hữu | G6 | [Chat](../api/03-chat.md) |
| GET | `/api/schedule/resources` | Admin | G5, G10 | [Schedule](../api/04-schedule.md) |
| POST | `/api/schedule/check` | Admin | G5, G10 | [Schedule](../api/04-schedule.md) |
| GET | `/api/bookings` | Admin, Khách | G7, G10 | [Bookings](../api/05-bookings.md) |
| GET | `/api/bookings/{bookingId}` | Admin, Khách sở hữu | G7, G10 | [Bookings](../api/05-bookings.md) |
| POST | `/api/bookings` | Admin | G6 | [Bookings](../api/05-bookings.md) |
| PATCH | `/api/bookings/{bookingId}/schedule` | Admin | G10 | [Bookings](../api/05-bookings.md) |
| POST | `/api/bookings/{bookingId}/cancel` | Admin | G10 | [Bookings](../api/05-bookings.md) |
| PATCH | `/api/bookings/{bookingId}/final-link` | Admin | G10 | [Bookings](../api/05-bookings.md) |
| GET | `/api/admins` | Superadmin | G11 | [Admins](../api/10-admins.md) |
| POST | `/api/admins` | Superadmin | G11 | [Admins](../api/10-admins.md) |
| GET | `/api/settings` | Superadmin | G11 | [Settings](../api/11-settings.md) |
| PUT | `/api/settings` | Superadmin | G11 | [Settings](../api/11-settings.md) |

## Thứ tự checker và fixture cần tích hợp

1. **Auth/catalogue** cần ví dụ login cho checker lấy token từ `FRONTEND.md`, dùng tên `linh`, `thao` và `superadmin`. Xác nhận ID catalogue `graduation-premium`, `graduation-individual` và `makeup`.
2. **Chat** bắt đầu từ `conv-linh-01` chưa trả lời. Chuỗi dự kiến tạo `proposal-01` và `proposal-02` cho hội thoại này. Linh từ chối đề xuất đầu, đồng ý đề xuất sau. Hai ca mở hội thoại G3 tạo ID mới và chạy sau chuỗi này.
3. **Schedule** check 09:00 xung đột với Mai bận 08:00–12:00. Gợi ý makeup 13:00–14:00 với Mai, chụp 14:00–16:00 với Tuấn ở Phòng B. Đến lúc này GS-1024 chưa được tạo.
4. **Bookings** dùng `conv-check-pending` và `proposal-check-pending` cho ca tạo khi chưa có agreement. Tạo GS-1024 từ `conv-linh-01` và `proposal-02`. Dùng seed `GS-1026` đã đặt cho thử đổi/hủy, `GS-1027` đã trả đủ và có ảnh sẵn sàng cho thử lưu link. Cả hai seed bắt đầu ở ngày khác 24/10.
5. **G7–G9** tiếp tục từ GS-1024 Chờ cọc 30%. Tân cần một fixture riêng cho cọc xung đột để giữ luồng chính có thể chạy đến Nhận ảnh.
6. **G11** dùng email thử `admin-g11@gradstudio.test` chưa tồn tại. Ví dụ settings đổi offset sau các ví dụ G7. Khi đổi offset giữ các nhắc đã lập, khi đổi booking thành công lập lại từ cấu hình hiện tại.

## Điểm chốt cùng Vinh và Tân

- [ ] **Vinh:** Chốt endpoint và dạng payload G3, nguồn type/extra/package từ catalogue. Kiểm tra form Admin truyền `packageId` khi gửi đề xuất đầu tiên cho hội thoại chưa có gói.
- [ ] **Vinh:** Ghép method/path/role vào API index và thống nhất shape lỗi, ID user từ auth, cách đăng ký handler và cách seed được nạp vào state chung.
- [ ] **Tân:** Đối chiếu booking ID và shape payment/jobs/gallery, thứ tự recheck, tác động của đổi/hủy lên công việc và dữ liệu nhắc lịch. Chốt fixture G7–G9 dành riêng và link ảnh có file trong bản build.
- [x] **Nguyên:** Chuẩn bị manifest mock, handler exports, seed và kiểm thử M02 bằng bộ nối thử.
- [x] **Nguyên:** Viết route React M02 và kiểm thử trên ứng dụng thử.
- [ ] **Nguyên và Vinh:** Đăng ký các route vào router, auth và API client chung. Chạy lại kiểm thử trên app và mock tích hợp.

## Kiểm tra và phần còn thiếu

- `node --test checks/pa3/nguyen/check-m02.mjs` đạt **6/6**. Lệnh chạy CLI contract checker với 30 ví dụ qua 18 route M02 và một ví dụ đăng nhập fixture. CLI báo 31/31 ví dụ, 19/19 route và 0 FAIL. [Kết quả](../../checks/pa3/nguyen/m02-mock-check.md)
- Kiểm tra G4–G6 phía Admin, G10, G11 và 7 route ở 360/768/1280 px trên Chrome headless với bộ nối thử. Nu Checker không báo lỗi trên cả 7 bản HTML đã render. [Kết quả và ảnh](../../checks/pa3/nguyen/m02-ui-check.md)
- API index, auth, catalogue, mock server chung và ứng dụng React của nhóm chưa có trên nhánh. Chạy checker ở entry point chính, bốn mode mock tích hợp, build Vite của nhóm và luồng G7–G9 trên code của Tân **NOT RUN**.

## PA4-N — N0/N1, ngày 19/12/2026

Phần PA3 trên giữ lịch sử theo thời điểm cũ. PA4-N theo issue #34; nhánh feature/34-pa4-nguyen từ main 07482cc đã có nền #33. Source nền không phải do Nguyên viết lại ở lượt này.

- [Plan N0–N7](../plans/pa4-nguyen-plan.md), [checklist](../plans/pa4-nguyen-checklist.md), [thiết kế N1](../plans/pa4-nguyen-n1-design.md), [bằng chứng N0](../../checks/pa4/nguyen/n0-baseline-2026-12-19.md).
- Đã cài dependency hiện có và kiểm 15/15 boot/errors không DB. Sau khi người dùng báo chưa cấu hình được DB, dùng binaries PostgreSQL sẵn có tạo cluster tạm, chạy đủ 34/34 test nền (gồm seed/resetDb) rồi dừng. [Runner](../../checks/pa4/nguyen/run-isolated-baseline.py) không dùng DB/dịch vụ sẵn có. Rule tests/seed module Nguyên/SMTP/UI **NOT RUN**.
- Bổ sung draft PA4 trong 5 contract của Nguyên, chưa commit/review; chưa có exports/module backend PA4 của Nguyên. Bảng/helper trong N1 là thiết kế, không phải code đã bàn giao H1.
- Cần Vinh: schema/query catalogue DB, đối chiếu phần PA4 trong AGENTS/rubric gốc và cách mở rộng config SMTP tập trung. Không sửa file chung thay Vinh ở lượt chuẩn bị.
- Cần Tân: review chữ ký helper và cơ chế lock, cột booking, profile fixtures, adapter backend đồng bộ jobs/reminders khi đổi/hủy và schema email_status/sent_at. Không dùng callback RAM PA3 như thể đã là adapter PostgreSQL.
- Cần người dùng: commit mốc tài liệu/contract trước code theo AGENTS/plan. Có thể dùng lại cluster tạm cho test thay vì chờ cấu hình DB; DB dev/UI thường trực vẫn chưa có. Không tự push/comment/đóng issue hoặc nhận peer approval.

[Prompt](../../brief.md#pa4-nguyen-start-n0-n1) · [AI log](../../AI-LOG.md#pa4-nguyen-start-n0-n1).

### N2 — Bắt đầu test R1/S4 sau commit tài liệu 5e73837

Ngày 19/12/2026. Thêm `server/test/r1-schedule.test.js`, 8 test R1 và 1 S4 schedule, HTTP thật qua core. Chưa có handler/schema/seed schedule hoặc helper booking PA4. Runner đã có `--test-file` và `--evidence-prefix`, mặc định chỉ chạy 5 file nền để không ghi đè kết quả N0 bằng suite mới.

Kết quả: 9 fail do HTTP 404 ở prerequisite, không tính RED nghiệp vụ; DB tạm đã dừng. Chờ người dùng commit test consumer trước implementation. [Báo cáo/TAP/metadata](../../checks/pa4/nguyen/n2-r1-preimplementation-2026-12-19.md). R4 và test cạnh tranh payment chưa chạy, không lấy SQL setup trạng thái booking của R1 thay bằng chứng payment.

[Prompt](../../brief.md#pa4-nguyen-n2-tests) · [AI log](../../AI-LOG.md#pa4-nguyen-n2-tests).

### H1 draft — source/helper N2 sau commit test ec2b267

Ngày 19/12/2026. Source mới dưới server/src/modules/schedule, bookings, chat, settings; schedule/router được đăng ký vào server/src/routes.js. [Manifest và kiểm thử](../../checks/pa4/nguyen/n2-implementation-2026-12-19.md) ghi file/trách nhiệm/giới hạn. Chưa có peer review hoặc tích hợp payment Tân; không coi H1 đã nghiệm thu.

| Điểm dùng | Giao diện thực tế |
| --- | --- |
| Express routes G5 | GET /api/schedule/resources?date=YYYY-MM-DD, POST /api/schedule/check; chỉ Admin; JSON theo 04 |
| Shared exports | CommonJS require server/src/modules/bookings/service.js → checkClash, applyBookingTransition, getReminderOffsetHours, lockBookingResources, scheduleFromBooking |
| Khóa | `await lockBookingResources(client)` lấy pg_advisory_xact_lock(24120394,1024) trước mọi booking row lock; client phải thuộc db.tx đang mở. Transition cũng tự lấy lock và recheck khi booked |
| Read-only helper | `await checkClash(client, {bookingId, excludeBookingId=bookingId})`; [] hoặc conflicts theo 04, thiếu booking 404; không ghi hoặc tự giữ slot |
| Transition | `await applyBookingTransition(bookingId, to, client)` trả row; pending→booked/cancelled, booked→completed/cancelled, bước khác 409; completed còn kiểm đủ tiền/ảnh/link. Không tự ghi payment/jobs/reminders |
| Offset | `await getReminderOffsetHours(client)` đọc studio_settings, mặc định 24 nếu chưa có row; thiếu bảng vẫn báo lỗi |
| Seed | GS-1024 và GS-1030 pending, GS-1031/32/33 booked; đúng fixture trong thiết kế N1. Tiền/quota là seed snapshot, chưa R3 từ catalogue. Có FK thật tới users/resources/conversations/proposals |
| Cần phối hợp | Tân dùng cùng lock/transaction, cập nhật payment/jobs/reminders atomic. Vinh bàn giao catalogue schema/query/FK, quyền users khi đưa lên Supabase; chat và settings HTTP chưa viết |

Ví dụ nội bộ (không phải public endpoint và không tự nhận giao dịch thật):

```js
const booking = require('./src/modules/bookings/service');
await db.tx(async client => {
  await booking.lockBookingResources(client); // trước SELECT booking FOR UPDATE của caller
  const conflicts = await booking.checkClash(client, { bookingId });
  // Caller xác minh gateway và xử lý conflict, không tin query của browser.
  // applyBookingTransition cũng recheck dưới lock trước khi ghi booked.
  if (conflicts.length) throw new AppError(409, 'RESOURCE_CONFLICT', conflicts[0].reason, {}, { conflicts });
  const row = await booking.applyBookingTransition(bookingId, 'booked', client);
  // Caller ghi payment/jobs/reminders bằng cùng client trước khi db.tx commit.
  return row;
});
```

Test trước source ở ec2b267: 9 fail 404 hạ tầng, không hợp thức hóa thành business RED. Hiện tại 9 HTTP giữ nguyên đạt, toàn kiểm thử 48/48; 5 verification sau code không thay bằng chứng test-first. [Báo cáo](../../checks/pa4/nguyen/n2-implementation-2026-12-19.md).

[Prompt](../../brief.md#pa4-nguyen-n2-implementation) · [AI log](../../AI-LOG.md#pa4-nguyen-n2-implementation).

### N3 độc lập — 22/12/2026, code chưa commit

Source thêm: `server/src/modules/chat/service.js`, `chat/routes.js`, `bookings/routes.js`; sửa chat/schema.sql thêm messages.ordinal identity và index để thứ tự tin ổn định. routes.js chung đăng ký chat/bookings, không thay auth/schedule.

Đã có GET/POST conversations (POST chỉ text chưa gắn gói), GET conversation detail, POST messages, POST proposal decision, GET bookings và GET booking detail. JSON/quyền theo contract, mutation dùng DB transaction và khóa conversation. Không đưa finalFileUrl vào response khách/list. Seed/core/test/package không thay.

Phần chưa có: POST Admin proposal; G3 booking_request/package validation bằng catalogue; POST bookings/R3; R7; G11; email. Nhánh create cần catalogue trả 503 CATALOGUE_UNAVAILABLE, không ghi partial conversation. Chưa có catalogue adapter thật từ Vinh; không dùng mock RAM làm fallback.

Test: `python checks/pa4/nguyen/run-isolated-baseline.py --test-file n3-chat-booking.test.js --no-evidence` đạt 12/12. Hồi quy cùng 5 file nền, r1-schedule và verify-n2-helpers đạt 60/60; chỉ có kết quả console, không TAP/JSON mới. Test đã commit giữ nguyên; trước implementation là 404 hạ tầng, không được đổi thành bằng chứng RED nghiệp vụ. Supabase/build/UI chưa kiểm và không có migration remote ở lượt này.

Mốc cần tiếp theo: người dùng commit code xanh N3 độc lập, sau đó chuẩn bị test cho phần tiếp theo; catalogue của Vinh và adapter Tân vẫn là dependency. [Prompt](../../brief.md#pa4-nguyen-n3-implementation) · [AI log](../../AI-LOG.md#pa4-nguyen-n3-implementation).

### Chuẩn bị N5 độc lập — 22/12/2026

Đã thêm `server/test/n5-superadmin.test.js`, 6 ca HTTP G11/S4 cho Admin accounts, đăng nhập qua auth chung, validation/email trùng/concurrency và settings/quyền. Chạy PostgreSQL tạm với `--no-evidence`: 6 fail vì route 404; không nhận RED nghiệp vụ hợp lệ. Không có N5 implementation hoặc reminders giả.

Code N3 đã được commit bên ngoài trong lúc chuẩn bị test tại 120c4cf, tách đúng khỏi test N5. Mốc tiếp theo là commit test consumer N5 trước implementation. Assistant chưa tự thực hiện Git ghi. Test mới không được dùng để tuyên bố suite tổng đang xanh.

### N5 implementation — 22/12/2026

Đã xác minh test consumer commit f7ccf4a và worktree sạch. Thêm admins/routes.js (users chung, bcryptjs, normalize email, unique conflict 409), settings/routes.js (Superadmin, validate input) và saveSettings trong settings/service.js (upsert atomic; không ghi reminders). Routes chung đăng ký thêm admins/settings, giữ nguyên route cũ.

6/6 test mục tiêu và 66/66 hồi quy (34 nền + R1 9 + N3 12 + N5 6 + verification helper 5) đạt trên PostgreSQL tạm, stop exit 0; không sửa test. Lệnh full dùng các test-file nêu trên, check-file verify-n2-helpers.cjs và --no-evidence. Không có TAP/JSON mới hoặc migration Supabase. G11 UI và vòng đời nhắc thật chưa kiểm.

Đã thêm BACKEND.md làm phần đóng góp hiện có của Nguyên, ghi rõ phạm vi chưa xong và owner khác cần review; không coi tài liệu nhóm hoàn tất. Cần lưu commit code N5 xanh trước bước triển khai tiếp theo: `feat(pa4-n): implement Superadmin accounts and settings`.

### Test N4 trước implementation — 22/12/2026

Đã chuẩn bị server/test/n4-booking-mutations.test.js: 6 ca HTTP pending reschedule/cancel, clash không ghi dở booking, final-link/URL/payment/photo gate và role. Lượt kiểm trên cluster mới: 0 pass/6 fail HTTP 404, không nhận RED nghiệp vụ; instance đã dừng. Chưa có schema/adapter giả của Tân, chưa kiểm booked reschedule đồng bộ jobs/reminders hoặc gallery receive.

Đã đọc jobs/schema.sql, jobs/work.js và reminders/schema.sql từ nhánh tan/pa4-t-payments-step1. Helper planBookingWork chỉ INSERT ... ON CONFLICT DO NOTHING khi tạo, không thể gọi thay cho cập nhật lịch/hủy; R7 liên gói còn cần interface thực sự tương thích. Không copy nguyên nhánh hoặc tự sửa module owner khác.

Các mốc Git còn chờ: commit code N5 xanh, rồi commit riêng file test N4 với message `test(pa4-n): add booking mutation and access contract tests`. Git được xác minh ở f7ccf4a ngày 22/12; không có tiến trình test đang chạy hoặc thao tác commit tự động.

### N4 phase 1 và SMTP foundation — 22/12/2026

Đã xác minh hai commit người dùng: 5462d41 (N5 code) và 10e96b1 (N4 test). API mutations hiện có pending reschedule/cancel và final-link có gate/validation. Booked clash trả 409 trước ghi; booked change/cancel không clash trả 503 trước cập nhật vì adapter công việc chưa có. Không nhận đây là R7 đầy đủ.

Test N4 giữ nguyên đạt 6/6; hồi quy trước SMTP config đạt 72/72. Sau đó người dùng cho phép nodemailer 10.6.10 và SMTP config: đã cài --save-exact --ignore-scripts, thêm config.smtp và SMTP_SECURE trong env example. Probe dependency/config và 2 boot test đạt; chưa có worker, chưa SMTP connection. `config.smtp` chứa user/pass nên tuyệt đối không ghi toàn object vào log.

Hai mốc commit cần tách: `feat(pa4-n): add pending booking mutations and final links` (booking routes/service và tài liệu), rồi `chore(server): add approved Nodemailer and SMTP configuration` (package/lock, config/env.js, .env.example). Chưa tự thực hiện Git ghi. API booked reschedule/cancel, reminders lifecycle, gửi email và tích hợp UI vẫn mở.

Đã hồi quy lại sau SMTP config/dependency: 72/72 pass, 0 fail/skip, 58712.4974 ms, cluster tạm dừng; source/test không sửa sau kiểm tra ngoài tài liệu. Lượt này không còn giới hạn chỉ kiểm boot cho config mới. Không dùng 72 test để nhận worker email đã xong.

### R9 test consumer — 22/12/2026

N4 đã commit tại 6599c6b, SMTP foundation tại 809b18e. Commit SMTP có checks/pa4/nguyen/fixtures/tan-reminders-schema.sql, schema nguyên của Tân tại 29157bf557ba96fb8ac19a370720c69a34c63680; chỉ dựng prerequisite test, không là production module hoặc thay tích hợp #35.

Files mới server/test/r9-reminders.test.js và server/test/fixtures/smtp-capture.js: 7 ca, một ca SMTP TCP thật đạt; sáu ca worker fail vì server/src/send-reminders.js chưa tồn tại. Kiểm đến hạn/owner/time/location, không gửi lặp, đổi setting không dời nhắc, canceled/future/account-only, SMTP lỗi/retry và concurrency. APP_NOW/SMTP được truyền vào child, không đọc cloud .env.

Kết quả 1 pass/6 fail, 4079.118 ms, không phải RED nghiệp vụ hợp lệ; không có worker code hoặc email gửi cho người thật. Commit test trước implementation: `test(pa4-n): add SMTP reminder worker contract tests`. Schema snapshot không chứng minh GET /api/me/reminders đã được mount trong production, vẫn cần tích hợp Tân.

### R9 email worker — 22/12/2026

Đã xác minh commit test d56b8fd và worktree sạch trước implementation. Thêm server/src/modules/reminders/email.js (export sendDueReminders), server/src/send-reminders.js (CLI), script npm run reminders; cập nhật env example và BACKEND/checklist. Không tạo schema/seed/routes reminders của Tân. Worker cần bảng thật theo schema tại commit 29157bf557ba96fb8ac19a370720c69a34c63680 và bookings/users/studio_resources của nền hiện tại.

Khóa booking rồi reminder, recheck booked/due/channel/status; chỉ ghi email_status/sent_at. Gửi qua Nodemailer với config.smtp, giờ config.now(), nội dung chứa booking/time/phòng. Lỗi SMTP ghi failed, retry ở lượt sau; sent không gửi lại trong vận hành bình thường. SMTP accept rồi process/DB chết trước commit vẫn có cửa sổ gửi trùng. Booking mutation phải giữ cùng thứ tự khóa khi tích hợp; SMTP có timeout 10 giây mỗi giai đoạn mạng và giữ lock trong khi gửi.

7/7 test R9 giữ nguyên đạt (5978.6332 ms), PostgreSQL tạm đã dừng, SMTP thu thư cục bộ thực sự nhận thư. Đây không phải xác nhận SMTP bên ngoài, reminders API/UI, hoặc booked reschedule/cancel đã tích hợp. Tái hiện và giới hạn xem mục R9 của BACKEND.md. Không ghi Supabase, không gửi email cho hộp thư thật.

Hồi quy cuối bao gồm 10 file test và verify-n2-helpers.cjs: 79/79 pass, 0 fail/skip, 69177.6892 ms; cluster tạm đã dừng exit 0. Giữ nguyên test commit d56b8fd. Commit code xanh đề nghị: `feat(pa4-n): implement SMTP reminder email worker`. R3/catalogue, booked work-sync, API reminders và tích hợp UI/review vẫn chưa hoàn thành.

### N7 kiểm client API Superadmin — 22/12/2026

Đã xác minh người dùng commit worker tại 455fc3e. Remote main vẫn 07482cc, nhánh Tân vẫn 29157bf; chưa có catalogue production trên main. Không tự merge nhánh hoặc coi module đồng đội đã tích hợp.

Build client ban đầu thiếu vite vì chưa cài node_modules; npm ci --ignore-scripts theo lockfile đã có cài 24 package, npm run build sau đó đạt (133 modules, chunk JS 524.50 kB có warning). Không sửa dependency/lockfile. Hai file dist build có nội dung giống HEAD sau chuẩn hóa newline, đã đưa working tree về CRLF, không để lại thay đổi nội dung dist.

Thêm verify-superadmin-client.cjs, verification sau code chứ không nhận test-first: import API client chung và Superadmin feature thực, gọi HTTP vào Express/DB tạm, kiểm create/refetch/login/error/permission và settings. 2/2 pass, 3359.4457 ms, cluster dừng exit 0. Không sửa server/test hoặc production source. Browser/DOM/auth navigation/responsive vẫn NOT RUN. Commit đề nghị: `test(pa4-n): verify Superadmin client against real API`.

### N7 browser G11 preview — 22/12/2026

Verification client đã được người dùng commit tại 6f11dd7. Thêm serve-isolated-preview.cjs và tùy chọn --test-timeout-seconds (mặc định vẫn 180) cho runner để kiểm thủ công bằng DB tạm; không đổi config ứng dụng hoặc thêm dependency. Preview bind 127.0.0.1:4173, API fixture 127.0.0.1:3001. Fixture không phải test-first; chỉ phục vụ bằng chứng browser, kết thúc bằng stop file và finally đóng tiến trình.

Đã quan sát qua Chrome/CUA: protected direct route qua đăng nhập rồi trở lại settings, lưu offset 36 và F5 còn 36, list Admin Thảo sau loading, Back đúng trang và logout. Báo cáo checks/pa4/nguyen/n7-superadmin-browser-2026-12-22.md ghi đầy đủ phạm vi/NOT RUN, không có PNG/HTML export. Fixture 1/1 pass (159312.2133 ms), cluster dừng exit 0; 1 ca fixture không phải suite UI tự động. Bổ sung giới hạn vòng chờ 800 giây sau lượt kiểm; cú pháp đạt, chưa chạy tới nhánh hết hạn. Cổng 3001/4173 không còn listener sau dừng. N7 tổng và các phụ thuộc liên gói còn mở.

Commit đề nghị: `test(pa4-n): add isolated preview and Superadmin browser checks`.

### Verification M02 và Draft PR #41 — 22/12/2026

Thêm verify-m02-clients.cjs, dùng API modules frontend thật với Express/PostgreSQL tạm: chat hai phía và ownership; scheduling resources/free/clash/field errors; pending reschedule/cancel, final link và role/ownership. 3/3 pass, 1861.264 ms, cluster dừng exit 0, không sửa production source hoặc test đã commit. Verification sau implementation, không dùng làm RED/TDD hoặc nghiệm thu UI.

Đối chiếu lại Vinh_issues ở 50e3be9 thấy catalogue/schema.sql, seed.js, routes.js và data.json. Catalogue chưa có main nhưng đã có ở nhánh owner; cập nhật blocker R3 thành review/tích hợp interface thực, không còn khẳng định toàn remote thiếu catalogue. Không tự copy/sửa module Vinh. Tân 29157bf vẫn cần adapter đổi/hủy work; chưa có bình luận mới ở issue #35 khi kiểm.

Người dùng yêu cầu nguyên văn “Nếu cần đợi thì tạo PR trước để đợi”. Codex đã push các commit hiện có của nhánh feature/34-pa4-nguyen (không auto commit file đang sửa), mở Draft https://github.com/TLXT/gradstudio/pull/41 vào main. GET kiểm lại: open, draft=true, merged=false, head 6f11dd7022f3a3ac0e0d3ae4c4f64b5d8665825a, 13 commit/60 file, Refs #34. Không yêu cầu review hoặc gửi comment riêng; không merge/đóng issue. PR body nêu rõ R2/R3, booked R7, tích hợp Tân/UI/rubric/review còn thiếu; browser checks và verification M02 chưa nằm trong head đã push.

Đã quét 60 file tracked của nhánh đối với private-key/PAT và URL Supabase có password: không thấy pattern; server/.env không tracked, CA certificate công khai được tracked. Credential GitHub chỉ dùng trong bộ nhớ qua Git Credential Manager và HTTPS API, không in/lưu token. Không thay Git config/branch hoặc stage file hộ người dùng. Nội dung PR lưu tại docs/plans/pa4-nguyen-pr-draft.md.

### Test R2/R3 theo catalogue owner — 22/12/2026

PR #41 được GET kiểm lại vẫn open/draft, head 6f11dd7, chưa merge. Việc chờ adapter Tân không ngăn chuẩn bị test riêng Nguyên. Thêm server/test/r2-r3-create-booking.test.js và snapshot nguyên ba file catalogue Vinh (schema.sql, seed.js, data.json) từ 50e3be9, README lưu provenance/SHA-256. Snapshot chỉ chạy trong PostgreSQL tạm, không fallback production hoặc xác nhận tích hợp owner. Không copy catalogue routes, không sửa schema/seed gốc hoặc thêm package giả.

8 ca kiểm: prerequisite catalogue thật pass; 7 ca đều dừng ở POST proposal 404, không nhận RED nghiệp vụ hợp lệ. Duration 10196.8853 ms, exit 1; cluster tạm dừng exit 0. Chưa viết implementation hoặc sửa expected sau thất bại. Coverage thiết kế gồm agreement/decision/proposal clash/concurrent create, server price/quota/snapshot, injection/package binding/roles. Chưa nhận các nhánh sau prerequisite đã chạy hoặc N3 hoàn thành. Kết quả suite 79 ca trước đó không bao gồm file mới.

Mốc cần người dùng commit riêng trước implementation: server/test/r2-r3-create-booking.test.js và bốn file trong checks/pa4/nguyen/fixtures/vinh-catalogue/, message `test(pa4-n): add R2/R3 booking creation contract tests`. Bộ browser checks/hồ sơ trước đó vẫn cần commit theo mốc đã nêu. Không auto commit/push thêm lên PR sau lần tạo PR được yêu cầu.

### R2/R3 implementation và test mở chat tiếp theo — 22/12/2026

Đã xác minh commit test 564aabf và worktree sạch trước code. Thêm bookings/catalogue.js (readPackage: query catalogue owner qua transaction, không fallback), createBooking export trong bookings/service.js; thêm POST bookings và POST proposals cùng service.propose. Không thay shared routes/config hoặc module Vinh/Tân. Proposal khóa conversation, kiểm catalogue/R1 trước thay active proposal và ghi message. Create studio → conversation → proposal, kiểm agreement/unique linkage, đọc giá/quota với share lock, ghi snapshot pending và ID GS-UUID; không giữ lịch hoặc tạo peer work. Package FK và module catalogue production chưa tích hợp.

R2/R3 8/8 pass (10174.9229 ms); hồi quy 11 file test + verify-n2-helpers/verify-superadmin-client/verify-m02-clients đạt 92/92 (65663.0059 ms), 0 fail/skip, cluster dừng exit 0. Giữ nguyên test 564aabf. Chưa nghiệm thu stale accepted proposal create, unsupported quote branches, UI create và bộ module tích hợp đầy đủ; không nhận checklist tổng xong.

Chuẩn bị n3-opening-requests.test.js trước khi sửa opening handler: 4 ca, 1 pass/3 fail 503 (5971.511 ms), cluster dừng. Có text 201 và owner catalogue DB làm control trong mỗi ca; selected package/form bị handler hiện tại từ chối. Không phải 404/module test hỏng; chưa chạy các ca validation sau control G3 fail. Chưa viết G3 implementation. Không lấy 92/92 trước file mới làm kết quả toàn suite mới.

Commit code xanh: `feat(pa4-n): implement proposals and catalogue-priced booking creation` (5 file production và hồ sơ cập nhật). Commit riêng consumer tiếp theo: `test(pa4-n): cover catalogue-backed chat opening requests` (n3-opening-requests.test.js). Không tự commit/push trong lượt triển khai này.

### Mở hội thoại từ catalogue — 22/12/2026

Code R2/R3 đã lưu tại cf67bba, test G3 tại 98ca45a, trước implementation mở hội thoại. Sửa chat/service.js và read adapter bookings/catalogue.js: text có packageId được kiểm tồn tại; booking_request kiểm loại buổi chụp/dịch vụ thêm trong DB, ngày thực/giờ/duplicate/unknown fields, lưu JSON yêu cầu và hội thoại cùng transaction. Giữ ngày story cố định, text chưa chọn gói vẫn hoạt động khi thiếu catalogue. Không sửa module/frontend của Vinh hoặc Tân.

4/4 test G3 giữ nguyên đạt (3646.629 ms). Hai nhóm hồi quy đã đạt: consumers 27/27 (18817.0826 ms), nền 34/34 (8227.8747 ms), có TAP/JSON tại checks/pa4/nguyen/n3-opening-{consumers,foundation}-2026-12-22.*. Lượt full dài trước đó bị ngắt và chỉ có TAP dở tới ca 69, không có summary; không tính pass. Nhóm other-resources đang chạy khi ghi đoạn này. Catalogue production, R7 booked work-sync, review và UI đầy đủ vẫn chưa nghiệm thu.

Kết quả cuối: other-resources 35/35 (56044.3969 ms), exit/PG stop 0/0. Tổng 96/96 qua ba DB tạm độc lập, không phải một lượt full liên tục. Báo cáo checks/pa4/nguyen/n3-opening-2026-12-22.md liên kết phạm vi evidence và giới hạn còn lại.

Rà TAP dở thấy concurrency assertion lỗi, PostgreSQL XX000 và Node out-of-memory; chưa xác định chính xác nguyên nhân assertion. Giữ nguyên log lỗi (gồm trailing whitespace raw stack trace), không coi lượt đó là PASS hoặc chỉ mất handle. Chi tiết trong báo cáo G3.

PR #41 đã cập nhật lên 377e111 sau khi push R2/R3/G3 và evidence; body đồng bộ theo docs/plans/pa4-nguyen-pr-draft.md. GitHub API xác nhận open/draft, chưa merge. R7 booked reschedule/cancel, catalogue production và kiểm liên gói/UI/review vẫn còn thiếu; không đóng #34. Bản jobs/work.js của Tân tại b2eca312 vẫn chưa có adapter đổi/hủy.

### R7 booked adapter phía Nguyên — 22/12/2026

Contract 773d34c, test 940d472, sửa prerequisite settings token 62a0450 trước lưu implementation. Thêm bookings/work-sync.js export syncBookingWork(client,previous,next), gọi từ reschedule/cancel dưới studio → booking lock, adapter khóa jobs rồi reminders. Query đúng schema Tân 01faaec, không sửa module/schema owner; không seed peer schema production. Thiếu bảng hoặc lỗi ghi 503 và rollback toàn bộ. Các chính sách reset pending/nhắc mới, giữ IDs/channels/sent history khi cancel ở contract 05.

17/17 mục tiêu/helper và 22/22 R1/G11/R9 đạt, PG stop 0 cả hai nhóm, có TAP/JSON. Trước đó 0/6 do guard 503, rồi 5/6 vì test setup dùng Admin đổi settings; sửa riêng token sang Superadmin, không đổi API quyền hoặc expected. Evidence checks/pa4/nguyen/r7-booked-2026-12-22.md. Cần Tân review adapter và kiểm payment/jobs/gallery/reminders API trong bản ghép, không còn chờ Tân viết adapter phía booking. Final-link/gallery receive integration vẫn mở.

Bổ sung verify-r7-email-lifecycle.cjs sau implementation: 3/3 đạt, kiểm HTTP reschedule → SMTP CLI due/repeat/new schedule/cancel, rollback khi cancel gặp trigger lỗi và giữ nguyên edit job. TAP/JSON prefix r7-email-lifecycle-corrected-2026-12-22; lượt đầu 2/3 do INSERT setup thiếu giá trị task_type, sửa đúng edit và giữ log lỗi. Không sửa source production, không nhận đây là nghiệm thu peer API/browser.

Verification verify-booking-agreement-quotes.cjs sau code đạt 2/2 (4657.2753 ms), có TAP/JSON r2-r3-edge-verification-2026-12-22: stale accepted proposal không create được, current accepted tạo được/lặp 409, quote invalid bị chặn và quote valid tính đúng tiền. Không sửa backend. Theo điều kiện goal mới của người dùng, chỉ chờ peer acceptance sẽ không ngăn kết thúc; own browser G4/G5/G10 hiện vẫn chưa đủ evidence nên goal chưa xác nhận hoàn thành.
