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
