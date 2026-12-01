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
