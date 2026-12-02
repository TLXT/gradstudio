# INDEX-PA02-C1 — đối chiếu thiết kế và chuẩn bị contract

02/12/2026, Lê Thái Vinh /24120157/M01/#25. HEAD trước và sau:
`2fdd9f63d97dffef3c7d9d1b58b08afbc2d1a993`, Vinh_issue; staging giữ sạch.
Đầu lượt không có thay đổi chưa commit. Không thao tác Git hoặc install.

Đã dừng tại checkpoint tài liệu vì catalogue thiếu metadata video/slideshow/
album. Chưa chuyển UI, sửa focus, seed, mock hoặc consumer. Bản React hiện tại
vẫn khác thiết kế PA02, không nhận đã hoàn tất yêu cầu toàn bộ giao diện.

## Files và dữ liệu bàn giao

Sửa docs/api/02-catalogue.md,docs/api/README.md,DESIGN.md,FRONTEND.md,
docs/handoffs/vinh.md; appendbrief.md/AI-LOG.md. Thêm
[đặc tả/bảng đối chiếu](../../../../docs/design/services-pa03.md) và thư mục
evidence này. Giữ nguyên PA02/source/client/dist/mock/deps và tài liệu peer.

Normal HTTP example hoàn chỉnh có27Photo,3Slide,3Album,9Spread/18Page,9ảnh
riêng mỗi album. Video1280×720/10s,poster1280×720; package thêmcover/eyebrow/
description, giá/quota/IDs giữ nguyên. Toànmetadata mới nằm trongcontract,
không seedJSON mới hoặc JSX data. HeroVideo nullable, nguồn/licensing ảnh
thànhphần được ghi; creator montage chưa biết đểnull, không gán tên giả.

Đã mở27trangảnhnguồn và PexelsLicense. Source/caption/alt/kíchthướcfile PA02
được đối chiếu; không claim modelrelease từng người được xác minh riêng hoặc
ảnh do studio chụp. Bản copy /shared/... mới **chưa thực hiện** ở phasecontract.

## Kiểm tra đối chiếu trình duyệt trước sửa

Lệnh thực tế: Node chạy bản audit chuẩn bị ngoài repo; bản để tái hiện tại
`node checks/pa3/vinh/index-pa02-contract/baseline-audit.mjs`. Runner dùng
Playwright/Chrome đã có ngoài repo, mockPORT0 và previewproxy riêng qua helper
P08; không thay vite config hoặc dừng server người dùng. Mở PA02file://,
PA03buildpreview bản đang có, không rebuild để tạo ảnh đối chiếu.

- 360/768/1280×850,39PNG; hero/slideshow-gói/kệ/ảnh,book1–3/dialog/note/chat/
  consultation. Cùng viewport/vùng nội dung, tọa độ cuộn khác theo chiều cao
  thật từng bản; không so bitmap khi hai thiết kế còn khác.
- Hero initial chụp trước input/click: H1focus/blackoutlinePA03 xuất hiện cả3
  widths; F5lặp lại. Chưa sửa. PA02video đo10s/1280×720, đang phát/no-preference.
- Phần sách chụp với reduced motion để ổn định trạng thái; chỉ albumTốtnghiệp
  mở/lật, haialbum còn lại đọcDOM/source. Không claim motion/quick-switch đúng.
- 0pageerrors; khôngoverflowở trạng thái ban đầu. Scope là khảo sát baseline,
  không kiểm đầy đủ thao tác/G1/G2 mới. baseline-browser.json lưufocus/positions/
  requests; pa02-structure.json lưu cấu trúc gốc để đối chiếu tài liệu.
- Hai audit đầu không hoàn tất vì chọn ảnh thuộc lượtẩn/timing animation;
  giữ baseline-first-attempt/second-attempt.json. Đổi selector/chế độchụp của
  runner, không sửa sản phẩm để ép kết quả. Motion thật vẫn phải kiểm ở phaseUI.

## Kiểm tài liệu và phạm vi

Lệnh: `python checks/pa3/vinh/index-pa02-contract/verify.py` (Pythonbundled có
Pillow đã sẵn; không thêm dependency dự án). **6nhóm đạt**, static.txt và
verification.json:

1. HEAD/branch/staging và mọi filetracked ngoài tài liệu được giao giữ nguyên,
   gồm source/asset PA02,client/dist/mock/deps/checks cũ trong snapshot407file.
2. JSONHTTP đầy đủ, khôngellipsis; IDs/giá/quota/extras cũ không đổi.
3. Tham chiếu slide→album→service/package/photo,9spread/18page/27ảnh riêng đúng;
   không tái dùng3ảnh thànhalbum giả.
4. Kích thước/bytes/hashfiles/credit; sourcevideo/poster/7ảnhthànhphần phùhợp.
5. Baseline3widths/39PNG/initialF5focus, localdoclinks/lịch sửPA02 giữ lại.
6. Prompt gốc12852ký tự, timestampViệtNamthật vàSHA256, mộtentry cho toànmessage;
   lời nhắc “Tiếp tục công việc” là message riêng ghi sau. Byte-prefix của mọi
   log/handoff trước giữ nguyên; entrytask đúng dướiPA#3. gitdiffcheck exit0.

## NOT RUN và checkpoint cần người dùng thực hiện

- New-schema HTTP/contract-check/4mode ởmock mới: NOT RUN vì **chưa viếtmock**.
  Không dùng oldmock trả3ảnh để nhận contractpresentation đã chạy. Không cần
  rebuild app trong lượt chỉ tài liệu này; preview hiện hành đã dùng khảo sát.
- Frontend,focusfix,animation/rapidpick/hướnglật/video/tab/dialog/errors/reduced
  motion,5accounts/4roles/G2/P07/P08regression sau sửa và W3CrenderedHTMLmới:
  NOT RUN. Không dùng kết quả W3C hoặc screenshotsP07/P08 để nghiệm thu UI mới.
- M02chat/Customer–Admin HTTP thật vẫn thiếu source/handler trongcheckout;
  giữ draft/error, không fakebackend. G6metadata tênnhânsự/phòng vẫn blockerP08.
  Appointments/payment/gallerypeer chưa tích hợp, không link chính tới routegiả.

Vinh tự kiểm [bảng đối chiếu](../../../../docs/design/services-pa03.md), normal
example và ảnhbaseline, commit tài liệu bằngGitHubDesktop với tên đề nghị:
`docs(api): define PA02 service presentation metadata`.
Sau khi xác nhận SHA và yêu cầu tiếp tục mới thực hiệnmock/seed/Changes, dừng
commitmock; sau mốccontract+mock mới frontend. Tin nhắn tiếp tục đơn thuần không
phải xácnhận đãcommit. Không nhận đồngđội đãreview/baselinechung/Done.
