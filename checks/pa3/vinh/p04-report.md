# Kết quả P04 — mock core/auth/catalogue M01

Lê Thái Vinh — 24120157 — M01/#25. Mốc contract/source trước triển khai:
`091f4a131e5c0ecb0a31db51659adb8c327fd0d6`, nhánh `Vinh_issue`.
Tất cả kết quả dưới là kiểm phần M01, không nghiệm thu ba gói.

## Nền và HTTP

Lệnh: `node --test --test-reporter=tap checks/pa3/vinh/p04-core.test.mjs`.
Node v24.14.1, Windows; HTTP dùng loopback và các cổng test do OS cấp.
Lượt cuối: **12 ca con PASS, 0 FAIL/skip**, TAP tính thêm parent là 13 tests.

| Phần kiểm | Kết quả thực tế |
| --- | --- |
| Config | PORT default 3001, override và invalid env kiểm được. CLI thật không npm install. |
| Auth | 5 account/4 role; Bearer đúng user; response không lộ password. |
| Validation | Missing/type/unknown field/invalid JSON/content-type, normalize email, password nguyên vẹn, giới hạn Unicode 128/129. |
| Catalogue | Response khớp example hiện hành, một normalized store, không lộ internal price. |
| Lỗi chung | 401, 404 unregistered, 405/Allow, query/body errors theo contract. |
| State | User thêm vào cùng RAM store được auth đọc; fresh state reset, không lưu xuống seed. Đây không là G11 handler test. |
| Normal/slow | Quan sát lần cuối 154 ms và 2017 ms, tương ứng lower-bound kiểm 120/1850 ms. |
| Error | Login vẫn hoạt động; me/catalogue/path chưa đăng ký đều 500 envelope chung. |
| Empty | Arrays rỗng cả nested object, giữ object/scalar/auth shape, không mutate seed. |
| Serializer/role | Unit cấp core giữ fieldErrors/conflicts và chặn role sai. Không có HTTP booking/G11 thật để nhận PASS tích hợp. |
| Restart | Hai process CLI mới, token Linh lấy từ process trước vẫn dùng /me thành công. |
| Logging | 39 request HTTP core, mỗi response một dòng method/path/status, không body/password/token. |

Evidence: [TAP cuối](p04-tests.tap), [JSON cases/modes/requests](p04-results.json),
[request log core](p04-requests.log), [hai request restart CLI](p04-cli-requests.log).

## Checker gốc — chỉ auth/catalogue

Lệnh runner: `node checks/pa3/vinh/p04-contract-check.mjs`.
Runner gọi `tools/contract-check.mjs --only <resource> --strict-values --json ...`
với một mock normal mới trước mỗi resource. `--only` không kiểm coverage toàn index.

| File | Examples | FAIL lines | Process exit | Môi trường lượt đạt |
| --- | --- | --- | --- | --- |
| 01-auth.md | 9/9 | 0 | 0 | Node v24.22.1; CLI mock port mặc định 3001 |
| 02-catalogue.md | 2/2 | 0 | 0 | Node v24.22.1; CLI mock PORT=0 |

12 request thực tế gồm các ví dụ trên và lần checker tự login lấy token.
Tool nguyên bản SHA-256: `d232d042c293bb1c006d005d2bdac6ff32d30c48895128c4ddf6b3e65bb37658`.
Không sửa contract/schema/tool để đạt kết quả.

Evidence: [auth JSON](contract-auth.json), [auth stdout](contract-auth.txt),
[catalogue JSON](contract-catalogue.json), [catalogue stdout](contract-catalogue.txt),
[commands/exit codes](p04-checker-results.json), [request log](p04-contract-requests.log).

## Các lượt chưa đạt và cách xử lý thật

- Test-first: [p04-red.tap](p04-red.tap) ghi lỗi mong đợi khi entry server chưa có;
  đây là RED của TDD, không phải lỗi cố tình tạo trong chức năng đã làm.
- Sandbox chặn HTTP loopback EACCES; [TAP](p04-sandbox-denied.tap) và
  [JSON](p04-sandbox-results.json) giữ nguyên. Chạy lại cùng code với quyền mạng
  cục bộ mới kiểm được HTTP; không ghi lượt bị chặn là PASS.
- Checker Node v24.14.1: auth exit 0; catalogue trả 2/2 nhưng process native exit
  3221226505, assertion `UV_HANDLE_CLOSING`. [Lượt đầu](p04-checker-first-attempt.json)
  và [stdout/stderr](contract-catalogue-first-attempt.txt) được giữ. Đổi stdio
  sang file vẫn tái hiện: [diagnostic](p04-checker-file-stdio.txt), không xác nhận
  pipe là nguyên nhân. Dùng Node v24.22.1 có sẵn thì cả hai exit 0; không sửa tool.
- Code review nội bộ phát hiện biến thừa, đã xóa và retest; xem
  [report nội bộ](p04-review.md). Không ghi Nguyên/Tân đã duyệt.

## Chưa kiểm và giới hạn

**NOT RUN:** full API checker/coverage 21 endpoint, HTTP G11/booking/chat,
payment/jobs/gallery, callback work planner và shared-state xuyên ba gói;
React/dev/preview/proxy/browser/widths/keyboard/W3C. M02/M03 chưa có source trong
checkout, không lấy cache PR ngoài repo để tạo bằng chứng giả tích hợp.

Asset src /shared trong catalogue là target cho client build sau này; file nguồn
vẫn ở assets/images theo contract, chưa copy/bundle hoặc kiểm browser ở P04.
Nhóm đã cho Vinh tự quyết tạm và review sau; peer review/retest trước merge/Done
vẫn cần. Mã mock/evidence chưa được assistant commit hoặc merge.

## Kiểm tĩnh khi bàn giao

11 nhóm kiểm đạt: HEAD/branch/index và phạm vi file; API chỉ nối Changes;
history/log cũ giữ nguyên; đúng một prompt P04 nguyên văn 4887 ký tự và timestamp;
checker byte-identical; users/catalogue khớp contract; kích thước 3 ảnh nguồn;
`node --check` 10 module/runner và imports built-ins/relative; kết quả/logs runtime;
local links và đủ 7 mục FRONTEND; `git diff --check` exit 0.

[Manifest](p04-manifest.json) ghi hash 12 file source/seed/tool/test chưa commit,
phân biệt rõ base contract SHA và mã triển khai trong working tree. Không lấy
SHA contract làm bằng chứng source triển khai đã commit. Cảnh báo chuyển LF/CRLF
của Git được giữ; không đổi cấu hình hoặc chuẩn hóa lại prompt lịch sử.
