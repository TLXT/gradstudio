# M01-PERSONAL-QA — kế hoạch tự kiểm cá nhân

Vinh24120157 / M01 / #25. HEAD9d032158310f2dbe1c7c8e3d3cc3647f0b47ce19,
status/staged/unstaged sạch. Không Git ghi, dependency, resource peer hoặc sửa
docs/api/mock trong lượt frontend/QA. Không review chéo hay gọi reviewer agent.

Spec: message thực tế trong prompt-source.json; AGENTS/FRONTEND/handoff và
report INDEX-PA02-F3. Thực thi ngay theo phạm vi người dùng đã giao.

- [x] Snapshot Git, nguồn đọc và mốc G6: kiểm cây checkout + M02 ref có sẵn,
  không fetch/cherry-pick/merge hoặc gọi PR review. Chỉ đọc interface Customer.
- [x] Build hiện tại; dùng helper riêng tạo owned mock/previewPORT0. Chạy lại
  browser API thật ở4widths/focus/album/modes/G2; không ghi vào evidence cũ.
- [x] Capture DOM hiện tại: service/home4roles/signin/Forbidden/NotFound/book/
  dialog/error/empty/chat404. Thêm DOM chat pending/accepted/declined bằng fixture
  tách biệt nếu backend thiếu. So hash DOM cũ, không tái dùng dist/index trống.
- [x] Native headed Chrome: thử tab thật qua bringToFront, userpause/reduced/
  scroll/dialog/videoerror; không override document.hidden. Kiểm native zoom200%
  bằng browser preference trên profile riêng nếu xác minh được cơ chế; không
  nhận deviceScaleFactor/pageScale/CSS zoom là browser zoom.
- [x] Gửi DOM hiện tại tới W3C Nu; lưu status/errors/warnings thật.429/lỗi mạng
  dừng phần phụ thuộc, ghi NOT RUN; tiếp tục kiểm browser/docs độc lập.
- [x] Nếu gặp lỗi M01: giữ RED, sửa tối thiểu đúng source, build/retest phạm vi
  ảnh hưởng; contract/mock/peer vẫn không sửa. G6 chỉ viết consumer mới nếu
  contract đã commit và handler thực có đủ trường tên, nếu không ghi blocker.
- [x] Handoff/FRONTEND + contributions self-assessment không điểm; root logs
  một actual prompt/entry với timestamp session Việt Nam, giữ byte prefix cũ.
- [x] Static scope/hash/HEAD/staging/log history; report/checklist/manifest và
  hướng dẫn manual NOT RUN. Dừng; người dùng tự commit GitHub Desktop.

Tools Node built-ins/npm build đã cài, Playwright/Chrome ngoài repo, Pythonstdlib.
Không cài thêm thư viện. File kiểm mới chỉ trong checks/pa3/vinh/personal-qa/;
sửa client/ M01 chỉ khi tái hiện lỗi hoặc đủ G6. FRONTEND/handoff/root logs sửa
theo kết quả thật; build dist lại nếu source cần thay. Peer review không thuộc lượt này.

Các dấu hoàn thành chỉ xác nhận đã thực hiện/phân loại từng việc: Nu429, native tab/zoom200% và G6names/live vẫn NOT RUN hoặc thiếu phụ thuộc. Không thay trạng thái kiểm chưa đạt thành PASS.
