# Bàn giao Vinh — M01 / PA03

## P01 — chuẩn bị tài liệu làm việc

- Người làm: Lê Thái Vinh — 24120157; reviewer chính: Nguyên.
- Phạm vi: M01 / issue #25, chỉ tài liệu P01; chưa thực hiện P02–P13.
- Message P01 gửi lúc **2026-12-02T02:00:46.006+07:00** (giờ Việt Nam, UTC+7),
  lấy từ timestamp bản ghi hội thoại; không suy từ thời gian file.
- Git trước sửa: nhánh `Vinh_issue`, HEAD `cc6b027bd7418f1fb702a3c740bbe3371ff75ed7`;
  `git status --short`, unstaged diff và staged diff đều không có thay đổi.
- Contract/ứng dụng/mock PA03 chưa có; chưa cài dependencies.

## File thực sự thêm/sửa trong P01

| File | Loại thay đổi | Trách nhiệm và nội dung |
| --- | --- | --- |
| `AGENTS.md` | Sửa | Quy tắc PA03/ownership hiện hành, contract-first, shared files, log/Git/checks; giữ quy tắc PA02 trong phần lịch sử. |
| `README.md` | Sửa | Phân biệt xem PA02 qua HTML và PA03 chưa có source/cách chạy; giữ nội dung PA02. |
| `DESIGN.md` | Sửa | P01 ban đầu ghi chưa chọn thiết kế; bổ sung P01-design theo yêu cầu Vinh: kế thừa diện mạo/bố cục PA02, tách lựa chọn kỹ thuật còn mở; giữ phần PA02 gốc. |
| `brief.md` | Sửa | Giữ prompt cũ; thêm đúng một entry P01 chứa nguyên văn toàn message thực sự gửi và timestamp Việt Nam. |
| `AI-LOG.md` | Sửa | Giữ PA02; thêm heading `## PA#3` và một entry M01/P01 với thay đổi/checks thật. |
| `docs/handoffs/vinh.md` | Thêm | Manifest tài liệu P01, nguồn yêu cầu, trạng thái và các việc chờ review. |

Không xóa file; không sửa HTML/CSS/JS PA02, tạo `client/`/`mock/`/`docs/api/`,
cài package hoặc thao tác ghi Git. Chưa có exports, props, API handler,
endpoint/schema/error/seed ID hay browser route PA03 để bàn giao ở P01.
Tên file/URL cụ thể phải được nhóm chốt ở bước tương ứng, không đoán trong tài liệu.

## Ownership cần Nguyên/Tân xác nhận

1. Vinh điều phối package/lockfile/Vite, router/layout, auth/API client/shared
   CSS/UI, mock core/state/users và README API; auth/catalogue M01 do Vinh làm.
2. Nguyên sở hữu chat/proposals/booking aggregate/transitions và toàn bộ G11;
   gửi contract/handler/seed/route exports của gói mình để Vinh tích hợp.
3. Tân làm payments/jobs/gallery/G7–G9, dùng transitions/state chung;
   gửi contract/handler/seed/route exports và yêu cầu dependency nếu cần.
4. Mỗi người tự giao contract/mock/frontend/checks/evidence; Vinh không viết
   mock toàn nhóm. Handoff không thay prompt/log ở root.
5. Shared changes phối hợp trước; giữ entries cả ba khi merge, không lấy toàn bộ
   ours/theirs. Git do người dùng thao tác; không sửa cấu hình/.git của nhau.

## Thiết kế kế thừa và lựa chọn còn mở

Sau P01, Vinh yêu cầu giữ diện mạo/bố cục PA02 cho PA03; đây là yêu cầu
hiện hành, không còn trạng thái chưa chọn toàn bộ thiết kế. Màu/font/spacing,
component và cách trình bày kế thừa theo `DESIGN.md`. Chưa ghi nhận
Nguyên/Tân review hoặc chốt các lựa chọn kỹ thuật dưới đây.

| Cần chốt | Nội dung gửi nhóm |
| --- | --- |
| Thiết kế kế thừa | Giữ màu/font/spacing, nhận diện và bố cục PA02; review điều chỉnh cần cho role/màn mới, component dùng chung và asset/quyền dùng. Không thiết kế lại theme từ đầu. |
| CSS | CSS thuần hay một framework bundle, scope và shared styles. |
| Trang/URL | Bảng routes thật theo role/G, homes/sign-in/Forbidden/NotFound và điểm nối giữa gói. |
| Router | BrowserRouter hay HashRouter; route exports/layouts, returnTo/direct-route/F5/Back. |
| Thư viện | Phiên bản stack, form/CSS/icon libs nếu cần, lý do và xác nhận trước cài. |
| Interface tích hợp | Schema chat/proposals, booking/payments, error shape, state/users, handlers/exports và thứ tự contract examples; chốt ở giai đoạn contract trước mock/consumer. |

Dependencies thêm trong P01: **không có**. React/Vite/React Router là stack
người dùng yêu cầu cho bước triển khai sau, chưa phải packages đã được cài.

## Kiểm tra và giới hạn

- Đã đọc rules/design/README hiện có, nguồn nghiệp vụ PA01 và đặc tả/prototype PA02;
  đối chiếu các phần liên quan trong rubric PA03 và template AI-LOG trên máy.
- Đã đọc `git status --short`, `git diff --stat`, `git diff --name-only`,
  `git diff --cached --stat`, branch và HEAD; working tree ban đầu sạch.
- Đã kiểm `Test-Path client`, `mock`, `docs/api`: cả ba chưa tồn tại.
- Đã xác định nguyên văn P01 và thời gian gửi từ bản ghi user message;
  giữ cả ký tự xuống dòng/escape/placeholder thực sự gửi, không chép bản prompt mẫu.
- Kiểm cuối tài liệu bằng Python và `git diff --check`: đã chạy, exit 0.
  Đối chiếu HEAD xác nhận nội dung PA02 còn đủ (rules/design/README chỉ hạ cấp
  heading); prompt/log cũ được giữ. P01 có đúng một entry ở mỗi log root,
  nguyên văn prompt 4526 ký tự khớp bản ghi hội thoại và timestamp UTC+7.
  Link/anchor mới trong tài liệu hiện hành trỏ tới file/id tồn tại;
  chỉ sáu file tài liệu của P01 thay đổi, HEAD/nhánh/staging giữ nguyên.
- Lượt quét link đầu tiên báo lỗi vì kiểm cả đường dẫn máy cá nhân nằm trong
  prompt PA02. Đã đối chiếu `git show HEAD:brief.md` xác nhận đó là lịch sử
  có sẵn; sửa phạm vi bộ kiểm để bỏ code fences và phần lịch sử khi kiểm link
  mới. Không sửa nội dung prompt cũ. Bộ kiểm sau điều chỉnh đã chạy đạt.
- Git thông báo LF sẽ được đổi sang CRLF theo cấu hình hiện có; `git diff --check`
  không phát hiện lỗi whitespace. Không đổi cấu hình Git.
- React build/dev/preview, mock/contract checker, auth/flows, responsive/browser,
  keyboard và W3C rendered HTML PA03: **NOT RUN**, chưa có ứng dụng và ngoài P01.
- Chưa có thư mục evidence PA03 vì chưa chạy checks ứng dụng; kết quả kiểm tài liệu
  của P01 ghi tại handoff này và entry AI-LOG tương ứng.

## Nguồn và liên kết

- [Prompt P01 ở root brief](../../brief.md#pa3-m01-p01).
- [AI-LOG P01](../../AI-LOG.md#pa3-m01-p01).
- [Quy tắc](../../AGENTS.md), [thiết kế](../../DESIGN.md), [README](../../README.md).
- Phạm vi issue #25/#26/#27: theo nội dung người dùng cung cấp trong chat;
  chưa xác minh comments/review mới trên GitHub trong P01.
- Đề/rubric: `C:\Users\Lenovo\Documents\26_27\HK1\Web\PA03`;
  templates: `C:\Users\Lenovo\Documents\26_27\HK1\Web\Template`.
- Chưa có `FRONTEND.md`/self-assessment PA03 trong P01. Đóng góp hiện tại là
  ownership, trạng thái chưa có source và các quyết định mở; không tự chấm điểm.
- PR/commit P01: **chưa tạo**; Nguyên/Tân **chưa review/xác nhận** trong lượt này.

## Điểm dừng và bước người dùng cần làm

Gửi Nguyên/Tân diff của sáu file tài liệu: kiểm ownership/shared boundaries,
yêu cầu kế thừa thiết kế PA02 và danh sách lựa chọn kỹ thuật còn cần thống nhất. Chưa coi phần phụ
thuộc đã được duyệt; chưa chuyển sang contract/mock/frontend trong P01.
Sau khi tự đọc diff, người dùng commit bằng GitHub Desktop với tên đề nghị:
`docs(pa3): establish React rules and shared ownership`.


## Bổ sung P01-design — kế thừa thiết kế PA02

- Thời điểm ghi nhận: 02/12/2026 03:45:39 UTC+7, không phải timestamp gửi prompt.
- Yêu cầu: Vinh muốn giữ thiết kế PA02 và yêu cầu chỉnh các tài liệu tương ứng.
- Trước bổ sung: HEAD vẫn `cc6b027bd7418f1fb702a3c740bbe3371ff75ed7`;
  năm tài liệu root đã sửa và `docs/handoffs/` chưa được theo dõi từ P01.
  Giữ các thay đổi đang có, không reset hoặc thay nội dung prompt/log cũ.
- File cập nhật lượt này: `DESIGN.md`, `AGENTS.md`, `README.md`, handoff này,
  `brief.md`, `AI-LOG.md`; file hướng dẫn ngoài repo cũng cập nhật phần thiết kế
  và prompt P01. Khối quy tắc chung cùng các prompt bước khác giữ nguyên.
- Quyết định: kế thừa diện mạo, bố cục, thành phần và tương tác trình bày phù hợp;
  React/API/router, loading/error/empty và yêu cầu chức năng PA03 vẫn bắt buộc.
- Còn mở: CSS, versions/libs, route URLs và bố cục màn mới; không tự cho rằng
  giữ thiết kế đồng nghĩa đã chọn CSS thuần hoặc cả nhóm đã đồng ý.
- [Yêu cầu bổ sung](../../brief.md#pa3-m01-p01-design),
  [nhật ký](../../AI-LOG.md#pa3-m01-p01-design).
- Kiểm tài liệu bổ sung đã chạy bằng Python: giữ nguyên phần PA02 và mọi
  entry brief/AI-LOG cũ; link/anchor mới, UTF-8 và code fences hợp lệ;
  15 prompt vẫn đủ khối chung, chỉ nội dung bước P01 đổi theo yêu cầu thiết kế.
  File hướng dẫn Downloads khớp bản đã kiểm. `git diff --check`: exit 0;
  HEAD/nhánh giữ nguyên, staging không có thay đổi. Có thông báo LF/CRLF
  theo cấu hình hiện có, không thay cấu hình Git.
  Build/mock/browser/W3C PA03: **NOT RUN**; chưa có ứng dụng, ngoài phạm vi.
- Nguyên/Tân chưa review bổ sung này; người dùng tự commit bằng GitHub Desktop,
  có thể dùng tên `docs(pa3): retain PA02 design for React implementation`.


<a id="pa3-m01-p02"></a>

## P02 — draft auth/catalogue và demo accounts

- Vinh — 24120157 — M01/#25. Message P02: `2026-12-02T04:10:52.658+07:00` (UTC+7, timestamp hội thoại).
- Git trước lượt: `Vinh_issue`, HEAD `137560bb07dd9f58d86473c7a603ef6984a1f7db`; status/diff/staged diff sạch.
  Các phần P01/P01-design đã có trong commit mốc; giữ nguyên mọi nội dung đó.
- Người dùng cho phép đề xuất account lúc `2026-12-02T04:12:22.195+07:00`; ghi rõ **chưa nhóm chốt**.
  Không thay placeholder trong prompt gốc bằng dữ liệu assistant đề xuất.
- Trạng thái: draft chờ Nguyên/Tân review, không baseline chung; chưa chuyển P03/P04.

### File P02 thực sự thêm/sửa

| File | Thay đổi | Nội dung |
| --- | --- | --- |
| `docs/api/README.md` | Thêm | /api/Bearer/error/status/index 3 endpoints, example order/modes/Changes và mục chờ xác nhận. |
| `docs/api/01-auth.md` | Thêm | Login/me/User/token, 5 account đề xuất, validation/error/http examples/Changes; không làm G11. |
| `docs/api/02-catalogue.md` | Thêm | Public aggregate catalogue, schema/giá/null/nested lists/ảnh/review demo, http examples/Changes. |
| `FRONTEND.md` | Thêm | Đủ 7 mục rubric; Team/Demo accounts điền từ phạm vi thật và bảng đề xuất; phần chưa có ghi rõ. |
| `brief.md` | Sửa, nối thêm | Đúng một entry P02 chứa toàn message nguyên văn, kèm phản hồi làm rõ thật theo thứ tự. |
| `AI-LOG.md` | Sửa, nối thêm | Một entry P02 dưới PA#3 với Changes/Rejected/Checks thật. |
| `docs/handoffs/vinh.md` | Sửa, nối thêm | Manifest này, interfaces dự thảo, dependencies/checks/blockers. |

Không sửa AGENTS/DESIGN/README hoặc source PA02; không tạo mock/client/seed,
cài thư viện, copy checker hoặc ghi Git. Không viết contract chat/payments/G11 thay owner.

### Endpoints, schema và điểm nối cần review

- POST `/api/auth/login` public: email/password → token + User(id/name/email/role).
- GET `/api/auth/me`: Bearer của mọi role → User; missing/invalid token 401.
- GET `/api/catalogue` public: studio/services(packages nested)/extras/photos/reviews.
- Error envelope: error.code/message/fieldErrors (object key → string, lỗi chung {}).
- Account proposal IDs: u-linh/u-thao/u-mai/u-tuan/u-superadmin; credentials tại
  FRONTEND và auth; chưa được nhóm chốt hoặc seed thật. Token đề xuất token-<id>,
  seed accounts vẫn hợp lệ qua restart. Logout phía client, chưa revoke endpoint.
- Catalogue IDs: service-graduation/yearbook/portrait; package-graduation-premium/
  yearbook/portrait; extra-makeup/costume; photo-graduation/yearbook/portrait.
  Chưa có entity runtime/seed thật. Nguyên cần chốt G3/proposals/booking references;
  Tân chốt giá snapshot/payment/jobs references qua booking-transitions của Nguyên.
- Premium 1.800.000đ, 120 phút chụp, 30 ảnh chỉnh, makeup included; extras giá
  riêng chưa biết là null, không cộng makeup lần hai; starting prices không phải quote.
- Reviews chỉ là mẫu isDemo; metadata source/alt/caption/size từ repo, src đích
  /shared/catalogue dự kiến chưa bundle. Cần kiểm quyền/đường dẫn trước triển khai.
- Browser routes/route exports/handler exports/props chưa có trong P02;
  dependencies thêm: không. Chưa có đóng góp evidence app/self-assessment để nhận điểm.

### Cần Nguyên/Tân xác nhận trước baseline

1. Bảng 5 accounts/IDs/credentials/tên hiển thị; User/token/error schema dùng chung.
2. Một users store auth/G11; một state/booking aggregate/transitions, không store riêng.
3. Service/package/extra IDs/shootType và nullable fields/starting price; contract
   request/proposals của Nguyên không suy validation từ catalogue response.
4. Cách quote/payment giữ snapshot giá và chỉ giữ slot sau deposit + recheck.
5. Catalogue metadata đủ cho UI kế thừa album; chấp thuận review mẫu và target assets.
6. Resource docs/endpoint index/ordering toàn nhóm ở P03. Credentials được phép
   đề xuất không đồng nghĩa Nguyên/Tân đã review hoặc contract đã approved.

### Checks P02

- Đã đọc Git/rules/design/handoff hiện hành, rubric và README checker; repo chưa có credentials.
- Đã kiểm ba file ảnh nguồn tồn tại và kích thước thật; credit từ PROTOTYPE,
  chưa duyệt giấy phép ngoài web hoặc bundle asset target.
- Kiểm tĩnh bằng Python đã chạy đạt: 11 cặp http request/response có JSON hợp lệ,
  đủ coverage cho 3 endpoints trong index, token/error envelope thống nhất;
  5 accounts/4 roles khớp giữa auth examples và FRONTEND. IDs/references catalogue,
  Premium 1.800.000đ/120 phút/30 ảnh và kích thước 3 ảnh nguồn khớp dữ liệu đã đọc.
- Đã chạy riêng hai hàm parser `demoAccounts` và `endpointTable` nguyên bản của
  checker đề bằng Node: đọc được đúng 5 account và 3 endpoint. Không chạy main,
  không gọi HTTP/server, không sửa/copy công cụ checker vào repo ở P02.
- Đã kiểm link/anchor, code fences/UTF-8, 7 mục FRONTEND, Changes ở cả 3 API docs;
  prompt P02 nguyên văn 3997 ký tự và phản hồi làm rõ khớp bản ghi/timestamp thật.
  Mỗi log root có đúng một entry P02, mọi nội dung cũ giữ nguyên ở đầu file.
- `git diff --check`: exit 0; đúng 7 tài liệu thay đổi, HEAD/nhánh/staging giữ
  nguyên. Git chỉ thông báo LF/CRLF theo cấu hình hiện có; không đổi cấu hình.
- HTTP/contract checker/mock restart/modes/build/browser/W3C: **NOT RUN**,
  chưa có server/client và ngoài P02. Không có PASS chức năng.
- PR/commit/review P02: chưa tạo/chưa nhận. Dừng để Nguyên review auth/catalogue,
  Tân review error/accounts/IDs; không viết mock/consumer trước contract commit/review.

Prompt: [brief P02](../../brief.md#pa3-m01-p02); [AI-LOG P02](../../AI-LOG.md#pa3-m01-p02).
Commit đề nghị sau khi người dùng đọc diff: `docs(api): define auth catalogue and demo accounts`.
Đây là commit draft có thể review, không tự ghi baseline toàn nhóm hoặc Done #25.


<a id="pa3-m01-p03"></a>

## P03 — review snapshot M02 và điểm nối chung

### Phạm vi, Git và nguồn đã mở

- Lê Thái Vinh — 24120157 — M01/#25. Prompt gửi `2026-12-02T04:41:42.174+07:00` (UTC+7,
  timestamp thật từ user message, không suy từ mtime).
- Trước sửa: `Vinh_issue`, HEAD `22c5e0b8f868bd5509db6cbfea46841956bda6f2`, working tree/staging sạch.
- [PR #28](https://github.com/TLXT/gradstudio/pull/28) head **`ad1405a4a3bd8a994aa6198415a6468e9e88a2da`**, branch feature/Nguyen_Issue,
  base cc6b027bd7418f1fb702a3c740bbe3371ff75ed7. API trả open, merged=false;
  đã đọc 48 changed-file entries, 3 commits, 0 issue comments và 0 GitHub reviews.
  Đã tải/đọc các contract, handler/helper, seeds, route exports/API/UI và fixture
  cần cho sáu nhóm kiểm của P03 tại SHA này. Source tham chiếu lưu ngoài checkout;
  không fetch Git, merge hoặc copy source/seed M02 vào repo.
- [Discussion #29](https://github.com/TLXT/gradstudio/discussions/29): đã đọc toàn bài TLXT và bình luận bổ sung
  [discussioncomment-20057601](https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601), 1 comment/0 replies hiện trên trang.
  Cả bài và comment còn yêu cầu xác nhận; chưa có phản hồi Nguyên/Vinh duyệt chúng.
- Ý hướng P03: theo hướng bổ sung cụ thể khi khớp code/rubric; mỗi điều chỉnh của
  Vinh vẫn là draft chờ review, không biến ý kiến TLXT thành đồng thuận nhóm.
- PR/contract Tân: người dùng chưa có link, không tìm thấy 06–09 trong snapshot
  M02. Chưa đọc code M03; kết luận baseline cả ba: **CHƯA ĐỦ DỮ LIỆU**.
- Web mở được PR/discussion; API từ sandbox lỗi DNS, đã dùng quyền mạng chỉ đọc
  để lấy metadata/source công khai. Parser HTML bs4 không có sẵn, chuyển sang
  HTMLParser built-in và đọc đủ 2 comment-body blocks, không cài thư viện.

### 1. Đăng nhập, accounts và users store

**Đã đọc:** [mock/data/conversations.json:3](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/conversations.json#L3-L17),
[mock/data/availability.json:1](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/availability.json#L1-L28),
[checks/pa3/nguyen/m02-test-fixture.mjs:8](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/m02-test-fixture.mjs#L8-L32),
[mock/handlers/admins.mjs:8](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/admins.mjs#L8-L35).

- customer-linh, staff-mai, staff-tuan có trong seed liên quan; P02 dùng u-linh,
  u-mai, u-tuan sẽ không khớp ownership/resource IDs. Draft auth P03 đã đổi.
- admin-thao/user-superadmin thấy ở fixture, không có auth/users seed thật trong
  PR. Vinh đồng bộ đề xuất ID theo fixture, ghi rõ mức bằng chứng; tên Linh khớp
  Nguyễn Thùy Linh trong seed. Email Linh/Thảo/Superadmin khớp P02; Mai/Tuấn và
  passwords chưa được chứng minh qua auth chung.
- [checks/pa3/nguyen/check-m02.mjs:15](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/check-m02.mjs#L15-L26) dùng mật khẩu fixture riêng và
  token tên account, không phải bảng demo/token opaque của Vinh. Không đổi
  mật khẩu đề xuất để chạy cho khớp fixture. Token-restart/auth thật **NOT RUN**.
- G11 đọc/ghi state.users; shared auth chưa tồn tại nên chưa kiểm runtime chung
  store. customer-check chỉ là owner fixture phụ, không tự thêm account thứ sáu
  hoặc cho Linh thao tác booking của customer-check.

### 2. Error, role, Bearer và ownership

**Đã đọc:** [mock/lib/m02-request.mjs:1](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/m02-request.mjs#L1-L49),
[mock/handlers/schedule.mjs:109](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/schedule.mjs#L109-L142),
[client/src/features/m02/state.js:71](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/client/src/features/m02/state.js#L71-L80),
[client/src/features/m02/ui.jsx:62](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/client/src/features/m02/ui.jsx#L62-L98).

- Bài Discussion ban đầu dùng fields làm ví dụ; comment bổ sung/M02 dùng fieldErrors
  và conflicts. Vinh giữ fieldErrors, thêm conflicts tùy trường hợp, không hai tên
  field-error chuẩn song song. M02Error có status/message/fieldErrors/conflicts,
  không có machine code; API index nêu mapping 409/503 còn cần chốt.
- Serializer phải giữ key lồng và conflicts(reason/resourceType/resourceId/startsAt/
  endsAt); client unwrap error envelope cho M02 helpers đọc được. Một wrapper dư
  error.body.error sẽ làm mất lỗi cạnh trường và lý do clash trên M02 UI.
- m02Route kiểm user/role; Customer chỉ quyết định proposal của mình. Chi tiết
  conversation/booking của người khác trả 404, sai role trả 403; không ép đổi 404
  này sang 403 trong core. Kiểm Bearer cụ thể và token-restart phụ thuộc core Vinh.
- Fixture HTTP có serializer lỗi phẳng, xem
  [checks/pa3/nguyen/check-m02.mjs:95](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/check-m02.mjs#L95-L113). Nó chứng minh cách test riêng,
  không chứng minh envelope chung đã được tích hợp hoặc token thật được parse.

### 3. G3–G6 chat/request/proposal

**Đã đọc:** [docs/api/03-chat.md:20](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md#L20-L50),
[mock/handlers/chat.mjs:21](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L21-L64), [mock/handlers/chat.mjs:82](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L82-L150),
[mock/lib/booking-transitions.mjs:19](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L19-L31),
[client/src/features/admin-scheduling/routes.jsx:10](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/client/src/features/admin-scheduling/routes.jsx#L10-L43).

- G3 mở conversation với message.type text hoặc booking_request; request dùng
  shootTypeId/preferredDate/preferredTime/extraIds; packageId tùy chọn/null.
  Ngày YYYY-MM-DD, giờ HH:mm của studio, extras duy nhất và có trong catalogue.
  Gửi tiếp messages hiện chỉ có text; request tiếp trong hội thoại cũ chưa có contract.
- Handler đọc customer từ user, lưu vào state.conversations dùng chung, không
  tin customerId do client tự gửi. Proposal gắn bằng parent conversation + route
  conversationId/proposalId; proposal-01 chỉ duy nhất trong conversation, không
  ID toàn hệ thống. Không tự thêm customerId/conversationId vào object Nguyên.
- Role customer + getConversation ownership chặn người khác. Chỉ active proposal
  được accept/decline; replay cùng quyết định trả 200, đổi quyết định hoặc đề xuất
  đã bị thay trả 409. Hai phía đọc activeProposal từ API.
- Admin button dùng activeProposal.status/bookingId từ response. Biến dirty local
  chỉ khóa thêm khi form đã đổi, không tạo một local accepted để mở khóa. Backend
  createBooking lại kiểm proposal hiện hành accepted và chưa có booking.
- Đây là **đọc contract/code**, không chạy flow hai UI. Local chưa có Customer
  G3/G6 hay core/auth; chat hai phía, role switching/Back/F5: **NOT RUN**.

### 4. Booking/payment/jobs/gallery

**Đã đọc:** [mock/lib/booking-transitions.mjs:19](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L19-L62),
[mock/lib/booking-transitions.mjs:65](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L65-L125),
[mock/lib/booking-transitions.mjs:128](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L128-L155),
[mock/handlers/schedule.mjs:5](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/schedule.mjs#L5), [mock/handlers/schedule.mjs:93](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/schedule.mjs#L93-L106),
[mock/handlers/bookings.mjs:8](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/bookings.mjs#L8-L47).

- createBooking ghi pending_deposit, payment pending, không phân công. Busy lookup
  chỉ tính booked/completed; accept hoặc Chờ cọc không giữ slot.
- confirmDeposit recheck trước update; clash ném 409 trước ghi booking/jobs/reminders.
  Helper idempotent với booked/completed đã paid. Payment session chưa nằm trong
  helper: giữ pending khi recheck conflict là hướng comment, cần Tân thực hiện
  và chứng minh, không khẳng định code payment đã làm.
- updateBooking yêu cầu callback đồng bộ cho previous/next booked; clone state,
  previous/next trước gọi; kiểm đủ jobs/reminders arrays rồi mới ghi. Thiếu callback
  trả 503. Callback phải giữ record booking khác; clone chỉ bảo vệ state đầu vào,
  chưa chứng minh callback M03 đúng.
- reminderAtForBooking dùng makeup nếu có, không thì shoot, trừ settings hiện tại.
  Rebook/change đi cùng callback và hủy truyền next cancelled/reminderAt null;
  trạng thái job/reminder khi hủy, cách giữ tiến độ, job edit, channels/emailStatus
  chưa nằm ở production callback. Fixture planner chỉ dành kiểm thử, không thay M03.
- M02 package snapshot có id/name, giá lấy package.price; P02 API có priceVnd và
  nested packages. Vinh thêm mapping một catalogue chuẩn hóa, chỉ dùng giá chốt
  booking, không biến giá theo người/giá “Từ” thành tổng tiền.
- photoQuota là tên đề xuất trong comment; P02 là editedPhotoLimit. Draft Vinh đổi
  thành photoQuota 30 ở Premium, cùng graduation-premium để lookup booking.package.id.
  M02 chưa đọc quota. Nguyên/Tân phải xác nhận live lookup hay snapshot và điều kiện
  selection; không tự thêm field vào booking của Nguyên.
- readyForDelivery kiểm booked/photosReady/deposit paid/balance paid; saveFinalFile
  chỉ lưu link, receiveFinalFiles còn kiểm owner và chuyển completed (replay không
  đổi lần nữa). Helper chưa kiểm “đã chụp/selection/edit-complete” riêng; M03 phải
  bảo đảm khi cập nhật photosReady/balanceStatus và lập contract pay/receive phù hợp.
  Payment.status succeeded/failed trong đề xuất session không đồng nghĩa booking
  payment.depositStatus/balanceStatus đang dùng paid/pending.
- Bài Discussion đề xuất upload multipart field file, JPEG/PNG tối đa 5 MiB;
  chưa có contract/parser/handler M03 để xác nhận. Tân đặc tả limits/errors trước,
  Vinh xác nhận parser multipart của core; không coi đây là upload đã chạy.

### 5. Endpoints, examples và interfaces

18 endpoint M02 đã đối chiếu contract và registration, đủ method/path/role/file
ở [API index](../api/README.md). Các link source đều pin SHA đã đọc; file resource
M02 chưa có trong checkout, không tạo bản sao để giả merge. Tổng index draft
21 endpoint; local chỉ có 11 examples cho 3 endpoint M01. Source M02 có 30 cặp
cho 18 endpoint, một số ca error chỉ expected status nên không chứng minh shape lỗi.

| File theo A–Z | Điều kiện vào → state sau khi đọc chuỗi examples |
| --- | --- |
| README/01/02 | README không request; 01 login 5 account + auth errors, 02 catalogue đọc. IDs/credentials cần review. |
| 03-chat | conv-linh-01 seed → proposal-01 declined → proposal-02 accepted; ca accept proposal cũ expected 409. Hai hội thoại G3 tạo sau, không thay active proposal story. |
| 04-schedule | Check 09:00 có Mai bận; check khung 14:00. GS-1024 chưa được tạo. |
| 05-bookings | Chặn conv-check-pending; tạo GS-1024 từ proposal-02; reject create lặp; GS-1026 thử clash/đổi rồi hủy; GS-1027 lưu final link. |
| 06–09 | Chưa có docs/code Tân. Dự kiến dùng GS-1024 cho deposit/jobs/gallery; fixture riêng cho balance/receive phải chốt ID, owner và state đầu, không xung đột 1026/1027. |
| 10-admins | Email admin-g11@gradstudio.test chưa có → create → duplicate 409 → thử role Admin 403. |
| 11-settings | Đổi offset thành 48 sau 06–09; reminder đã lập không tự đổi, đổi booking sau đó dùng offset hiện tại. |

Đọc seed [mock/data/bookings.json:1](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/bookings.json#L1-L62): chỉ GS-1026 (25/10) và GS-1027
(23/10), không trùng GS-1024; nextBookingId bắt đầu 1024 và bỏ ID đã tồn tại.
GS-1026 hủy trước 06 nên không còn giữ slot 24/10 đã đổi trong 05; sequence M02
đọc tĩnh nhất quán trong giả định core/callback được nối, không là checker PASS.
Tân chưa giao fixture riêng; không dùng customer-check fixtures cho Linh nếu không
đổi ownership theo contract trước. Không restart giữa các resource examples.

**Interface thực tế đã đọc, chưa xác nhận chung:**

- [mock/lib/m02-routes.mjs:1](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/m02-routes.mjs#L1-L7) export m02Routes (18 route);
  route có method/path/roles/handle. Core gọi handle với state/user/params/
  query(URLSearchParams)/body/planBookingWork; trả status/body hoặc ném M02Error.
- state.settings/availability/conversations/bookings từ bốn seed; state.users là
  một mảng chung; state.catalogue.packages/shootTypes/extras. Chưa có server/core
  trong PR hoặc local để kiểm registration/parser/4 modes/token-restart.
- [client/src/features/m02/routes.jsx:1](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/client/src/features/m02/routes.jsx#L1-L15) export
  createM02Routes({ request, loadPackages }) → { admin, superadmin }. request
  nhận relative /api, method/body/signal, trả JSON trực tiếp, ném error đã unpack.
  loadPackages(_key, {signal}) → mảng id/name. API client/router/auth guard thật
  do Vinh viết sau contract; callback identity cần ổn định để không refetch lặp.
- confirmDeposit(state,id,planBookingWork), changeBookingSchedule(state,id,schedule,
  planBookingWork), cancelBooking(state,id,planBookingWork),
  receiveFinalFiles(state,id,customerId): đúng exports Nguyên; không tự đổi tên.
  Multipart upload/parser và schemas/jobs/reminders/selection M03 chưa có để chốt.

Checker trong PR và đề gốc giống byte, SHA-256
`d232d042c293bb1c006d005d2bdac6ff32d30c48895128c4ddf6b3e65bb37658`.
Các reports 6/6, 31/31 hoặc UI do Nguyên ghi là kết quả fixture của Nguyên; P03
Vinh **không chạy** test file đó, không chạy HTTP/checker/server/build/browser.

### 6. Findings theo mức ảnh hưởng và việc owner cần xác nhận

Mức P1 là chặn tích hợp/baseline; P2 là điểm cần quyết định/hoàn thiện trước
consumer/QA. Đây là findings của assistant cho Vinh, không phải review Nguyên/Tân.

| ID / mức | Giá trị khác nhau và tác động | Bằng chứng file/dòng | Owner / xử lý |
| --- | --- | --- | --- |
| P03-01 / P1 | u-linh/u-mai/u-tuan không khớp customer-linh/staff-mai/staff-tuan; Linh mất quyền trên story, lịch không nối đúng người. | Seed conversations:4, availability:4/16; fixture:9–12 theo links ở mục 1. | Vinh đã sửa draft IDs/examples; Nguyên/Tân review user seed/refs; credentials và auth thật chưa xác minh. |
| P03-02 / P1 | P02 nested packages/priceVnd/nhãn shootType/extra-makeup khác M02 flat packages.price/shootTypes.id/makeup. | [mock/handlers/chat.mjs:37](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L37-L55), [mock/lib/booking-transitions.mjs:29](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L29-L42). | Vinh đề xuất projection một nguồn catalogue; đã sửa IDs/shootTypes draft. Nguyên xác nhận price và ID các loại khác; không sửa mock owner. |
| P03-03 / P1 | fields (bài gốc), fieldErrors (M01/M02), conflicts chưa có trong M01; bọc dư hoặc bỏ field làm mất lỗi và lý do lịch. | [mock/lib/m02-request.mjs:1](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/m02-request.mjs#L1-L17), [client/src/features/m02/state.js:71](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/client/src/features/m02/state.js#L71-L80). | Vinh draft canonical fieldErrors + optional conflicts; Nguyên xác nhận serializer và code 409/503, không vá owner. |
| P03-04 / P1 | Fixture password/token khác proposal demo và chỉ parse token fixture; chưa có core/auth/users seed để chứng minh Bearer/restart. | [checks/pa3/nguyen/check-m02.mjs:15](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/check-m02.mjs#L15-L26), [checks/pa3/nguyen/check-m02.mjs:95](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/check-m02.mjs#L95-L113). | Vinh/Nguyên chốt users/auth contract, token; giữ credentials đề xuất, mọi runtime checks NOT RUN. |
| P03-05 / P1 | callback thiếu trả 503; chưa có callback M03 thật hoặc payment session contract để giữ pending khi clash/idempotence. | [mock/lib/booking-transitions.mjs:70](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L70-L107). | Tân giao callback/session logic; Nguyên xác nhận transition; Vinh truyền qua core. Chưa có link M03. |
| P03-06 / P1 | Catalogue photoQuota (draft mới) không có trên booking snapshot; selection/shoot/edit state không được readyForDelivery tự chứng minh. | [mock/lib/booking-transitions.mjs:128](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L128-L155), booking package:42. | Tân/Nguyên xác nhận quota lookup/snapshot, selection rỗng, đủ điều kiện 70%/photosReady/receive; không bịa M03 đã enforce. |
| P03-07 / P1 | Index có 21 endpoint nhưng local chỉ có 3 resource endpoints; chưa merge docs/code M02, thiếu 06–09. | PR file tree + bảng index pin SHA, handoff Nguyên:83–93. | Người dùng/nhóm review PR theo quy trình; Tân giao contracts. Không baseline chung, không checker tích hợp PASS. |
| P03-08 / P2 | Callback clone/đủ arrays là có; job edit, giữ tiến độ, cancel reminders/emailStatus chỉ có hướng discussion/fixture giản lược. | [mock/lib/booking-transitions.mjs:65](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L65-L125), [checks/pa3/nguyen/m02-test-fixture.mjs:47](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/checks/pa3/nguyen/m02-test-fixture.mjs#L47-L57). | Nguyên/Tân chốt callback schema và business rules rồi commit contract trước consumer. |
| P03-09 / P2 | M01 code points, M02 text/name/password dùng JS .length (UTF-16); giới hạn không đồng nhất với emoji. | [mock/handlers/chat.mjs:31](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L31-L34), [mock/handlers/admins.mjs:15](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/admins.mjs#L15-L19). | Vinh/Nguyên thống nhất đơn vị, owner sửa docs/code nếu cần; chưa tự đổi validation M02. |
| P03-10 / P2 | G3 mở form request được, gửi tiếp trong conversation cũ chỉ text; ID các shootType khác chưa có. | [docs/api/03-chat.md:24](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md#L24-L34), [mock/handlers/chat.mjs:101](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/handlers/chat.mjs#L101-L105). | Vinh/Nguyên chốt UX và payload; không mở rộng API messages ngầm. |
| P03-11 / P2 | Giá theo người/giá “Từ” không thể dùng thẳng package.price làm total booking; Premium hiện đủ 1.800.000đ. | [mock/lib/booking-transitions.mjs:29](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/lib/booking-transitions.mjs#L29-L50) và catalogue draft. | Vinh đề xuất price nội bộ null khi chưa quote; Nguyên xác nhận quy tắc chốt giá/extra, chặn double-count makeup. |
| P03-12 / P2 | 05 giữ GS-1024 cho 06–09; chưa có fixture balance/receive của Tân và payload các file sau để kiểm chuỗi đầy đủ. | [docs/api/05-bookings.md:46](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/05-bookings.md#L46-L85), [mock/data/bookings.json:1](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/mock/data/bookings.json#L1-L62). | Tân giao 06–09/fixtures không đụng 1026/1027; cả ba kiểm normal fresh mock sau review. |

### File P03 thực sự sửa và phạm vi giữ nguyên

| File | Thay đổi |
| --- | --- |
| docs/api/README.md | Nguồn snapshot/status, 18 endpoint M02 có link ngoài pin SHA, fieldErrors/conflicts/serializer, 503/machine-code blocker, example order và Changes. |
| docs/api/01-auth.md | ID/name/token examples draft đã đối chiếu, nguồn seed/fixture/credential limits, Changes. |
| docs/api/02-catalogue.md | IDs có nguồn, shootTypes/Service.shootTypeId, photoQuota, mapping normalized state/price, Changes; không sửa booking schema. |
| FRONTEND.md | Bảng credentials vẫn chưa nhóm chốt, nguồn ID; inventory 7 routes remote chưa tích hợp; Not done theo dữ liệu thật. |
| docs/handoffs/vinh.md | Nối report P03 này, nguồn/case/findings/interfaces/checks/blockers. |
| brief.md | Nối đúng một entry với nguyên văn toàn message P03, kể cả CR/escape/entity đã gửi. |
| AI-LOG.md | Nối một entry P03 dưới PA#3, Changed/Rejected/Checks thật. |

Không sửa contract/mock/source/seed Nguyên/Tân, AGENTS/DESIGN/README root,
không tạo app/mock hoặc cài package. Không commit/push/merge/đổi nhánh/sửa cấu hình
Git, không gửi GitHub comment/review. Không đồng bộ PR về checkout bằng thao tác Git.

### Checks và điểm dừng P03

- Đã đọc/đối chiếu các nguồn pin SHA, full Discussion gồm comment bổ sung;
  API metadata PR và checksum checker đã kiểm thật. 18 registrations khớp method/path
  trong 5 resource docs M02; xem bảng index để tái kiểm qua source links.
- Kiểm tĩnh Python đã chạy đạt: 37 file nguồn khớp Git blob SHA của snapshot;
  18 registrations M02 khớp contract/index; 11 cặp M01 và 30 cặp M02 có request
  JSON hợp lệ, đủ coverage 21 endpoint khi xét cả snapshot remote. Không có đủ
  examples local cho 18 M02, nên kết quả này không là checker HTTP PASS.
- Đã kiểm thứ tự decline/accept, nguồn tạo GS-1024 và fixtures 1026/1027 trên
  tài liệu; auth IDs/tokens, catalogue IDs/quota, links/line ranges pin SHA,
  Changes và đủ 7 mục FRONTEND nhất quán. HTTP/state thực vẫn NOT RUN.
- Prompt P03 nguyên văn 8231 ký tự, gồm 44 CR, khớp bản ghi và timestamp; mỗi
  root log đúng một entry P03, mọi entry cũ còn nguyên. Lượt diff check đầu báo
  whitespace do Git ngừng chuẩn hóa CRLF khi gặp CR gốc trong prompt mới; đã
  đưa phần bao quanh về LF như HEAD, giữ nguyên từng byte prompt. Diff check
  sau sửa exit 0, không thay cấu hình Git hoặc nội dung lịch sử.
- HEAD/nhánh/staging giữ nguyên; đúng 7 tài liệu thuộc phạm vi thay đổi, không
  sửa runtime/seed/source owner. Kiểm lại lúc 04:58:42 ngày 02/12/2026 (UTC+7):
  PR vẫn ở SHA ad1405a4a3bd8a994aa6198415a6468e9e88a2da, open/chưa merge;
  Discussion vẫn chỉ comment 20057601. Không có snapshot mới để nhận đã review.
- **NOT RUN:** HTTP/checker tích hợp/mock 4 modes/token-restart/Customer–Admin
  E2E/payment/jobs/gallery/build/browser/rendered HTML. Chưa có mock/app chung;
  không chạy fixture test của Nguyên để tránh nhận kết quả riêng thành nghiệm thu chung.
- **Chưa được nhóm chốt:** credentials/IDs chuẩn, code lỗi 409/503, mapping seed
  catalogue, upload multipart, branch tích hợp/Router/route registration, callbacks,
  quota snapshot/selection/payment conditions. Interface “đã đọc” khác “đã được duyệt”.
- Gửi Nguyên mục 1–3 và findings 01–04/09–11; gửi Tân/Nguyên mục 4–5 và
  findings 05–08/12, kèm PR/source SHA này. Yêu cầu owner cập nhật phần họ và commit
  contract trước mock/consumer nếu đổi. Người dùng tự gửi, assistant chưa gửi.
- PR #28/contract chung: chưa approved; baseline cả ba **CHƯA ĐỦ DỮ LIỆU**.
  Dừng P03, chưa sang mock/frontend. Commit đề nghị cho phần Vinh:
  `docs(api): review M02 contracts and align M01 integration draft`.

[Prompt P03](../../brief.md#pa3-m01-p03) · [AI-LOG P03](../../AI-LOG.md#pa3-m01-p03).


<a id="pa3-m01-p04"></a>

## P04 — mock core/auth/catalogue độc lập

- Vinh — 24120157 — M01/#25. Prompt gửi `2026-12-02T10:33:55.342+07:00` (UTC+7), từ bản ghi thật.
- Git trước sửa: Vinh_issue, HEAD `091f4a131e5c0ecb0a31db51659adb8c327fd0d6`, working tree/staging sạch.
- Nhóm cho Vinh tự quyết interface chung thuộc phạm vi mình và review sau; P04
  dùng contract đã commit làm mốc tạm. Không coi đó là Nguyên/Tân đã duyệt các
  giá trị cụ thể hoặc baseline ba gói đã hoàn tất.
- Checkout không có M02/M03 source/handler/seed. Không dùng cache PR ngoài repo,
  không tự viết thay; đã làm tiếp core/auth/catalogue và ghi phần thiếu NOT RUN.

### File mới thực sự có trong P04

| File | Trách nhiệm |
| --- | --- |
| `mock/server.mjs` | CLI/config/route registration có điều kiện, HTTP lifecycle/log |
| `mock/lib/http.mjs` | MockError/serializer/role guard/body/JSON |
| `mock/lib/auth.mjs` | Bearer/token/public user từ shared users |
| `mock/lib/modes.mjs` | Delay và response empty projection |
| `mock/lib/state.mjs` | Load seed JSON thành một state, normalized catalogue price |
| `mock/handlers/auth.mjs` | authRoutes cho login/me, validation theo contract |
| `mock/handlers/catalogue.mjs` | catalogueRoutes, project response không lộ internal price |
| `mock/data/users.json` | 5 accounts từ bảng auth đã commit |
| `mock/data/catalogue.json` | Một nguồn catalogue chuẩn hóa từ example đã commit |
| `mock/README.md` | Cách chạy/config/exports/state/integration/Changes |
| `tools/contract-check.mjs` | Bản gốc nguyên byte từ đề |
| `checks/pa3/vinh/p04-core.test.mjs` | Bộ kiểm 12 ca HTTP/core và evidence recorder |
| `checks/pa3/vinh/p04-contract-check.mjs` | Runner --only hai resource trên fresh mock |
| `checks/pa3/vinh/p04-report.md` | Kết quả thật, commands, scope và giới hạn |
| `checks/pa3/vinh/p04-review.md` | Review nội bộ, không phải review Nguyên/Tân |

Evidence do chương trình ghi thật gồm: `checks/pa3/vinh/contract-auth.json`, `checks/pa3/vinh/contract-auth.txt`, `checks/pa3/vinh/contract-catalogue-first-attempt.txt`, `checks/pa3/vinh/contract-catalogue.json`, `checks/pa3/vinh/contract-catalogue.txt`, `checks/pa3/vinh/p04-checker-file-stdio.txt`, `checks/pa3/vinh/p04-checker-first-attempt.json`, `checks/pa3/vinh/p04-checker-results.json`, `checks/pa3/vinh/p04-cli-requests.log`, `checks/pa3/vinh/p04-contract-requests.log`, `checks/pa3/vinh/p04-red.tap`, `checks/pa3/vinh/p04-requests.log`, `checks/pa3/vinh/p04-results.json`, `checks/pa3/vinh/p04-sandbox-denied.tap`, `checks/pa3/vinh/p04-sandbox-results.json`, `checks/pa3/vinh/p04-tests.tap`.
Các file này là output kiểm thử, không phải fixture ghi tay báo PASS.
`p04-manifest.json` ghi hash 12 file source/seed/tool/test để nhận diện code chưa commit.

File sẵn có cập nhật: README.md (cách chạy mock hiện tại), FRONTEND.md (trạng thái
mock/checks, vẫn đủ 7 mục), docs/api/README.md/01-auth.md/02-catalogue.md (**chỉ nối
Changes, không đổi nội dung endpoint/schema/examples**), handoff này, brief.md,
AI-LOG.md (nối entry thật). Không sửa AGENTS/DESIGN, source PA02 hoặc file owner.

### Exports/interfaces đang dùng

- createMockServer({state,mode,log,planBookingWork}) async → http.Server chưa listen;
  readConfig(env) → {port,mode}. Mỗi instance chỉ có một shared state.
- createState(dataDirectory?) đọc JSON thực có, tạo users/catalogue hiện tại;
  authRoutes/catalogueRoutes có method/path/roles/handle. Public dùng roles=null,
  protected dùng roles array; user lấy từ Bearer chứ không role trong body.
- Token token-<user.id>, lookup trong cùng state.users; không session map. Các
  seed IDs customer-linh/admin-thao/staff-mai/staff-tuan/user-superadmin đúng mốc
  tạm. G11 sẽ dùng cùng mảng khi handler thật được bàn giao, chưa kiểm G11 runtime.
- Canonical catalogue.packages/shootTypes/extras; API services[].packages chỉ
  project từ nguồn này. photoQuota Premium 30; internal price = 1800000 cho giá
  chốt theo booking, giá “Từ”/theo người là null. Không bịa quote/extra price.
- Chỉ import m02Routes nếu module thật có trong checkout và đủ seed M02; hiện
  chưa có. Không khai báo registration M03 tưởng tượng. Core có context hook
  planBookingWork nhưng chưa có callback/source M03 để gắn.
- API/roles: POST auth/login public, GET auth/me bốn roles, GET catalogue public.
  Browser routes: chưa có app. Handler thiếu trả 404 normal; error mode vẫn 500
  theo quy tắc mọi request trừ login. Chưa seed GS-1024 hay entities của owner.

### Quyết định tạm thời, lý do, tác động và việc review sau

| Quyết định P04 | Lý do / tác động | Cần Nguyên/Tân review |
| --- | --- | --- |
| Dùng contract commit 091f4a1, chỉ nối Changes | Contract trước mock, không ép spec khớp code. Các câu NOT RUN/P03 phản ánh thời điểm P03; P04 report ghi kiểm mới. | IDs/credentials và schema dùng khi tích hợp. |
| roles=null public; metadata method/path/roles/handle | M01 chạy độc lập, tương thích cách bàn giao m02Routes đã đọc; không tự import source ngoài checkout. | Registration/export đúng source local sau merge. |
| users array chung; token tính ổn định từ ID | New RAM user có thể login ngay, restart reset seed nhưng token 5 seed accounts còn hợp lệ. | G11 create/login cùng store và mọi role/ownership handlers khi có. |
| Catalogue canonical flat, response nested; price nội bộ suy từ dữ liệu | Không hai store; không lấy giá theo người làm tổng quote. Không thay shape public. | Quote/snapshot/extra và loadPackages adapter khi M02 sẵn sàng. |
| Empty là projection response, không reset RAM | Nested arrays về [] nhưng state và auth object còn nguyên; đổi mode cần restart theo rubric. | M02 conflicts/available và M03 nested lists sau tích hợp. |
| Không tự chốt mã 503/resource conflict ngoài M01 | Hiện không route đó; giữ blocker contract P03, chỉ serializer hỗ trợ status/fieldErrors/conflicts. | Owner chốt code rồi người dùng commit contract trước thay handler/consumer. |
| Checker --only M01, strict values, fresh process mỗi file | Index có 21 endpoint nhưng chỉ 3 local. Không sửa index để làm đẹp coverage. | Chạy full checker khi đủ docs/handlers cả ba. |

### Checks đã chạy và bằng chứng

- RED trước code: entry mock/server.mjs chưa có, Node exit 1, p04-red.tap.
- Lượt sandbox bị EACCES loopback được giữ riêng, không nhận PASS. Rerun cùng
  code với quyền mạng local cho 12 ca đạt (TAP 13 gồm parent), p04-tests.tap.
- Normal 154 ms, slow 2017 ms; error/login exception, empty nested không mutate,
  auth 5 accounts, input errors, shared RAM/reset và token qua process restart
  đã kiểm. 39 HTTP core + 2 CLI restart requests có log thật.
- Checker gốc copy nguyên byte, SHA-256
  d232d042c293bb1c006d005d2bdac6ff32d30c48895128c4ddf6b3e65bb37658.
  Auth 9/9, catalogue 2/2 strict values, 0 FAIL và exit 0 trên Node v24.22.1
  có sẵn; process server auth chạy default 3001. 12 checker requests log thật.
- Node hệ thống v24.14.1 chạy core được nhưng checker catalogue có assertion
  libuv lúc thoát, exit 3221226505 dù 2/2 response đúng. Lượt đầu và thử stdio-file
  giữ trong evidence; stdio-file cũng tái hiện. Không sửa tool hay cài runtime;
  chạy lại tool gốc bằng Node v24.22.1 thành công, command có trong JSON report.
- Agent review read-only không có Critical/Important trong M01; biến thừa được
  phát hiện, xác minh, xóa và retest. Đây là review nội bộ, không approval nhóm.
- Kiểm tĩnh cuối đã chạy đạt 11 nhóm: Git/scope, contract chỉ nối Changes,
  lịch sử giữ nguyên, prompt đúng nguyên văn/timestamp, checker nguyên byte,
  seed khớp contract, 3 ảnh đúng kích thước, node --check/imports,
  kết quả/logs đã ghi, local links/7 mục FRONTEND, git diff --check exit 0.
  Hash 12 file và chi tiết trong [manifest](../../checks/pa3/vinh/p04-manifest.json).

### Chưa làm và bàn giao sau P04

**NOT RUN:** full API/checker coverage, HTTP chat/proposals/bookings/G11,
payment/jobs/gallery/work-planner integration, React/router/auth UI/dev/preview/
proxy/widths/keyboard/rendered HTML. M02/M03 chưa checkout, không giả có.

Không cài dependency hoặc tạo client; target assets /shared chưa bundle, nguồn
ảnh trong repo giữ nguyên. Không sửa contract/schema để chạy mock; không viết
backend giả thay Nguyên/Tân. FRONTEND đóng góp kết quả M01, chưa có điểm self-score.

Người dùng tự đọc diff và commit bằng GitHub Desktop, đề nghị:
`feat(mock): add shared core auth and catalogue handlers`.
Sau đó có thể tiếp tục bước độc lập theo ủy quyền; gửi interface/state/token/error
cho Nguyên/Tân review sau. Review/sửa/retest trước nghiệm thu/merge/Done vẫn cần.
Chưa commit/push/merge/đổi nhánh hoặc gửi comment; dừng ở P04.

[Prompt P04](../../brief.md#pa3-m01-p04) · [AI-LOG](../../AI-LOG.md#pa3-m01-p04) ·
[Báo cáo kiểm](../../checks/pa3/vinh/p04-report.md) · [Hướng dẫn mock](../../mock/README.md).


<a id="pa3-m01-p05"></a>

## P05 — React scaffold và G2

- Vinh /24120157/M01, prompt 2026-12-02T11:30:47.243+07:00. Trước sửa: nhánh Vinh_issue,
  HEAD `4f35d1eea1c21f5c4f076b72c895dca4e4175df7`, status/diff/index sạch. Không commit/push/merge/đổi nhánh/config Git.
- Vinh đồng ý CSS thuần + BrowserRouter và 5 direct dependencies lúc 2026-12-02T11:33:00.495+07:00;
  [bản ghi thật](../../brief.md#pa3-m01-p05). Tạm chốt route/storage/interfaces trong
  phạm vi nền chung, Nguyên/Tân review sau; không nhận đồng đội đã duyệt.
- Không sửa docs/api/ hoặc mock/, không lấy source PR ngoài checkout, không tự
  làm feature của peer. Chỉ catalogueRoutes có export frontend thực để tích hợp.

### Files thêm/sửa và trách nhiệm

Files source/config/assets thực sự tạo:

- `client/index.html`
- `client/package-lock.json`
- `client/package.json`
- `client/public/shared/ASSET-SOURCES.md`
- `client/public/shared/catalogue/pexels-12794087.webp`
- `client/public/shared/fonts/BeVietnamPro-OFL.txt`
- `client/public/shared/fonts/Merriweather-OFL.txt`
- `client/src/api/client.js`
- `client/src/app/App.jsx`
- `client/src/app/layouts/AppLayout.jsx`
- `client/src/app/navigation.js`
- `client/src/app/pages/RoleHome.jsx`
- `client/src/app/pages/StatusPages.jsx`
- `client/src/app/router.jsx`
- `client/src/assets/fonts/shared/BeVietnamPro-OFL.txt`
- `client/src/assets/fonts/shared/BeVietnamPro-Regular.ttf`
- `client/src/assets/fonts/shared/BeVietnamPro-SemiBold.ttf`
- `client/src/assets/fonts/shared/Merriweather-OFL.txt`
- `client/src/assets/fonts/shared/Merriweather-Variable.ttf`
- `client/src/auth/AuthContext.jsx`
- `client/src/auth/LoginPage.jsx`
- `client/src/auth/RequireAuth.jsx`
- `client/src/auth/session.js`
- `client/src/auth/validation.js`
- `client/src/components/DataState.jsx`
- `client/src/features/catalogue/CataloguePage.jsx`
- `client/src/features/catalogue/api.js`
- `client/src/features/catalogue/routes.jsx`
- `client/src/main.jsx`
- `client/src/styles/app.css`
- `client/src/styles/foundation.css`
- `client/vite.config.js`

- package/lock/Vite/index/main: duy nhất một client chung; không bootstrap dự án khác.
- api/client.js: singleton api, createApiClient, ApiError; relative /api, Bearer,
  AbortSignal, unwrap error.fieldErrors/conflicts và .body tương thích feature.
- auth/session.js: createSession(api,storage), tokenKey; AuthContext.jsx export
  AuthProvider/useAuth, snapshot status/token/user/error/notice + login/logout/retry.
- RequireAuth.jsx: roles prop, Outlet cho route hợp lệ, /sign-in returnTo,
  Forbidden sai role; 500/network Retry không xóa token.
- LoginPage/validation: validateLogin, giữ draft, field errors400, in-flight lock.
- navigation/router/App/layout/pages: roleHomes/roleHome/safeReturnTo, registration,
  header/footer/focus, bốn home G2 và status pages; chưa links feature không tồn tại.
- components/DataState.jsx: LoadingState(children), ErrorState(error,onRetry),
  EmptyState(children), FieldError(id,children); JSX props bình thường, không peer API.
- catalogue api/getCatalogue(signal), routes/catalogueRoutes và page nền services/
  packages lấy dữ liệu API, không claim hoàn tất G1; shared CSS/fonts/hero local.
- dist/ là output build cuối từ chính source này, không ghép từ nhánh peer.

Sửa root README.md (run app), FRONTEND.md (7mục/routes/libs/checks/Notdone),
DESIGN.md (lựa chọn P05 của Vinh, PA02 giữ nguyên), handoff này, root brief và AI-LOG
(append entries). Checks mới: p05-plan.md, p05-core.test.mjs, p05-browser.mjs,
p05-validate.py, p05-verify.mjs, p05-report.md, p05-review.md; TAP/build/dependency/browser/HTTP/
validator/HTML/screenshots/manifest cùng thư mục checks/pa3/vinh.

### Quyết định tạm và tác động / review sau

| Quyết định | Lý do và tác động | Cần review |
| --- | --- | --- |
| CSS thuần, BrowserRouter và 5 deps đã chọn | Vinh phê duyệt thật; giữ tokens/font PA02, URL trực tiếp và Vite fallback. Không thêm form/icon/CSS libs. | Peer gói styles/route export/dependency nhu cầu thực. |
| localStorage chỉ token; restore /me | Không tin role cache/URL; F5 từ API, 500/network giữ token. Token là opaque. | Peers dùng useAuth/api chung, logout xóa state feature trước khi giao. |
| Generation + token chống late401 | Token mock ổn định; chỉ so chuỗi không đủ phân biệt phiên cũ/mới. | Request feature dùng singleton/AbortSignal, không tạo client khác. |
| Route home /customer,/admin,/staff,/superadmin | G2 hoạt động độc lập, chưa feature thì chỉ thông tin account và link thật. | Owner giao source routes.jsx thực; Vinh nhập guard/router và returnTo registry. |
| safeReturnTo allowlist route thực | Chặn external/scheme/\/encoded slash/login/unknown, tránh redirect/loop. | Cập nhật allowlist khi tích hợp route thật; không đoán route từ PR cũ. |
| Không StrictMode replay mount | Một initial request/resource ở dev như preview; không auto retry POST. | Peer effect cleanup/abort và log spam sau tích hợp. |

Route→role→G→endpoints/seed: xem bảng thực trong [FRONTEND](../../FRONTEND.md#4-routes).
POST /api/auth/login public; GET /api/auth/me bốn roles; GET /api/catalogue public.
Không endpoint/schema/seed mới, không đụng resource Nguyên/Tân. Dependencies đã cài
theo phản hồi thật; [package](../../client/package.json)/lock giữ versions.

### Checks, evidence và Not done

- Unit10/10, build exit0, browser10/10, 27 phép đo widths/routes/accounts,
  39 HTTP mock thật. 400 mapping dùng fixture browser, network dùng abort,
  được phân biệt rõ trong [report](../../checks/pa3/vinh/p05-report.md).
- 8 rendered DOM W3C0errors/0warnings, SHA từng HTML ở validator JSON; không dùng
  evidence PA02/dist shell để thay. Screenshot24 ảnh, xem report/JSON actual paths.
- Kiểm tĩnh cuối 9 nhóm đạt; hash46 file trong p05-manifest.json; contract/mock,
  lịch sử và Git HEAD/index không đổi, prompt4991ký tự khớp nguyên văn. Diff check exit0.
- Reviewer agent nội bộ tìm P2 stable-token401; RED rồi fix/retest và xác nhận.
  Đây không là review Nguyên/Tân, chưa điểm hoặc PR/baseline approval.
- NOT RUN: fullG1/G3–G11/ba gói/full checker/nativezoom200/screenreader/otherbrowsers.
  Source peer chưa checkout. FRONTEND đã đóng góp trạng thái thật; không tự chấm.
- Người dùng đọc diff, thử UI bằng tài khoản, tự commit GitHub Desktop. Đề nghị
  `feat(client): scaffold React app and role-based sign-in`.
  Gửi Nguyên/Tân exports/auth/API/route registry/styles để review sau; không cần
  chờ review từng bước độc lập nhưng review/sửa/retest trước merge/Done vẫn cần.

[Prompt](../../brief.md#pa3-m01-p05) · [AI-LOG](../../AI-LOG.md#pa3-m01-p05) ·
[Report](../../checks/pa3/vinh/p05-report.md). Dừng P05.


<a id="pa3-m01-p06"></a>

## P06 — G1 catalogue công khai

Vinh/24120157/M01, prompt 2026-12-02T12:00:36.019+07:00. Trước sửa HEAD `590a36dda159b1d044461b479c3dafdae84c6f8e`, Vinh_issue,
status/diff/index sạch. Không thao tác Git, contract/mock/deps/shared code không sửa.

### File và interface thực tế

- `client/src/features/catalogue/CatalogueDetails.jsx`
- `client/src/features/catalogue/CataloguePage.jsx`
- `client/src/features/catalogue/CatalogueSection.jsx`
- `client/src/features/catalogue/ReferencePhoto.jsx`
- `client/src/features/catalogue/ServiceCards.jsx`
- `client/src/features/catalogue/api.js`
- `client/src/features/catalogue/catalogue.css`
- `client/src/features/catalogue/model.js`
- `client/src/features/catalogue/routes.jsx`

- CataloguePage/api.js sửa để đọc aggregate một lần, abort khi unmount, Retry
  coalesce; getCatalogue(signal) → validateCatalogue từ model.js. Export routes.jsx
  catalogueRoutes root / giữ nguyên, không đăng ký trang giả.
- model.js mới: validateCatalogue(data), localPhotoPath, formatPrice,
  photosForService(photos,serviceId), includedExtras(package,extras). Không dữ liệu seed.
- CatalogueSection(id,title,result,onRetry,children) dùng states chung P05;
  ServiceCards(data), CatalogueDetails exports ProcessSteps/Extras/PhotoGallery/Reviews;
  ReferencePhoto(photo,credits,eager) có loading/error/image Retry. CSS scope catalogue-g1.
- Copy nguyên byte assets/images/pexels-5905436.webp và pexels-16495457.webp tới
  client/public/shared/catalogue/, cập nhật shared/ASSET-SOURCES.md, build dist mới.
- README/FRONTEND hiện hành, handoff này và brief/AI-LOG append entry. Không sửa
  AGENTS/DESIGN/PA02, package/lock, shared auth/router/API client/CSS hoặc resource peer.
- Checks mới p06-plan/core.test/browser/validate/report/review và outputs thật
  (TAP, stdout, JSON, log, HTML, PNG, manifest/verify). Xem report để tái hiện.

### Route / role / G / endpoint / seed

| Route | Role/G | API | Data / after-step |
| --- | --- | --- | --- |
| / | Public/mọi role, G1 | GET /api/catalogue | studio/services/packages/extras/photos/reviews/process từ response; không cần login |
| /customer (CTA) | customer, G2 bridge trước G3 | Login /auth/login, restore /auth/me ở guard P05 | customer-linh qua API; chưa chat/request source |

Không payload/body/query API mới. Giá/IDs/photoQuota/null và fieldErrors theo
contract commit trước consumer. API helper chỉ relative /api, không sửa contract/mock.
Shared request state nuôi từng section, không mỗi section thêm một fetch/poll.

### Quyết định tạm / tác động / cần review sau

- Một aggregate request và Retry chung: mọi section dùng loading/error/empty
  riêng, không spam; peer UI không tạo API client thứ hai.
- Ảnh package dùng relation photos.serviceId với nhãn đúng dịch vụ; contract
  không có package.photos. Muốn bộ ảnh riêng gói/video/album nhiều trang thì owner
  cần đặc tả/commit API trong lượt riêng trước consumer; không nhập data PA02 vào JSX.
- CTA /customer là route thật, guard hiện có bảo vệ/returnTo/Forbidden; chat chưa
  sẵn sàng được ghi rõ trên màn. P07 mới nối G3 khi có source/contract owner thật.
- Extra đã gồm resolve IDs từ API, không tính lại tiền; price/duration/quota null
  ghi chưa có, không hiểu0/vô hạn. Reviews isDemo được ghi minh họa.
- Hai ảnh thêm là bản local PA02 cùng credit/API, ba trang nguồn/Pexels License
  đã đọc; không ảnh người. Vinh quyết trước theo ủy quyền, Nguyên/Tân review mapping/
  metadata/CTA sau; không ghi đã đồng ý hoặc baseline ba gói.

### Checks và bàn giao

Unit5/5, G2 regression10/10, build exit0, browser8nhóm/12 phép đo modes/widths,
27 mockrequests; 4rendered states W3C0errors/0warnings. Nested-empty/imageerror/
malformed fixture tách rõ; xem [report](../../checks/pa3/vinh/p06-report.md) và hashes.
Static8nhóm đạt; p06-manifest.json hash56file source/build/tool. Prompt4399ký tự
nguyên văn, lịch sử/HEAD/index/contract/mock/deps/shared source giữ nguyên; diff check exit0.
Reviewer nội bộ không finding actionable; Nu có1error ARIA đã sửa/retest; giữ cả
evidence lỗi thật. Không tự chấm hoặc lấy review agent làm review Nguyên/Tân.

NOT RUN: G3/CustomerG6/M02/M03/fullchecker/nativezoom200/AT/otherbrowsers. Giữ
scope thiếu source; không nhận task #25 Done hoặc ba gói tích hợp. Người dùng tự
đọc diff/thử UI và gửi Nguyên/Tân review các điểm trên; không phải chờ từng bước độc lập.
Commit đề nghị `feat(catalogue): implement public studio and service catalogue`.
Dừng P06, không commit/push/merge/đổi nhánh/config Git.

[Prompt](../../brief.md#pa3-m01-p06) · [AI-LOG](../../AI-LOG.md#pa3-m01-p06).


<a id="pa3-m01-p07"></a>

## P07 — frontend Customer chat/request, API integration blocked

Vinh/24120157/M01; prompt 2026-12-02T12:25:09.193+07:00. Git trước sửa: `f884221677093c8ac28cdb1e60185ef680956a91`, Vinh_issue sạch.
Không commit/push/merge/đổi nhánh/config; không sửa contract/mock/dependency/peer source.
Contract thật: [docs/api/03-chat.md tại ad1405a4](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md),
HTTP đọc/cùng PRhead trong p07-contract-source.json; PR28 open/unmerged, mốc tạm
chưa review nhóm. Chưa có contract03/handler/seed M02 trong checkout.

### Files và exports thực tế

- `client/src/features/customer-chat/ChatPage.jsx`
- `client/src/features/customer-chat/MessageComposer.jsx`
- `client/src/features/customer-chat/OpeningForms.jsx`
- `client/src/features/customer-chat/ResourceState.jsx`
- `client/src/features/customer-chat/Transcript.jsx`
- `client/src/features/customer-chat/api.js`
- `client/src/features/customer-chat/customer-chat.css`
- `client/src/features/customer-chat/paths.js`
- `client/src/features/customer-chat/routes.jsx`
- `client/src/features/customer-chat/useResource.js`
- `client/src/features/customer-chat/validation.js`

- api.js createChatApi(client)/chatApi singleton wrapper/list/create/detail/send,
  statusLabels; validation.js validDate/validateText/validateOpening/openingBody/
  preselectedPackage; paths.js chatPath/conversationPath. Không hardcode accounts/chat.
- useResource(loader): snapshotstatus/data/error/reload, abort/epoch/no polling;
  forced refresh sau POST bỏ GET cũ. ResourceState dùng loading/errorRetry/empty caller.
- OpeningForms(catalogue): hai form dùng một mutationlock; packagequeryprefill
  sau API resolve, giữ user edit; MessageComposer(id,disabled,onPosted) text-only,
  clear201/refetch, draft400/500 giữ; Transcript(messages,catalogue) đọc text/request/
  proposal lịch sử, không decisionG6/localflag/Admin unlock.
- ChatPage exports ChatHomePage/ConversationPage; routes.jsx customerChatRoutes;
  CSS customer-chat scoped, không font/asset/dependency mới.
- Shared edit tối thiểu theo Vinh ownership: app/router.jsx register customer
  routes dưới RequireAuth; app/navigation.js returnTo whitelist chat paths;
  app/pages/RoleHome.jsx thêm link khách; catalogue/ServiceCards.jsx và CataloguePage.jsx
  nối CTA tới chat, packageId query từ API. Không đổi AuthContext/API client/shared CSS.
- dist build lại; FRONTEND/README cập nhật trạng thái thật; handoff/log append.
  Checks mới p07-plan/core.test/ui-fixtures/browser/preview/validate/review/report/
  contract-source/verify/manifest và outputs TAP/JSON/live log/HTML/PNG.

### Route → role → G → API → seed/after-step

| Route | Role/G | Methods/endpoints thật trong contract | Seed/điều kiện |
| --- | --- | --- | --- |
| /customer/chat | customer/G3 frontend | GET+POST /api/conversations; GET /api/catalogue | List chỉ own; create text/request lấy user từ Bearer, không customerId tự khai |
| /customer/chat/conv-linh-01 | customer sở hữu/G3 | GET /api/conversations/conv-linh-01; POST .../messages; catalogue | Seed PR28 có conv-linh-01/msg-linh-01; chưa local, live404 |
| /customer/chat/{conversationId} | customer sở hữu/G3 | GET detail, POST messages | Sau POSTconversations201, dùng ID response. Mở sớm404+Retry, không blank |

Body create {packageId:null|API-ID,message:{type:text,text}} hoặc
message.type booking_request + request{shootTypeId,preferredDate,preferredTime,extraIds}.
Follow-up messages chỉ{text}. Danh mục từ API; dateYYYY-MM-DD hợp lệ/HH:mm;
text3000 UTF16 theo handler đã đọc; fieldErrors map key dot đúng contract.
Mọi request relative/api, Bearer/AuthContext chung, AbortSignal, không retryPOST.

### Quyết định tạm và giới hạn

- UI độc lập theo commitremote đã đọc; thiếu handler không dừng phần form/router
  nhưng không giả backend: liveAPIchat404, HTTP/ownership/sharedAdmin NOT RUN.
- Booking request luôn tạo conversation mới, không gửi payload vào messages
  chưa hỗ trợ. Packagequery là convention UI Vinh, resolve API ID trước gửi;
  giữ query qua sign-in, unknown không gửi raw và không fallback gói khác.
- Không polling; Làm mới thủ công, POST201 mới clear, server response/refetch mới
  hiển thị. Không flaglocal nhận proposal/G6 hoặc mở khóa Admin; G6 chờ bước sau.
- UI fixture checks không phải mock Nguyên hoặc proof hai phía. Không lấy fixture
  IDs làm seed production hoặc đánh dấu G3 Done/nhóm đã duyệt.

### Gửi Nguyên — dependency cần bàn giao

Cần đưa contract03/handler chat/dependencies/seed conversations và registration
m02Routes/state thực tế của commit đã chốt vào checkout, dùng shared users/auth/
catalogue. Xác nhận fieldErrors/error mappings, UTF16 text3000, create/request mới
vs message text-only và seedIDs. Vinh không copy/merge/patch thay owner. Sau khi
người dùng tích hợp bằng Desktop mới kiểm HTTP thật + Admin cùng hội thoại.
Thông điệp này được chuẩn bị trong handoff, chưa gửi bình luận/message GitHub.

### Checks / kết quả / phần chưa chạy

Unit7/7, regression chung22/22, buildexit0; browser9nhóm/24UIfixture widths checks;
54 live M01/404 requests và33 fixture requests được tách. Nu10DOM0errors/
0warnings; reviewer xác nhận fixP2/P3/slow package. [Report](../../checks/pa3/vinh/p07-report.md).
Back/F5 cả hai route mới đã kiểm bằng M01 thật dù chat404. Static8nhóm đạt,
hash70file source/build/tool; prompt4720ký tự nguyên văn, history/HEAD/index/
contract/mock/deps giữ nguyên và diff check exit0. p07-manifest.json ghi scope rõ.
**NOT RUN:** HTTP chat thành công, Admin sharedconversation/ownership, fullG3/ba
gói/CustomerG6/nativezoom200/AT/otherbrowsers. Không tự chấm hoặc nhận peerapproval.
Người dùng đọc diff, gửi dependency request trên, tự Git. Commit đề nghị
`feat(customer-chat): add customer chat and booking request frontend`.
Dừng P07; chưa nhận phần tích hợp đã hoàn tất.

[Prompt](../../brief.md#pa3-m01-p07) · [AI-LOG](../../AI-LOG.md#pa3-m01-p07).


<a id="pa3-m01-p08"></a>

## P08 — Customer phản hồi proposal; chờ handler M02 và metadata

Lê Thái Vinh — 24120157 — M01/#25, ngày02/12/2026. HEAD trước/sau vẫn
`f884221677093c8ac28cdb1e60185ef680956a91`, Vinh_issue, staging sạch. P07 còn88
paths chưa commit; snapshot p08-initial-state.json/hash và bản sao ngoài repo phân
biệt thay đổi mới P08. Không dựng lại thứ tự commit hoặc nhận P07 đã commit.

### Nguồn và findings cần owner xử lý

PR28 thực sự đọc ở `ad1405a4a3bd8a994aa6198415a6468e9e88a2da`, open/unmerged khi
kiểm2026-12-02T05:59:28Z. Mốc tạm theo quyền Vinh cho phép tiến hành, không ghi
Nguyên/Tân đã review. [Source hashes](../../checks/pa3/vinh/p08-contract-source.json).

| Ảnh hưởng | Nguồn đã đọc / khác biệt | Người xử lý / đề nghị |
| --- | --- | --- |
| Blocker HTTP G6 hai phía | Checkout chỉ M01, mock/server.mjs:5–7,28,43; thiếu docs03/handlers/seed M02. Live GET detail và POST decision404. | Nguyên bàn giao source/interface/state/registration thật, Vinh/người dùng tích hợp qua GitHub Desktop rồi kiểm lại. Không viết/copy handler thay. |
| Blocker tên Mai/Tuấn/Phòng B cho Customer | [03-chat:45–50](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/03-chat.md#L45) chỉ schedule.staffId/roomId. [04-schedule:7–21](https://github.com/TLXT/gradstudio/blob/ad1405a4a3bd8a994aa6198415a6468e9e88a2da/docs/api/04-schedule.md#L7) có name nhưng Admin-only. | Nguyên chốt response/endpoint metadata mà Customer được đọc, ghi Changes và commit contract trước consumer. UI hiện ID thật + thông báo thiếu tên, không hardcode hoặc lấy quyền Admin. |
| Giá proposal chưa có quote | 03:packageId; 02-catalogue:packages.priceVnd. | Vinh tạm resolve packageId từ catalogue, ghi rõ Giá danh mục; không nhận đây là tổng booking. Nếu cần quote/extras snapshot, Nguyên chốt contract trước. |
| Kiểm HTML chưa có kết quả | W3C Nu trả429 cho10DOM đã render, p08-validator.json. | Vinh gửi lại HTML khi dịch vụ cho phép; không nhận0errors hoặc mượn kết quả P07. |
| Review/tích hợp chưa đủ | Tân chưa có source/contract trong checkout; PR28 chưa merge. | Nguyên/Tân review quyết định tạm và retest trước merge/Done; không nhận baseline ba gói. |

### Files / exports / trách nhiệm

- Thêm `client/src/features/customer-chat/proposals.js`: validateProposal,
  canRespond, proposalLabels, historyProposalLabel, scheduleParts, proposalPackage;
  chỉ đọc trạng thái API, không store nghiệp vụ thứ hai.
- Thêm `ProposalDecision.jsx` default({conversationId,resource,catalogue}): active
  proposal panel, sync lock/abort/focus, POST và refetch; `ProposalSummary.jsx`
  default({conversation,catalogue}) và ScheduleSummary({schedule}): ngày/giờ/ID/gói/giá.
- Sửa `api.js` thêm chatApi.decide(id,proposalId,decision,signal), validate active
  proposal; `ChatPage.jsx` gắn panel; `Transcript.jsx` history read-only; CSS feature
  thêm proposal layout. Giữ code P07 khác, không sửa shared API/auth/router/config.
- Cập nhật README/FRONTEND/trang handoff này, append brief/AI-LOG; thêm evidence
  `checks/pa3/vinh/p08-*`. Rebuild dist từ source P07+P08 chưa commit, không ghép dist.
  Không sửa docs/api/mock/dependency/asset; source names thiếu vẫn là blocker.

### Route / API / quyết định tạm

Không thêm browser route: `/customer/chat/{conversationId}` → customer sở hữu
→ G3 + CustomerG6 → GET conversation/detail, GET catalogue, POST messages và
POST `/api/conversations/{conversationId}/proposals/{proposalId}/decision`.
Body chỉ `{decision:"accept"}` hoặc `{decision:"decline"}`, Bearer client chung.
200 trả proposal; UI refetch GET để lấy cả trạng thái hội thoại. Contract03:16,
50,63–66,539–543 là nguồn xử lý400/401/403/404/409 và status.

Seed remote `conv-linh-01`, customer-linh, graduation-premium, staff-mai,
staff-tuan, room-b. Chưa có seed đó local. Sau Nguyên tích hợp: Admin đăng nhập
Thảo, mở hội thoại Linh và gửi proposal hợp lệ ngày24/10/2026/makeup13–14/chụp14–16;
Customer mở route trực tiếp, đọc activeProposal.id do API trả. Tách lượt decline
và accept: đề xuất đầu từ chối, Admin tạo đề xuất mới rồi mới đồng ý; hoặc reset
mock rồi chạy đúng lại các bước tạo đề xuất. Không tái dùng proposal đã kết thúc.
Không dùng IDs fixture-proposal-* trong demo/contract/checker thật.

Vinh tạm hiển thị activeProposal riêng khỏi messages để empty mode vẫn giữ object;
history chỉ đọc và ghi Đề xuất cũ nếu ID khác. Chỉ current pending chưa có booking
có nút; lỗi không ghi nhận giả,409/404 tải lại,500/network không autoPOST. Lock qua
cả POST+GET chỉ là trạng thái chờ UI, không flag nhận lời/mở khóa Admin. Chỉ API
accepted/declined quyết định trạng thái; accept không tạo booking hay giữ slot.
Giữ style PA02/CSS thuần đã chọn P05, không thêm thư viện/tài nguyên.

### Checks thật và giới hạn

RED missing module trước source, unit P08 6/6; regression28/28, buildexit0.
Browser9nhóm,12measurements360/768/1280;68 live M01/missing-handler calls và45
UI fixture calls, tách rõ trong p08-browser-results.json. Hai nhánh dùng pending
fixture mới riêng, exactPOST/body, doubleclick, statuses refetch,400/401/403/404/
409/500/network/malformed, no optimistic/autoPOST/poll, oldproposal/messages[],
Retry, keyboard focus/direct/F5/Back/route logout pending và4mode UI. Chưa kiểm
refresh đồng thời với POST. Agent review source/unit6/6 không finding cần sửa,
không thay review Nguyên. Harness sửa selector không tồn tại và chờ React mount;
giữ hai lượt lỗi, không đổi sản phẩm để ép test. Không external/pageerrors.
Nu10renderedDOM NOT RUN do429; không có kết quả0errors được xác nhận.
Static6nhóm đạt,82file hash trong p08-manifest.json; prompt4282ký tự giữ nguyên,
logs/handoff prefix PA02–P07/HEAD/index/P07 ngoài scope giữ nguyên, diffcheck exit0.

**NOT RUN:** HTTP accept/decline/ownership thật, Admin nhận cùng phản hồi, shared
booking/payment/deposit/resource transitions, tên tài nguyên Customer, checker
toàn ba gói; nativezoom200/AT/browser khác. [Report](../../checks/pa3/vinh/p08-report.md).
Các yêu cầu gửi owner ở đây chỉ là bàn giao, chưa gửi message/bình luận GitHub.
Người dùng tự xem diff P07+P08, kiểm riêng request Nguyên/metadata và GitDesktop.
Commit đề nghị `feat(customer-chat): add customer proposal decisions`.
Dừng P08, chưa nhận fullG6/issueDone/peer approval.

[Prompt](../../brief.md#pa3-m01-p08) · [AI-LOG](../../AI-LOG.md#pa3-m01-p08).


<a id="pa3-m01-index-pa02-c1"></a>

## INDEX-PA02-C1 — giữ toàn bộ thiết kế index PA02, checkpoint contract

Lê Thái Vinh —24120157—M01/#25,02/12/2026. HEAD
`2fdd9f63d97dffef3c7d9d1b58b08afbc2d1a993`, Vinh_issue, working tree/staging
sạch trước lượt này. Không Git mutation hoặc dựng lại lịch sử. Đây là yêu cầu
trực tiếp của Vinh; không ghi Nguyên/Tân/PO đã duyệt. Message “Tiếp tục công việc”
tiếp tục checkpoint hiện tại, không coi là đã commit hoặc cho phép bỏ checkpoint.

### File thực sự sửa/thêm và phạm vi

- `docs/api/02-catalogue.md`: mở rộng GET catalogue bằng presentation.heroVideo,
  slides/albums/spreads/pages, metadata27ảnh và Package.coverPhotoId/eyebrow/
  description; schema đầy đủ, full HTTP normal200/query400, Changes. Không thêm
  endpoint/role/error hay đổi IDs/gía/quota; các field mới chưa có trong mock.
- `docs/api/README.md`: trạng thái/schema checkpoint và Changes, giữ endpoint
  index và resource peer. `DESIGN.md`: thêm phần PA03 yêu cầu toàn bộ thiết kế/
  tương tác index, quy tắc focus có chủ đích; giữ phần lịch sử PA02.
- Thêm `docs/design/services-pa03.md`: bảng UI PA02→PA03→chuyển→API→file→check,
  ảnh đối chiếu, dữ liệu đủ/thiếu, filemap/kế hoạch/focus, khác mô tả/code/render.
  Không sửa đặc tả PA02 cũ `docs/design/services.md`.
- `FRONTEND.md`: Not done/checkpoint đúng tình trạng; handoff này và append
  rootbrief/AI-LOG. `checks/pa3/vinh/index-pa02-contract/`:39PNG trước sửa,
  baselinebrowser/DOMstructure, assetinventory/hash, snapshot407trackedfiles,
  runner audit/verify và kết quả thật. Hai audit harness failures được giữ lại.
- **Không sửa** index/css/js/assets/PROTOTYPE PA02, bất cứ client/source/dist,
  mock/seed, shared focus implementation, package/lockfile hoặc resource Nguyên/Tân.
  Chưa chuyển UI nào vào React. Đọc tài liệu không phải nghiệm thu code mới.

### Quyết định Vinh tạm thời / tác động

Giữ toàn bộ header/hero/video hai mép/slideshow Polaroid/flipnote/kệ sách/mở
bìa/lật trang/dialog/tư vấn/footer/chat cuối trang, đồng thời giữ extras/reviews
G1 và auth/route/P07/P08. Chuỗi nhóm/ghi chú/caption/ảnh/thứ tự làAPI; albumopen/
spread/dialog/userpause là ReactUIstate; chat/request/proposal làAPIstate.

Một GETcatalogue hiện có đủ giá/quyền lợi/extras/reviews/processSteps/auth/chat
interface. Thiếu video/poster, cặpảnh/ghi chú/liên kếtalbum, cover/thứ tự/trang.
Bổ sung presentation aggregate thay endpoint rời hoặc mảng hardcode JSX:
3slides gắn3album/3gói;3album×3spread×2page,9ảnh riêng/album;27ảnh thật từPA02.
Mỗi Package thêm coverPhotoId/eyebrow/description để giữ thẻ4:3; preserveIDs
graduation-premium,package-yearbook,package-portrait/makeup/extra-costume.
Normal/source references resolve; empty làm mọi array[], không xóa state hay
lấy3ảnh lấp27trang. Videoobject/nullable/poster vẫn rõ khi thiếu metadata.
Không đổi sharedstate schema booking/transitions hoặc GalleryG9 củaTân.

Tác động ở lượt sau: mock normalizedpackages projection phải xuấtfields mới;
P06/P07/P08consumer hiện có vẫn source cũ. Source mới chỉ được viết sau contract
vàmock đãcommit; không chỉnh ngược docs/mock để UI chạy. New-schemaHTTP/checker
NOT RUN vì mock hiện không trả presentation. Dữ liệu nguồn trong contract không
có nghĩa assettarget đã copy/bundle. Không thêm dependency ngoài bộP05 đãduyệt.

### Nguồn và findings thật

Render PA02/PA03 trước sửa ở360/768/1280×850: hero PA02center+video, PA03two
columns+singlephoto; slideshow/kệ sách chưa tồn tại PA03. Ảnh chụp cùng vùng
ngữ nghĩa/viewport, ghi rõ tọa độ cuộn khác, không pixelparity. PA03initial/F5
focusH1/khungđen tái hiện cả3widths. AppLayout:10–17 chạy focus theo pathname/
auth.status; để sửa ở lượtfrontend, không chỉ CSSgiấuoutline.

PA02video thực1280×720/10s, poster1280×720. Source PROTOTYPE có27ảnh và nguồn/
license; đã mở27trangnguồn +PexelsLicense. Không tự nhận ảnh kháchStudio hoặc
endorsement/modelrelease đã được kiểm riêng. Video7ảnh ghép, creator chưa có
tên nguồn nênnull. Các WebPdimensions/hash trong assetinventory khớp filelocal;
font/OFL giữ nguyên. Không có asset mới/hotlink trong lượt này.

Sách khảo sát chỉ mở/lật albumTốtnghiệp với reducedmotion để chụp trạng thái
ổn định; hai album còn lại đọc DOM/source. Không nhận đã kiểm animation/quick
switch/tabdialogerror/mọi album. PA02caption sát/chồng nhãn tại768 được ghi để
chỉnh spacing tốithiểu khi chuyển, không thay bố cục chính. Source PA02 nguyên.

### Checks / chưa chạy / việc Vinh cần làm

Browseraudit:3widths,39PNG,0pageerrors, khôngoverflow ban đầu; initialscreens
trước input/click, F5/H1issue tái hiện. Verify tài liệu: JSONHTTP đầy đủ;
IDs/gía/quota cũ,27ảnh khác nhau/9spread/18page/cặp ảnh/notes/references hợp lệ,
nguồnfile/dimensions/hash và video metadata thật; HEAD/index/407file ngoài
phạmvi, logs trước và lịch sửPA02 giữ nguyên; gitdiffcheck. Không dùng kiểm
tài liệu làm PASS cho UI mới. Kết quả lệnh cuối ở verification.json/static.txt.

**NOT RUN:** HTTP schema mới/contract-check trên mock tích hợp; frontend/motion/
focusfix và G2/P07/P08 regression sau sửa, W3CrenderedHTML mới; chat thật/owner
Admin do thiếuhandler M02. Giới hạn P08 tênnhânsự/phòng vẫn còn, không tự thêm
API tài nguyên vào catalogue. Chưa có source/route appointments/payment củaTân;
menu sẽ ghi chưa cófeature, không fake link chính hoặc đổi vai demo.

Vinh xem contract ví dụ, bảng mapping và39ảnh baseline, tự commit bằngDesktop:
`docs(api): define PA02 service presentation metadata`. Sau xácnhậnSHA và yêu
cầu tiếp tục mới sửa seed/mock M01, kiểm/Changes rồi dừng commitmock. Chỉ sau
mốccontract/mock mới chuyển frontend và sửafocus; giữ đầy đủ checklist A–F.
Nguyên/Tân review tương thích IDs/state/interface sau, không đợi duyệt từng
bước theo ủy quyền Vinh nhưng vẫn review/retest trước merge/Done. Không đã gửi
comment hoặc messageGitHub. Dừng C1; không nhận đã giữ giống PA02 trên React.

[Đặc tả/bảng đối chiếu](../design/services-pa03.md) ·
[Prompt](../../brief.md#pa3-m01-index-pa02-c1) ·
[AI-LOG](../../AI-LOG.md#pa3-m01-index-pa02-c1).


<a id="pa3-m01-index-pa02-m2"></a>

## INDEX-PA02-M2 — mock/seed theo contract đã commit, chờ commit mock

Lê Thái Vinh —24120157—M01/#25,02/12/2026. HEAD và contract commit thật:
`61b508617b5d5102b662293050bfb77acaad2657` (`docs(api): define PA02 service
presentation metadata`), Vinh_issue. Status/diff/staging sạch trước sửa.
Đã kiểm normalexample/ChangesC1 nằm trong commit đó trước mock; không dựng lại
lịch sử. Snapshot459trackedfiles trong checks/pa3/vinh/index-pa02-mock/.

### Files thực sự đổi / interface

- `mock/data/catalogue.json`: thêm24Photo thành27tổng, presentation.heroVideo/
  slides/albums/spreads/pages cùng cover/eyebrow/description của3Package và
  studio description đúng committedexample. Không bịa/nhân bảnảnh hoặc dựng
  nội dung khác để UI chạy. Packages vẫn một mảngnormalized; services không
  giữ bảnpackages thứhai; state loader tính internalprice như cũ.
- `mock/handlers/catalogue.mjs`: thêm presentation vào projectionGETcatalogue;
  giữ export catalogueRoutes/handle({state,query,rawBody})→{status,body}, public,
  query/bodyerrors và bỏ internalprice khỏiJSON. Không đọc docs/HTML runtime.
- `mock/README.md`: cáchchạy/checks/phạmvi/Changes. `docs/api/02-catalogue.md`
  và `docs/api/README.md` chỉ appendrowChanges ghi mock; endpoint/schema/example
  không đổi một field nào so với commit. FRONTEND cập nhật Notdone đúngphase.
- Handoff này, appendbrief/AI-LOG; thêm checks/pa3/vinh/index-pa02-mock/ gồm
  plan,initialstate,http.test/checker/verify,RED/GREEN,fullnormal/emptyJSON,
  HTTP/checkerlogs,regression,asset/scopeverification,review/report/prompt hash.

Giữ nguyên mock/server.mjs/lib/state/auth/modes và users.json. Một RAMstate/
usersstore/catalogue chung; không sửa resource/handler/seed Nguyên/Tân. Không
frontend/sharedlayout/focus/dist/assetcopy/deps/route mới hoặc Git mutation.

### Dữ liệu và điểm nối

GET `/api/catalogue` publicG1 → studio/services.packages/shootTypes/extras/
photos/reviews/presentation. Metadata27ảnh,3cặp Polaroid cónote/link3album,
9spread/18page;9ảnhkhácnhau/album; videoMP4/poster1280×720/10s,7sourcePhotoIds.
Thứtự/alt/caption/credit liênkếtservice/package bằng đúngnormalexample61b5086.
Photo/service/package IDs cũ giữ nguyên; graduation-premium priceVnd1800000,
photoQuota30,makeup included; giá “Từ”/theongười vẫn internalprice=null, không
ghi thànhbookingquote. Không đổi booking-transitions, galleryG9 hoặc proposal.

Normal HTTP khớp toàn bộ example; slow vẫn nguyênresponse sau≈2s. Error500
MOCK_ERROR theo shape chung trừlogin; empty projectarray[] kể cảsourcePhotoIds,
slides/albums/spreads/pages/photoIds, giữvideoobject/scalars/creatornull.
Nested arrays bên trong array đã bị cắt không có trongJSONempty; unit dùng
node album/spread/page từ seed thật để kiểm riêng từnglist, **không gọi đó là
HTTPfixture**. Không sửa state/JSONseed để tạoempty. Cùngstate được normalserver
đọc lại sau empty vẫn đầyđủ; createState mới reset thay đổiRAM thửnghiệm.

### Kiểm thật / giới hạn / bước tiếp

RED trước source:8ca,6fail do thiếupresentation/24ảnh/fieldsmới; giữ red.tap và
http-red*. GREEN8/8 =7HTTP +1unitnestedprojection,30HTTPcalls/logs; normal/slow/
error/empty,5accounts/4roles,token dùng sau restartprocessCLI thật,sharedusers,
401/400/405/queryerrors. Không dùng fixture-response cho mock mới. Regression
P05/P06/P07/P08 unit28/28. Checker nguyên bản đối chiếuchecksum đề:9/9auth +
2/2catalogue,strictvalues,exit0, cùngfreshnormalPORT0 qua2resourcekhôngrestart.
README không có HTTPexample; --only bỏ globalcoverage21endpoints.

Assetcheck đốichiếuhash vàkíchthước27WebP/video/poster gốc C1, thứtựtrang/cặpảnh/
notes/credit khớp. Chưa copy26file /shared/ mới vào clientpublic (24ảnh+MP4+
poster); đây là việc giai đoạn frontend, không phải media đã được phục vụ bởi
frontend hiện tại. Agentreview readonly không finding; khôngpeerapproval.
Static6nhóm:scope/contractChanges-only/seedexact/assets/evidence/loghistory.
[Report](../../checks/pa3/vinh/index-pa02-mock/report.md),lệnh/log trong đó.

**NOT RUN:** Browser/UI/focusfix/video/slideshow/album/dialog/directroute/HTML/
W3C/build mới; sourcefrontend không đổi. G11/sharedAdminchat/booking/payment/
jobs/gallery/checkerfullindex M02/M03 chưa cósource, không nhận hai/ba gói đã
tích hợp. Khôngchấmđiểm/ghiDone/bịaPO/quyếtđịnhđồngđội. Ba chức năng độc lập
auth/catalogue/modeAPI đã kiểm; chưa nhận toàn ứng dụng khôngregressionUI.

Vinh tựxemdiff2filemock/normalresponse/mapping, xácnhận không sửa schema và
tựcommit Desktop: `feat(mock): serve PA02 catalogue presentation metadata`.
Sau khi Vinh xác nhận SHA củamock và giao lượtfrontend mới chuyểnUI/focus,
copyassettheocontract/credits và retest A–F; không sửa contract/mock để UI chạy.
Giữ blockerCustomerG6 tênnhânsự/phòng/handlerM02. Dừng M2, không tự bướcfrontend.

[Prompt](../../brief.md#pa3-m01-index-pa02-m2) ·
[AI-LOG](../../AI-LOG.md#pa3-m01-index-pa02-m2).


<a id="pa3-m01-index-pa02-f3"></a>

## INDEX-PA02-F3 — frontend dịch vụ PA02 trong React — 02/12/2026

Vinh —24120157—M01/#25. Message thật 2026-12-02T14:02:21.786+07:00. Clean HEAD `10a6f1af5e79d01c890f8782712edb3fdb495dc6` trước sửa; contract metadata `61b508617b5d5102b662293050bfb77acaad2657`, mock `10a6f1af5e79d01c890f8782712edb3fdb495dc6` đã commit riêng. Không thay Git, docs/api/, mock/, dependency hoặc PA02 gốc. Các đoạn C1/M2/P01–P08 bên trên là lịch sử từng checkpoint; trạng thái hiện tại nằm ở mục này.

### File và interface bàn giao thật

Danh sách từng file thêm/sửa/xóa và hash cuối ở [manifest](../../checks/pa3/vinh/index-pa02-frontend/manifest.json); [report](../../checks/pa3/vinh/index-pa02-frontend/report.md) chứa lệnh/evidence và giới hạn. Không bàn giao bằng copy project.

| File thực tế | Trách nhiệm / exports, props |
| --- | --- |
| client/src/app/layouts/AppLayout.jsx | Shell chung; pathname / dùng Outlet để CataloguePage sở hữu landmarks PA02. Các route khác giữ shell hiện có. |
| client/src/app/useRouteFocus.js | Default hook: title riêng; initial/F5 no hash không focus; chỉ route/hash thật mới chuyển focus. Không phụ thuộc auth/data; cleanup observer/frame. |
| client/src/features/catalogue/CataloguePage.jsx | Một GET catalogue resource; header/main/footer/chat/dialog. |
| client/src/features/catalogue/model.js | validateCatalogue thêm presentation đã contract, không tự thêm schema vào component. |
| client/src/features/catalogue/ServiceCards.jsx | API package/card/photo, props data/onOpen; Router CTA giữ packageId. |
| client/src/features/catalogue/services/Symbols.jsx | BrandMark và Icon, SVG gốc PA02. |
| client/src/features/catalogue/services/ServicesHeader.jsx | Brand/header/menu AuthContext, ResizeObserver; chỉ link route thật, lịch chụp có nhãn chưa tích hợp. |
| client/src/features/catalogue/services/Hero.jsx | resource/dialogOpen, copy API, hero 2 CTA và video. |
| client/src/features/catalogue/services/HeroVideo.jsx | media/dialogOpen; intersection/visibility/dialog/user pause/reduced/error cleanup. |
| client/src/features/catalogue/services/useReducedMotion.js | Media-query hook dùng chung trong feature. |
| client/src/features/catalogue/services/Photo.jsx | photo/onOpen/className/captions/eager; local image loading/error Retry. |
| client/src/features/catalogue/services/PhotoDialog.jsx | selection/onClose; native dialog và focus return, credit từ API. |
| client/src/features/catalogue/services/StyleSlideshow.jsx | slides/photos/onOpen; topic/thumb/arrow/note, đúng album hash. |
| client/src/features/catalogue/services/AlbumShelf.jsx | albums/photos/onOpen; cover lift, last-selection-wins, hash/Back/close focus. |
| client/src/features/catalogue/services/AlbumBook.jsx | album/photos/onOpen/onClose/reduced/focusOnOpen/volume; stable spreads, pagination, empty-safe. |
| client/src/features/catalogue/services/AlbumPage.jsx | page/photos/onOpen/mirror/volume; layout từ API, không lặp ảnh để lấp trang. |
| client/src/features/catalogue/services/TurningLeaf.jsx | spread/direction/opening/front/back/revealed/onFinished; React hai mặt, WAAPI rotateX/Y, cancel/resize cleanup. |
| client/src/features/catalogue/services/ServicesFooter.jsx | Footer PA02, link thật/chưa tích hợp. |
| client/src/features/catalogue/services/pa02-services.css | Copy byte CSS gốc; không sửa css/services.css PA02. |
| client/src/features/catalogue/services/services.css | Scope PA03: media states, face wrappers, account reserve, cards/inline chat và responsive. |
| client/src/features/customer-chat/ChatPage.jsx | Thêm exports ChatHomeContent(catalogue,onSelect,headingLevel), ConversationContent(id,catalogue,embedded); direct pages vẫn dùng chung nội dung/API. |
| client/src/features/customer-chat/OpeningForms.jsx | onCreated/headingLevel tùy chọn; giữ package intent, bản nháp, validation và API P07. |
| client/src/features/customer-chat/InlineCustomerChat.jsx | Props catalogue; AuthContext role gate, query conversationId, reuse content; visitor login state.from giữ gói/#chat. |
| client/src/features/customer-chat/MessageComposer.jsx | headingLevel tùy chọn cho semantic inline; hành vi P07 giữ nguyên. |
| client/src/features/customer-chat/ProposalDecision.jsx | headingLevel tùy chọn, phản hồi API P08 giữ nguyên. |
| client/src/features/customer-chat/ProposalSummary.jsx | headingLevel tùy chọn; không invent tên nhân viên/phòng. |
| client/public/shared/ASSET-SOURCES.md | Append nguồn27ảnh và nguồn dựng video/poster; không coi license là model release. |
| client/public/shared/catalogue/* (26 file mới) | Tên từng file trong asset-copies.json/manifest; 24WebP + MP4 + poster byte-identical PA02. Ba ảnh đã có không đổi. |
| client/dist/index.html, assets/index-*.js/css, shared/* | Build lại source hiện tại; tên bundle cũ bị thay bởi Vite, không ghép dist các nhánh. |
| DESIGN.md, docs/design/services-pa03.md, FRONTEND.md, README.md | Cập nhật hiện trạng frontend và giới hạn, giữ nội dung lịch sử PA02. |
| brief.md, AI-LOG.md | Append đúng một prompt toàn văn/entry thật, giữ prefix cũ. |
| checks/pa3/vinh/index-pa02-frontend/* | Từng file kiểm/evidence trong manifest, không thay evidence P04–P08/C1/M2. |

### Routes, endpoints, dữ liệu và điều kiện

- `/` public → G1, GET `/api/catalogue`; auth `/api/auth/me` khi có token. Hero/video/slides3/albums3/spreads9/pages18/photos27 từ API. Album IDs gallery-graduation/gallery-class/gallery-portrait; package graduation-premium/package-yearbook/package-portrait theo seed đã commit, không business arrays trong JSX.
- `/#gallery-…` mở trực tiếp album; UI hash/Back, không endpoint album mới. `/?packageId=graduation-premium#chat` giữ lựa chọn qua login. `/?packageId=graduation-premium&conversationId=conv-linh-01#chat` chỉ Customer thấy nội dung; visitor được mời login, role khác về home thật. Lấy conversationId/proposalId từ API sau bước tạo/gửi proposal, không dùng ID fixture làm seed.
- `/customer/chat` và `/customer/chat/:conversationId` vẫn là routes độc lập direct/F5. Embedded dùng cùng chatApi/useResource/forms/Transcript/ProposalDecision; không hội thoại/store/client thứ hai. Theo contract M02 đã đọc tại PR28 `ad1405a4a3bd8a994aa6198415a6468e9e88a2da`: GET/POST `/api/conversations`, GET detail, POST messages, POST proposals/id/decision. Checkout vẫn thiếu M02 contract/handler/seed, HTTP thật hiện404. Không tự viết resource Nguyên.
- `/sign-in`, `/customer`, `/admin`, `/staff`, `/superadmin`, `/forbidden`, wildcard giữ role/API cũ. Không API/exports/dependency mới cần peer implement để G1 chạy; không sửa central registry. Request relative /api, Bearer/error do client cũ. HTTP four modes ở mock M01 thực, error không buộc logout vì500.

### Kết quả kiểm, quyết định tạm và phần chờ review

Unit30/30/build exit0, browser9 nhóm/76measurements4widths và36book states; extended6 nhóm, empty-spread regression RED→GREEN, sampled12WAAPIframes. Không pageerror/external request ở suite cuối. Kiểm initial/F5 trước input, auth restore giữ focus và scroll200, delayed catalogue giữ textarea/draft trong viewport (native anchoring có thể đổi scrollY); không có handler tự focus theo auth/data. Mọi lệnh/evidence ở report; fixture chat/nested/browser media faults được phân biệt với API thật.

W3C rendered HTML **NOT RUN** do429 request đầu, native tab hidden headless **NOT RUN** (visibility event fixture có chạy); native zoom200%, screen reader/browser khácChrome **NOT RUN**. G3/G6 hai phía, booking/payment/jobs/gallery/G11/full API checker **NOT RUN** vì thiếu gói; staff/room display names G6 còn chờ Nguyên. Không nhận ba gói tích hợp/Done/peer approval.

Quyết định tạm Vinh điều phối: shell `/` riêng để đúng vị trí header/footer/chat; route khác giữ shell. CSS thuần và bản CSS PA02 copy, override scope rõ. Reserve account88px cho hai hành động44px, tránh auth restore làm cao header; mobile Polaroid thêm khoảng trống tránh caption đè; các quyền lợi thiếu trả empty-state, không giữ danh sách PA02 hardcode. API package name chưa có đánh dấu chữ Premium nên hiển thị đúng chuỗi API; không tự đổi contract. Tác động/layout khác PA02 được nêu trong report, không tuyên bố pixel-perfect.

Vinh cần xem ảnh/animation/keyboards trực tiếp, tự upload DOM W3C và kiểm tab thật/zoom200%; gửi Nguyên review layout/focus và exports chat, nhờ bổ sung handler/metadata G6, Tân review tác động shell/route integration sau. Agent review chỉ là công cụ,2P2 đã sửa và retest. Tên commit đề nghị `feat(catalogue): preserve PA02 service layout and interactions`. Không tự commit/push/merge/đổi nhánh; dừng sau F3.

[Prompt](../../brief.md#pa3-m01-index-pa02-f3) · [AI-LOG](../../AI-LOG.md#pa3-m01-index-pa02-f3).


<a id="pa3-m01-personal-qa"></a>

## M01-PERSONAL-QA — tự kiểm và hồ sơ cá nhân — 02/12/2026

Lê Thái Vinh —24120157—M01/#25. Message thật 2026-12-02T15:08:36.757+07:00. HEAD ban đầu
`9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19`; working tree/staging sạch. Đây là
commit chuyển UI đã có sau contract61b5086/mock10a6f1a; checkpoint F3 bên trên
là lịch sử trước khi Vinh commit. Không Git ghi/review chéo/làm resource peer.

### File và điểm nối thay đổi thực tế

| File | Nội dung / trách nhiệm |
| --- | --- |
| FRONTEND.md | Cập nhật commit UI đã có, checkpoint tự kiểm và NOT RUN hiện tại; giữ7mục và tài khoản/route/schema cũ. |
| docs/handoffs/vinh.md | Append lượt này, blockerG6, self-assessment contributions và manual steps; giữ mọi nội dung cũ. |
| brief.md | Append đúng một message6075ký tự nguyên văn, timestamp session thật. |
| AI-LOG.md | Entry dưới PA#3 theo Asked/Kept/Changed/Rejected/Checks thật. |
| checks/pa3/vinh/personal-qa/initial-state.json | Snapshot897file, HEAD/branch/status và staged/unstaged diff sạch. |
| checks/pa3/vinh/personal-qa/plan.md | Checklist thực hiện tự kiểm, không kế hoạch review chéo. |
| checks/pa3/vinh/personal-qa/browser-utils.mjs | Owned mock/preview PORT0, Chrome ngoài repo, thu request/errors; không thay tool cũ. |
| checks/pa3/vinh/personal-qa/browser.mjs, extended.mjs | Tự kiểm current build: browser/API thật và các fixtures được đánh dấu. |
| checks/pa3/vinh/personal-qa/capture-dom.mjs | Capture19màn/trạng thái; tên file/route/role/mode/scope/hash/DOM cũ trong dom-index.json. |
| checks/pa3/vinh/personal-qa/validate.py | Gửi rendered DOM tới W3C; lỗi dịch vụ dừng tiếp và giữ errors/warnings chưa xác định. |
| checks/pa3/vinh/personal-qa/native-browser-probe.mjs, native-controls-probe.mjs | Thử native tab/zoom, ghi số đo/lỗi thật; chưa coi là đạt. |
| checks/pa3/vinh/personal-qa/media-check.mjs | Kiểm currentTime thật/pause/viewport/dialog/reduced/video-errorRetry. |
| checks/pa3/vinh/personal-qa/write-docs.py, static-check.py | Ghi một entry thật và kiểm scope/hash/log history/Git chỉ đọc. |
| checks/pa3/vinh/personal-qa/report.md, checklist.md | Báo cáo, commands, từng DOM errors/warnings/status và cách tự kiểm còn lại. |
| checks/pa3/vinh/personal-qa/*.json/*.tap/*.txt/*.log/*.html/*.png | Từng tên/action/hash trong manifest.json; evidence hiện tại, không thay evidence cũ. |

Không sửa frontend source/dist/deps/config, docs/api/, mock/, source PA02 hoặc
SELF_ASSESSMENT_REPORT.md. Không exports/props/endpoints/dependency mới. Routes
và API M01 giữ như F3: `/`G1 public, `/sign-in`G2, role homes, Forbidden/NotFound,
`/customer/chat` và detail; inline package/conversation query/#chat vẫn giữ.

### Customer G6 và nguồn thực tế

Checkout hiện chỉ docs/api/01-auth.md/02-catalogue.md/README và mock handler
auth/catalogue. Gitref có sẵn `origin/feature/Nguyen_Issue` tại
`ad1405a4a3bd8a994aa6198415a6468e9e88a2da` được đọc riêng interface Customer:
docs/api/03-chat.md:46 có schedule.makeup.staffId và schedule.shoot.staffId/
roomId/startsAt/endsAt, chưa field tên hiển thị. mock/handlers/chat.mjs trả
activeProposal/messages chứa schedule, không enrich tên. File/dòng/hash đã đọc
trong [g6-source-check.json](../../checks/pa3/vinh/personal-qa/g6-source-check.json).
Không fetch/merge/review toàn gói Nguyên hoặc đọc/chấm phần Tân.

Thiếu local03-chat/handler/seed khiến GET `/api/conversations/conv-linh-01`
trả404 thật. POST `/api/conversations/conv-linh-01/proposals/{proposalId}/decision`
chưa có handler tương ứng local; nhận xét APIownership/accept/decline thật
**NOT RUN**. Không suy tên từ userstore/IDs hoặc dùng local cờ mở booking.
Nguyên cần bổ sung tên hiển thị staff/phòng vào contract Customer (tên trường
do owner chốt), commit rồi bàn giao handler/seed và hướng dẫn proposal hợp lệ;
Vinh mới viết consumer/retest. UI hiện tại giữ hiển thị ID trung thực và lời
giải thích thiếu tên.19DOM bao gồm3proposal UI fixtures, không nghiệm thu HTTP.

### Kết quả và phần đóng góp self-assessment để Tân tổng hợp

Build exit0, unit30/30, browser9nhóm/76measurements tại4widths và36bookstates;
extended6nhóm; media6ca.19DOM capture mới =16trạng thái API hiện có +3fixture;
W3C19mục NOT RUN do429 request đầu, counts chưa xác định. Native tab/zoom200%
NOT RUN vì phép thử không chứng minh được thay đổi thật; manual steps ở report.
Không có lỗi source M01 mới tái hiện cần sửa trong phạm vi các check đã chạy.

| Tiêu chí liên quan | File / route thực tế | Evidence thật và giới hạn |
| --- | --- | --- |
| G1 catalogue công khai, business data API | CataloguePage/ServiceCards/catalogue services; `/` | browser-results9nhóm/4mode, http-browser.log, 4widthscreens; unit validation. Không dùng empty fallback. |
| G2/auth/role/router | AuthContext/session/API client/RequireAuth/useRouteFocus; signin/5account4role homes/Forbidden/NotFound | BrowserG2/F5/Back/logout/returnTo, DOM từnghome/signin/guards; unit auth/API. |
| G3 frontend forms/chat | ChatPage/OpeningForms/MessageComposer/InlineCustomerChat; customer/chat và #chat | API thật404+draft; UI fixture tạo/message dùng source chung. Backend/two-sided NOT RUN. |
| CustomerG6 | ProposalDecision/ProposalSummary/proposals.js; detail hội thoại |3DOM fixture pending/accepted/declined, extended fixture response. Names/ownership/accept-decline HTTP thật NOT RUN; không nhận hoàn thành G6 từ fixture. |
| Semantic/rendered HTML | main screens ở dom-index19docs | BasicDOM1h1/main/langvi/no duplicateID/overflow; Nu NOT RUN429, không nhận0errors. |
| Responsive/keyboard/states |4width360/768/1024/1280, sharedfocus/album/dialog/video |76measurements, keyboard/skip/hash/formerror/dialog/Escape; media6ca. Native zoom/tab vẫn NOT RUN. |
| Contract trước consumer, mock M01/state | docs/api01/02, mockauth/catalogue/core; commit61b5086→10a6f1a→9d03215 | Commit/initial-state và các reportM2/F3; lượt này không sửa contract/mock hoặc nhận fullAPI tích hợp. |
| Process/log/evidence | brief/AI-LOG/handoff/checks | Một prompt6075ký tự thật/timestampVN/prefix giữ nguyên, manifest/checklist/report. Không điểm/PO/peerapproval tự tạo. |

Đây là nội dung đóng góp có evidence, không điểm tự chấm. Không sửa báo cáo
tổng hợp của Tân. Người tổng hợp chỉ nhận các tiêu chí đủ bằng chứng và đối
chiếu rubric; phần NOT RUN/blocker giữ nguyên tình trạng.

### Quyết định tạm, việc Vinh tự kiểm và kết thúc

Vinh tiếp tục dùng current source đã commit; không thay thiết kế/schema chỉ vì
checker429 hoặc native control không đo được. Tác động lượt này là hồ sơ và
evidence mới, không thay feature/interface chung. Mọi kiểm qua Playwright ghi
automation; xem ảnh ghi đọc ảnh, không gọi là Vinh đã kiểm thủ công.

Vinh cần chạy native200%/tab thật và Nu theo [report/checklist](../../checks/pa3/vinh/personal-qa/report.md),
bổ sung kết quả thật khi có. Review/integration của nhóm ở lượt riêng, không
thực hiện trong lượt này; không nhận issueDone/baseline3gói/peerapproval.
Commit đề nghị: `test(m01): record personal QA and rendered HTML evidence`.
Dừng sau công việc khả thi; không Git mutation.

[Prompt](../../brief.md#pa3-m01-personal-qa) · [AI-LOG](../../AI-LOG.md#pa3-m01-personal-qa).

---

## PA#4 — #33 (PA4-V0): nền server, đăng nhập, khung test

Cập nhật 17/12/2026. Tracking: #38. PR dùng `Refs #33` (chưa `Closes` cho đến khi Nguyên/Tân dùng được và nhóm nghiệm thu).

### Giao diện nền để Nguyên và Tân dùng

| Cần | Dùng | Ghi chú |
| --- | --- | --- |
| Cấu hình | `require('../../config/env')` → `port`, `databaseUrl`, `jwtSecret`, `corsOrigin`, `uploadDir`, `now()` | Chỉ module này đọc `process.env`. `now()` đọc `APP_NOW`. Thiếu `JWT_SECRET` → server dừng kèm thông báo. |
| DB | `require('../../db')` → `query(text, params)`, `tx(async client => …)`, `close()` | Chỉ tham số `$1, $2…`. |
| Lỗi | `throw new AppError(status, code, message, fieldErrors = {}, extra = {})` từ `src/errors.js` | Một error handler duy nhất; 500 không lộ stack. |
| Validate | `validateBody/Query/Params(schema)` từ `src/middleware/validate.js` → giá trị ở `req.valid.body/query/params` | Schema: `type` (string, integer, number, boolean, array, object), `required`, `minLength`, `maxLength`, `min`, `max`, `minItems`, `maxItems`, `enum`, `pattern`, `trim`, `messages`. Trường lạ bị từ chối. |
| Auth | `requireAuth` (đặt `req.user = {id, role}`), `requireRole('admin', …)` từ `src/middleware/auth.js` | Không token / token sai → 401; sai role → 403. |
| Đăng ký router | thêm vào mảng trong `src/routes.js` | Mỗi router khai báo đường dẫn đầy đủ sau `/api` (ví dụ `/catalogue/...`); 404/405 + `Allow` tự động, chỉ router một cấp. |
| Schema + seed | `src/modules/<tên>/schema.sql` (`create table if not exists`) và `seed.js` xuất `seed(client)` (upsert) | `npm run seed`; thứ tự users → catalogue → chat → schedule → bookings → settings → payments → jobs → gallery → reminders. Module chưa có thư mục thì bị bỏ qua. |
| Test | `test/helpers.js` → `startApp({routers}?)`, `api(token?).get/post/put/patch/delete(path, body?)`, `tokenFor(name, {secret?, expiresIn?}?)`, `resetDb({seed = true}?)` | `api` trả `{status, headers, body}`, đường dẫn tương đối `/api`. `resetDb()` xóa schema `public` của DB trong `DATABASE_URL` — chỉ trỏ vào DB dành cho test. |

JWT: HS256, payload `{sub, role, iat, exp}`, hết hạn sau 8 giờ. 7 tài khoản demo: `linh`, `customer2`, `thao`, `mai`, `tuan`, `staff3`, `superadmin` (email `<tên>@gradstudio.test`, mật khẩu `<tên>-demo`).

### File thêm hoặc sửa

- Contract: `docs/api/01-auth.md` (thêm `customer2`, `staff3`, định dạng JWT, message 401/403).
- Cấu hình/khung: `server/package.json`, `package-lock.json`, `.env.example`, `.gitignore`, `src/config/env.js`, `src/app.js`, `src/server.js`.
- Lỗi/validate: `src/errors.js`, `src/middleware/validate.js`, `src/middleware/errorHandler.js`.
- DB/seed: `src/db.js`, `src/seed.js`, `src/modules/users/schema.sql`, `src/modules/users/seed.js`.
- Auth: `src/middleware/auth.js`, `src/modules/auth/routes.js`, `src/routes.js`.
- Test (34 test): `test/boot.test.js`, `errors.test.js`, `helpers.test.js`, `seed.test.js`, `auth.test.js`, `helpers.js`.

### Đã kiểm và chưa kiểm

- Đã chạy: `npm test` 34 pass 0 fail trên PostgreSQL 18.7 (WSL); `npm run seed` hai lần; login và `/auth/me` bằng curl trên server thật.
- NOT RUN: `npm ci --ignore-scripts` bản sạch; chạy trên postgres:17; `npm start` trên bản sạch.
- Giới hạn đã biết: hash bcrypt trong `users` đổi mỗi lần seed (các dòng khác giữ nguyên); `notFoundHandler` chỉ tìm 405 trong router một cấp.

### Việc cho người khác

Nguyên (#34) và Tân (#35): thêm `schema.sql` + `seed.js` của module mình, đăng ký router trong `src/routes.js`, viết test dùng `test/helpers.js`. Cần hỏi Vinh nếu thiếu giao diện.

Commit: `a9bd6ab`, `226ebba`, `0dfb623`, `2f97f09`, `54b9b8b`, `55dad7f`, `4ca54db`, `22a68aa`, `e9dc9e8`, `a3744ad`, `99ee27a`, `4db7687`. [AI-LOG](../../AI-LOG.md#pa4) · [Prompt](../../brief.md#pa4).
