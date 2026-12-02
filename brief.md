# Prompt thực tế — GradStudio

## PA02 — lịch sử prompt

Các prompt cũ dưới đây giữ nguyên để lưu vết PA02; không phải yêu cầu hiện hành
cho `client/` PA03. Prompt PA03 bắt đầu ở heading `## PA#3` cuối file.

```text
Đọc và tuân thủ AGENTS.md trong repository hiện tại. Thực hiện bước 5: chuẩn bị nền tảng CSS chung cho ba thành viên.

Kiểm tra tài liệu và file hiện có trước khi sửa.

Nhiệm vụ:
1. Tạo hoặc hoàn thiện css/common.css:
   - box-sizing, design tokens, typography, ảnh và container linh hoạt;
   - class chung cho nút/link dạng nút, label và input;
   - trạng thái hover, focus-visible và disabled phù hợp.
   Tuân thủ các thông số CSS trong mục 7 của AGENTS.md.
   Chưa viết bố cục riêng cho hero, chat hoặc lịch.


3. Lưu nguyên văn prompt này vào brief.md, giữ các prompt cũ.

4. Bổ sung README.md cách sử dụng class chung và thứ tự nạp CSS.

Chỉ sửa css/common.css, .gitignore, brief.md và README.md.
Chưa tạo HTML hoặc CSS riêng của từng trang.

Sau khi làm, trả lời qua chat:
- Liệt kê thay đổi và giải thích các quyết định.
- Đưa ví dụ HTML sử dụng class chung trong câu trả lời.
- Báo kiểm tra đã chạy và phần chưa kiểm tra.
- Nếu chưa có HTML, ghi rõ chưa kiểm tra responsive/W3C.
- Đề xuất checklist kiểm tra và thông điệp commit để tôi dùng trong GitHub Desktop.
```

```text
Cập nhật các file quy định về màu theo bảng màu trên
```

```text
Đọc và tuân thủ AGENTS.md. Thực hiện bước 7: dựng cấu trúc
HTML cho màn 1 — Dịch vụ và chat.

Trước khi sửa, đọc README.md, docs/pa1/PROPOSAL.md,
docs/pa1/LINK.md; xem ảnh chính màn 1 và các ảnh bổ sung trong
docs/pa1/reference/screen-1/. Kiểm tra assets/images/ hiện có.

Yêu cầu:
1. Tạo index.html ở gốc repository, đủ các phần của màn nguồn:
   header, hero, gói dịch vụ, gallery, quy trình, chat và footer.
   Đối chiếu tài liệu để xác định nội dung; nêu rõ nếu nguồn thiếu.

2. Giữ slideshow hero, dùng hero-01.avif đến hero-05.avif.
   Chuẩn bị cấu trúc HTML để triển khai bằng CSS thuần ở bước 8.
   Lượt này chưa cần hiệu ứng chuyển ảnh.

3. Dùng HTML semantic: doctype, lang="vi", UTF-8, viewport,
   một h1, heading đúng cấp, landmark phù hợp, label hiển thị
   cho input và alt phù hợp cho ảnh.

4. Nạp css/common.css và sử dụng các class chung trong README.
   Chưa tạo hoặc nạp css/services.css; chưa viết CSS inline,
   thẻ style hoặc JavaScript.

5. Thực hiện hành vi tĩnh theo mục Chuẩn bị màn 1 trong README:
   #packages, #chat, my-appointments.html và
   admin-scheduling.html. Ghi rõ chuyển sang góc nhìn Admin.
   Chat mẫu hiển thị sẵn; gửi tin nhắn thật chưa kết nối.

6. Dữ liệu viết trực tiếp trong HTML; có nội dung dài để kiểm tra
   xuống dòng. Giữ nội dung quan trọng của PA01.

7. Lưu nguyên văn prompt này vào cuối brief.md, giữ prompt cũ.

Chỉ tạo/sửa index.html và brief.md.
Không tạo trang của thành viên khác hoặc sửa CSS chung.

Sau khi làm, báo nội dung đã dựng, phần nguồn còn thiếu,
kiểm tra đã chạy và phần chưa kiểm tra.
Không tuyên bố đạt responsive hoặc W3C nếu chưa kiểm tra.
```

```text
Đọc và tuân thủ AGENTS.md. Thực hiện bước 8: hoàn thiện CSS
riêng cho màn 1 — Dịch vụ và chat.

Trước khi sửa:
- Đọc index.html, css/common.css và README.md.
- Xem ảnh chính và ảnh bổ sung màn 1 trong docs/pa1/.
- Kiểm tra các class services-* và tài nguyên đang sử dụng.

Nhiệm vụ:
1. Tạo css/services.css và nạp sau common.css trong index.html.
   Viết CSS mobile first, dùng tokens và quy ước ở mục 7 AGENTS.md.

2. Hoàn thiện header, menu, avatar, hero, gói dịch vụ, gallery,
   quy trình, các phần giới thiệu, chat, footer và điều hướng demo.
   Bám ảnh nguồn, giữ đầy đủ nội dung HTML đã có.

3. Giữ slideshow hero với năm ảnh hiện có. Sử dụng radio :checked
   và CSS để chọn ảnh, không JavaScript.
   Có trạng thái ảnh đang chọn và focus rõ ràng.
   Không làm mất khả năng thao tác radio bằng bàn phím.
   Chưa thêm tự động chuyển ảnh; ưu tiên bộ chọn ảnh hoạt động tốt.

4. Ở màn nhỏ, chat nằm trong luồng trang và không che nội dung.
   Menu, nội dung chính và liên kết luôn sử dụng được khi tắt JS.
   Skip link cần hiện rõ khi được focus.

5. Kiểm tra bố cục tại 360, 768 và 1280 px.
   Không cuộn ngang toàn trang hoặc dùng overflow-x:hidden để che lỗi.
   Ảnh giữ tỉ lệ/cắt ảnh có chủ đích; tên dài xuống dòng.
   Chữ nội dung tối thiểu 16px, vùng bấm đứng riêng tối thiểu 44px.
   Kiểm tra tương phản chữ trên từng ảnh hero.

6. Chỉ sửa cấu trúc HTML tối thiểu nếu CSS thực sự cần;
   giữ heading, label, alt, nội dung và đích liên kết.
   Không sửa common.css hoặc trang của thành viên khác.

7. Lưu nguyên văn prompt này vào cuối brief.md, giữ prompt cũ.

Chỉ tạo/sửa css/services.css, index.html và brief.md.
Không thêm dependency hoặc JavaScript.

Sau khi làm:
- Giải thích các quyết định bố cục và slideshow.
- Báo kiểm tra đã chạy, kết quả và phần chưa kiểm tra.
- Nếu không mở được trình duyệt, ghi rõ chưa kiểm tra trực quan;
  không tuyên bố đạt responsive chỉ từ việc đọc CSS.
```

```text
Tôi muốn giữ phần chat như trong prototupe, hãy chỉnh sửa lại các file cần thiết
```

```text
Tôi là người 3, phụ trách màn Lịch chụp của tôi trong repo PA02 GradStudio.

Đọc AGENTS.md, README.md, css/common.css, phần Màn 3 trong docs/pa1/PROPOSAL.md và docs/pa1/LINK.md; xem docs/pa1/03-customer-appointment.png. Đọc rubric PA02 nếu đã được đính kèm. Kiểm tra HTML, CSS và assets thực tế trước khi sửa. Nếu file mới xuất hiện, tiếp tục trên bản hiện có, không ghi đè thay đổi của người khác.

Chỉ thực hiện màn 3. Được tạo/sửa my-appointments.html, css/my-appointments.css và tài nguyên mới riêng cho trang này trong assets/ nếu cần. Giữ nguyên css/common.css, AGENTS.md, README.md, brief.md, docs/pa1/ và các trang/CSS của người khác. Chưa tổng hợp PROTOTYPE.md, AI-LOG.md hoặc bảng tự chấm. Không tự commit, push, merge, đổi nhánh hoặc cấu hình Git.

HTML5 và CSS thuần, không dependency hoặc bước build. Không dùng JavaScript, script, onclick, backend, localStorage hay CSS framework. Nội dung mẫu viết trực tiếp trong HTML. Nạp css/common.css trước css/my-appointments.css. Class riêng bắt đầu bằng appointments-. Dùng token màu, font, khoảng cách hiện có; không chép lại bộ token hoặc tự đổi mã màu chung.

Dựng gần ảnh PA#1 về bố cục và trang trí, bằng phần tử HTML thật, không dùng ảnh chụp nguyên màn hình làm giao diện. Nội dung gồm:
1. Header GradStudio, Dịch vụ, Lịch chụp của tôi, avatar và tên Linh.
2. H1 Lịch chụp của tôi và mô tả.
3. Bộ lọc Tất cả 1 / Chờ cọc 1 / Đã đặt lịch 0 / Hoàn thành 0. Dùng radio có label hiển thị và CSS để lọc, vẫn dùng được bằng bàn phím. Tất cả và Chờ cọc hiện booking mẫu; hai mục còn lại hiện thông báo danh sách trống. Không gán ARIA tabs nếu không triển khai đầy đủ tương tác tabs.
4. Lịch tuần tháng 10/2026, tuần 43, các ngày 19–25 và chọn thứ Bảy 24.
5. Timeline 09:00 bị gạch vì makeup Mai đã bận; makeup với Mai 13:00–14:00, chụp với Tuấn 14:00–16:00 tại Phòng B. Có mặt sớm 10 phút trước makeup.
6. Booking GS-1024, Tốt nghiệp Premium, makeup và 2 giờ chụp, trạng thái Đã thống nhất lịch · Chờ cọc 30%. Tổng 1.800.000đ, cọc 540.000đ, còn lại 1.260.000đ thanh toán sau buổi chụp.
7. Mục Thanh toán cọc 30% dùng details/summary có kiểu nút để mở thông tin cọc minh họa ngay trong trang. Ghi rõ chưa kết nối thanh toán. Không có nút thành công giả, không thay trạng thái hoặc số lượng booking; summary dùng được bằng Enter/Space.
8. Thẻ studio và bản đồ minh họa dựng bằng HTML/CSS hoặc SVG cục bộ. Không thêm bản đồ nhúng cần mạng hoặc địa chỉ thực chưa được cung cấp. Xem đường đi chưa kết nối phải thể hiện trung thực.

Ảnh/avatar phải nằm trong repo. Nếu có avatar dùng chung phù hợp thì dùng lại. Nếu chưa có, lấy đúng nguồn Avatar Linh trong docs/pa1/IMAGE_SOURCES.md, lưu assets/images/appointments-linh-avatar.jpg; chỉ tham chiếu file cục bộ. Nếu không tải được, báo rõ; dùng tạm avatar chữ L và ghi nhận khác biệt, không tự nhận đã dùng đúng ảnh. Không tải font ngoài.

Responsive mobile first: 360 px một cột; 768 px bố cục đủ rộng để đọc; 1280 px hai cột, lịch/timeline trái, booking và studio phải. Dùng minmax(0, ...) hoặc min-width:0 ở vùng cần co. Không fixed width cho toàn trang, không overflow-x:hidden, không !important. Dùng spacing token; nội dung và tên dài được xuống dòng. Điều hướng demo không che nội dung trên điện thoại.

HTML có lang=vi, UTF-8, viewport; một h1; heading đúng cấp, landmark phù hợp, alt; radio có label hiển thị liên kết đúng. Nội dung và chữ trên nút từ 16px, tương phản tối thiểu 4.5:1, vùng bấm nút/link đứng riêng và label lọc tối thiểu 44px; focus bàn phím rõ.

Logo/Dịch vụ dùng href="index.html"; tự đọc xem file đích đã tồn tại chưa. Không tạo index.html hoặc admin-scheduling.html giả để làm link có vẻ hoàn thành. Nếu chưa có, ghi rõ cần kiểm tra lại sau tích hợp. Link nội trang phải có id đích thật.

Sau khi làm, trả lời: file đã đổi, cách mở my-appointments.html, cách dùng bộ lọc và thông tin cọc, khác biệt so với PA#1, kiểm tra thực sự đã chạy và chưa chạy. Nếu có công cụ trình duyệt, kiểm tra 360/768/1280 với JavaScript tắt. Không ghi PASS cho W3C hoặc kiểm tra trình duyệt khi chưa chạy. Không tự tạo screenshot hoặc log giả.
```

```text
Sửa và hoàn thiện màn 3 hiện có, không dựng lại từ đầu hoặc
thay bằng một giao diện khác.

Đọc:
- AGENTS.md và README.md;
- my-appointments.html;
- css/my-appointments.css;
- css/common.css;
- css/services.css, đặc biệt cách màn 1 xử lý font tiếng Việt;
- phần Màn 3 trong docs/pa1/LINK.md và PROPOSAL.md;
- ảnh docs/pa1/03-customer-appointment.png;
- ảnh lỗi tôi đính kèm.

Mục tiêu: giao diện bám PA#1, font tiếng Việt đúng, có đủ tương tác
mô phỏng của màn 3 để kiểm thử.

PHẠM VI
Được sửa my-appointments.html, css/my-appointments.css.
Có thể tạo js/my-appointments.js để điều khiển tương tác mô phỏng.
Dùng script thường có defer, không dùng module vì trang phải mở
trực tiếp bằng file://.

Giữ nguyên common.css, AGENTS.md, trang 1, trang 2 và tài liệu nguồn.
Không tự commit, push, merge hoặc đổi nhánh.

1. ĐIỀU TRA VÀ SỬA FONT

Không kết luận mọi lỗi chữ đều do thiếu font.

Kiểm tra:
- HTML có UTF-8 và lang="vi";
- nội dung tiếng Việt có bị sai ký tự, chèn khoảng trắng hoặc
  tách chữ/dấu qua nhiều span hay không;
- font-family thực tế và font fallback;
- letter-spacing, word-spacing, line-height;
- font-size, font-weight và CSS ghi đè.

Màn 1 đã ghi nhận Georgia bị trộn glyph fallback tiếng Việt.
Đối chiếu cách sửa trong css/services.css.
Nếu màn 3 gặp cùng nguyên nhân, ưu tiên Times New Roman cho
tiêu đề và giờ trong phạm vi appointments-, giữ font hệ thống
cho nội dung. Không đổi token font chung của cả nhóm.

Kiểm tra trực quan các chuỗi:
"Lịch chụp của tôi"
"Chụp ảnh tốt nghiệp"
"Tháng 10, 2026"
"Nguyễn Thùy Linh"
"Đã thống nhất lịch"
"13:00–14:00"

Chữ và dấu phải liền mạch, không bị tách, lệch hoặc cắt.
Không sửa bằng cách biến chữ thành ảnh.

2. HOÀN THIỆN GIAO DIỆN

Đối chiếu ảnh PA#1 và giữ đủ:
- header GradStudio, điều hướng, avatar và tên Linh;
- tiêu đề và mô tả;
- bộ lọc trạng thái;
- lịch tuần và timeline;
- thẻ booking;
- thông tin tiền;
- phần thanh toán;
- thẻ studio và bản đồ minh họa.

Kiểm tra toàn trang trước khi kết luận phần nào bị thiếu;
ảnh lỗi của tôi chỉ chụp một vị trí cuộn.

Tinh chỉnh:
- thứ bậc kích thước chữ, độ đậm và khoảng cách;
- đường viền thẻ nhẹ và đồng nhất;
- bộ lọc có trạng thái được chọn rõ ràng, không để tất cả mục
  giống nhau hoặc gạch chân như đang cùng được chọn;
- các dòng nhãn và giá trị trong booking căn chỉnh ổn định;
- trạng thái booking có kiểu badge gọn, xuống dòng đẹp khi hẹp;
- giữ bảng màu và spacing token của common.css.

Các dòng giải thích kỹ thuật như "Thông tin minh họa",
"chưa kết nối" không được rải thành các đoạn lớn ngoài bố cục.
Đưa thông báo mô phỏng ngắn gọn vào phần thanh toán phù hợp.
Không thay một chức năng bằng một đoạn văn mô tả rồi coi là xong.

3. KHÔI PHỤC ĐỦ LUỒNG MÔ PHỎNG THANH TOÁN

Toàn bộ nội dung chính phải được viết sẵn trong HTML.
JavaScript chỉ điều khiển tương tác và trạng thái của các phần
đã có; không dựng toàn trang bằng innerHTML, không điều hướng
bằng JavaScript, không gọi backend hoặc thanh toán thật.

Trạng thái ban đầu:
- một booking GS-1024;
- Chờ cọc 30%;
- Tất cả 1, Chờ cọc 1, Đã đặt lịch 0, Hoàn thành 0;
- tổng 1.800.000đ, cọc 540.000đ;
- còn lại 1.260.000đ thanh toán sau buổi chụp.

Khi bấm Thanh toán cọc 30%:
- mở hộp Mô phỏng thanh toán trên chính màn 3;
- hiển thị GS-1024, tên gói và khoản cọc 540.000đ;
- có hai lựa chọn Hủy và Thanh toán thành công;
- ghi rõ đây là mô phỏng, không phát sinh giao dịch thật.

Ưu tiên dialog HTML nguyên bản cho hộp thoại.
Có tên truy cập, focus hợp lý, dùng được bằng bàn phím;
đóng bằng Hủy hoặc Escape và trả focus về nút mở.

Nhánh Hủy:
- đóng hộp;
- booking và số lượng các bộ lọc không đổi;
- có thể mở lại để thử tiếp.

Nhánh Thanh toán thành công:
- đóng hộp;
- chuyển booking sang Đã đặt lịch trong demo;
- đánh dấu cọc 540.000đ đã thanh toán trong demo;
- Chờ cọc giảm về 0, Đã đặt lịch tăng lên 1;
- Tất cả vẫn là 1, Hoàn thành vẫn là 0;
- thay thao tác trả cọc bằng thông tin đã cọc và nhắc đến
  lúc 13:00 để makeup;
- giữ nguyên khoản còn lại 1.260.000đ;
- không tạo thêm booking và không cho trả cọc lặp lại.

Chỉ đổi trạng thái sau khi người xem chọn thành công.
Bấm mở hộp hoặc đóng hộp không được tự đánh dấu đã thanh toán.

4. BỘ LỌC VÀ ĐẶT LẠI DEMO

Bộ lọc phải hoạt động theo trạng thái hiện tại:
- Tất cả: hiện booking;
- Chờ cọc: hiện booking khi chưa cọc, trống sau khi đã cọc;
- Đã đặt lịch: trống trước cọc, hiện booking sau mô phỏng thành công;
- Hoàn thành: vẫn trống.

Mục trống hiện "Chưa có lịch chụp nào ở mục này."
Đổi bộ lọc không làm thay đổi trạng thái booking.

Đặt lại demo:
- đóng phần thanh toán nếu đang mở;
- khôi phục booking về Chờ cọc;
- khôi phục các số lượng ban đầu;
- chọn lại Tất cả;
- cho phép thử lại cả nhánh Hủy và Thành công.

Dữ liệu demo trong bộ nhớ là đủ, không cần lưu tài khoản,
localStorage hoặc đồng bộ với backend.

5. BẢN KHÔNG JAVASCRIPT VẪN PHẢI ĐẠT PA02

Khi tắt JavaScript và reload:
- toàn bộ thông tin lịch, timeline, booking, giá, cọc và studio
  vẫn hiện bằng HTML;
- các liên kết liên trang vẫn là href tương đối;
- bộ lọc HTML/CSS hiện có vẫn hoạt động nếu đã triển khai;
- phần thông tin cọc vẫn tiếp cận được bằng HTML nguyên bản;
- thao tác mô phỏng cần JavaScript phải có phương án thay thế
  hoặc trạng thái giải thích phù hợp, không để nút bấm im lặng;
- không để lớp phủ, dialog hoặc trạng thái loading che trang.

Đây là bổ sung tương tác tùy chọn; không để trang phụ thuộc
JavaScript mới có nội dung hoặc điều hướng.

6. DỮ LIỆU VÀ PHẠM VI NGHIỆP VỤ

Giữ:
- ngày 24/10/2026;
- makeup với Mai 13:00–14:00;
- chụp với Tuấn 14:00–16:00 tại Phòng B;
- có mặt sớm 10 phút trước makeup;
- gói Tốt nghiệp Premium.

Xem đường đi và menu tài khoản chưa có chức năng thật trong
PA#1 thì ghi nhận đúng phạm vi; không tự thêm địa chỉ, đăng nhập
hoặc nghiệp vụ mới để làm giao diện có vẻ nhiều chức năng hơn.

7. RESPONSIVE VÀ KIỂM TRA

Kiểm tra 360, 768, 1280px:
- không cuộn ngang, cắt chữ hoặc chồng thành phần;
- popup không vượt màn hình, nội dung dài cuộn được;
- vùng bấm tối thiểu 44px;
- chữ nội dung từ 16px, tương phản tối thiểu 4.5:1;
- focus rõ và không bị che;
- không dùng overflow-x:hidden hoặc !important để che lỗi.

Kiểm tra cả JavaScript bật và tắt.
Chạy các ca Hủy, Thành công, lọc và Đặt lại demo.
Kiểm tra HTML bằng W3C nếu có khả năng truy cập công cụ.

Sau khi sửa, báo:
- nguyên nhân font đã xác minh và cách sửa;
- file thay đổi;
- các tương tác đã hoàn thiện;
- bảng ca kiểm thử với kết quả thật;
- khác biệt với PA#1 và mục cần cập nhật trong PROTOTYPE.md.
Chưa chạy kiểm tra nào thì ghi NOT RUN.
```

```text
Tôi đổi định hướng thiết kế màn 3. Dùng [$ui-ux-pro-max](C:\Users\tranl\\.codex\skills\ui-ux-pro-max\SKILL.md) \
\
Repo GradStudio ban đầu chỉ tham khảo CHỨC NĂNG và nghiệp vụ.\
Giao diện phải được thiết kế mới, không sao chép bố cục, màu sắc\
hoặc cách trang trí của bản mẫu.\
\
Đọc DESIGN.md mới ở gốc repo và triển khai theo đặc tả đó.\
Đọc AGENTS.md, README.md và code hiện có để giữ đúng yêu cầu kỹ thuật.\
Yêu cầu thiết kế mới này thay phần giữ giao diện cũ cho riêng màn 3.\
\
Viết lại hoàn toàn:\
\- my-appointments.html;\
\- css/my-appointments.css;\
\- js/my-appointments.js nếu cần cho tương tác;\
\- tài nguyên riêng cần thiết theo mục 12 của DESIGN.md.\
\
Dựng bố cục mới: hero kiểu nhật ký ảnh phim, bộ lọc và ngày,\
vé hẹn ngang, nhật ký buổi chụp, góc chuẩn bị, ảnh Polaroid và FAQ.\
Không chỉ đổi màu trên bố cục hiện tại.\
\
Hoàn thiện các tương tác I01–I09, đúng trạng thái và dữ liệu mẫu\
trong DESIGN.md. Dùng bảng nghiệm thu A01–A15 để kiểm tra.\
\
Giữ nội dung chính được viết sẵn bằng HTML. JavaScript chỉ nâng cấp\
tương tác; tắt JavaScript vẫn đọc đủ lịch, tiền, ảnh, thông tin cọc\
và sử dụng được điều hướng tương đối.\
\
Scope CSS và token trong appointments-page để không ảnh hưởng\
trang khác. Không sửa common.css, trang/CSS của người 1, người 2\
hoặc tự thay quy tắc toàn nhóm.\
\
Kiểm tra font tiếng Việt, responsive 360/768/1280, bàn phím,\
dialog, bộ lọc, Hủy/Thành công, in phiếu và Đặt lại demo.\
Kiểm tra cả khi JavaScript bật và tắt.\
\
Không tự commit, push, merge hoặc đổi nhánh.\
Báo file thay đổi, kết quả kiểm tra thật và phần chưa kiểm tra.\
Không ghi PASS hoặc tạo minh chứng giả.
```

```text
Đầu tiên hãy di chuyển file my-appointments từ Downloads về repo, tạo folder nếu cần thiết. Dựa vào file này hãy tạo ra file DESIGN cho những phần chung. Loại bỏ các quy ước cũ liên quan đến protoype cũ ở trong toàn bộ repo, xóa file index.html và css liên quan vì không còn sử dụng prototype cũ nữa
```

```text
Đây là màn hình 2 mà tôi cần bạn dựng lại. Hãy đọc [AGENTS.md](AGENTS.md) trước để biết quy tắc. Tạo một file html mới nối với endpoint admin-scheduling.html.&#x20;



Yêu cầu:&#x20;

- Leftbar cần tái tạo lại searchbar để tìm kiếm khách hàng theo tên. Có 4 trạng thái cho một cuộc hội thoại là "Chưa trả lời", "Đang tư vấn" và "Đã xác nhận". Và có các button hỗ trợ việc lọc theo các trạng thái của cuộc hội thoại này.
- Ở giữa là màn hình chat chưa cuộc hội thoại chung. Ảnh thứ 2 tôi gửi ngay sau là khi scroll xuống dưới hẳn, là một functional booking setting. Tôi muốn bạn bưng phần booking này xuống góc dưới bên trái, để phần giữa màn hình dedicated to chat messages.&#x20;
- Rightbar bên trên sẽ bao gồm Lịch nhân sự, cũng như một đoạn gợi ý giờ trống để hỗ trợ booking cho khách hàng. Bên dưới là một fully functional booking setting như đã đề cập bên trên.&#x20;
- Hãy chỉ tạo 1 file html, đồng thời hỗ trợ việc chat, lựa chọn lịch booking, thay đổi trạng thái sau khi đồng ý hoặc từ chối lịch.
- Sau khi hoàn thành, hãy viết lại đoạn prompt này vào hần dưới của [brief.md](brief.md) , không xóa phần đã có sẵn
```

```text
Giữ HTML/CSS thuần, chỉ dựng bản tĩnh
```

```text
Continue
```

```text
Cho phép javascript. Leftbar, màn hình giữa và rightbar sử dụng 3 scrollbar khác nhau. Thanh trạng thái hội thoại nằm trên cùng một dòng và sẽ có dropbox để chọn trạng thái khác. div chứa lịch đã thống nhất (bên leftbar) là không cần thiết, và div đó nên được coi là trạng thái khác của div booking mới (bên rightbar). Tăng phần không gian cho chat
```

```text
Giảm padding ở một box chọn hội thoại. Hỗ trợ đổi sang các cuộc hội thoại khác nữa. Cụm div chứa hội thoại và phần lọc sẽ giữ cố định, không chạy theo scroll bar. Với một box chọn hội thoại:&#x20;

- Tên người dùng hiển thị ngay trên ngang hàng với top của avatar.
- Bên dưới chứa đoạn chat và thời gian cùng nằm trên một hàng, cắt bớt đoạn chat (để ...) để phù hợp với width của box, không bị xuống dòng.&#x20;
- Height của box fit với height của avatar, padding 1px.

Phần lịch chỉ hiển thị xem khoảng thời gian đó đã có booking hay chưa, bỏ luôn cột tài nguyên. Đồng thời thu nhỏ để upper half của right bar sẽ chứa lịch, còn lowerhalf sẽ chứa bảng booking setting. Bỏ gợi ý khung giờ chụp. Cố định upper half (không chạy theo scrollbar). Lowerhalf sài scrollbar của riêng nó
```

```text
10px như chỉnh sửa trực tiếp hiện tại
```

```text
Remove the three choices on the top of the page ("Hội thoại", "Booking", "Lịch booking")
```

```text
Check conflict giữa các file docs khi merge với main
```

```text
Hãy resolve theo gợi ý
```

```text
Nó chỉ bị xung đợt docs thôi đúng chứ
```

```text
Đọc DESIGN.md phiên bản 1.1, đặc biệt mục 3.1.

Bổ sung góc studio tương tác vào màn 3:
- dây treo ảnh và kẹp gỗ;
- Polaroid đung đưa, kéo/thả, rơi xuống bàn và treo lại;
- máy ảnh hoài niệm có nút chụp, ống kính và khe nhả ảnh;
- nhấn chụp tạo hiệu ứng Polaroid trượt ra từ ảnh minh họa cục bộ;
- đạo cụ softbox/cuộn phim và điều khiển sắp lại góc studio.

Triển khai I10–I14 và kiểm tra A16–A21.
Dựng thành phần HTML/CSS/SVG có tương tác thật,
không thay bằng emoji hoặc ảnh nền giả.

Giữ các chức năng lịch, thanh toán và bộ lọc đã làm.
Kiểm tra bản hiện có trước khi sửa; không viết đè phần đã đúng.
```

```text
Đọc DESIGN.md bản 1.2 và cập nhật riêng góc studio.

Bỏ các nút chữ điều khiển hiệu ứng. Đồ vật tự là mục tiêu bấm:
ảnh treo → rơi/treo lại; máy ảnh → nhả Polaroid;
ảnh vừa nhả → lật; cuộn phim → sắp lại cảnh.

Không tự chạy hiệu ứng lúc đầu hoặc hiển thị hướng dẫn bật mí.
Giữ khả năng dùng bàn phím và tên truy cập của đồ vật.
Giữ nguyên phần lịch, bộ lọc và thanh toán đã làm.
```

```text
Hay cho cái máy ảnh chụp hình rồi sau đó mới treo lên được nếu có quá nhiều ảnh thì bây giờ tạo một cái khung chứa ảnh ở dưới chỉ trewo tối đa được ba ảnh à m,à các ảnh vẫn tương tác đâye nhau đồ được nha thêm trọng lực cho các ảnh để không nếu không treo thì nó sẽ rơi xuống đất
```

```text
Mạc dù tôi nắm ở góc nhưng ảnh vẫn cứ nằm ngang nè
```

```text
Dựng màn 1 GradStudio theo phong cách nhật ký ảnh phim, dùng DESIGN.md chung
và đặc tả docs/design/services.md. Chốt bố cục đã duyệt thành index.html,
css/services.css và js/services.js. Dùng đường dẫn tương đối, mở trực tiếp
từ thư mục. Dọn các bản preview sau khi xác nhận trang chính chạy đúng.

- Nạp Merriweather và Be Vietnam Pro từ font chung kèm giấy phép OFL.
- Đặt thanh điều hướng và hero trong khung mở đầu cao ít nhất một viewport.
  Dùng video ảnh GradStudio cục bộ với poster, nút tạm dừng và khung tĩnh
  khi tắt JS hoặc giảm chuyển động. Chỉ phát trong vùng nhìn thấy.
- Giữ thứ tự ảnh xem nhanh, ba gói chụp, album đầy đủ, rồi tư vấn. Trên
  desktop đặt slideshow bên cạnh các thẻ gói. Ba thẻ cùng kích cỡ và giữ
  nội dung, giá tham khảo đã chốt. Nút Xem gói chụp trên điện thoại đến
  thẳng ba thẻ gói. Căn giữa tiêu đề gói và thư viện, cỡ chữ 36–64 px.
- Slideshow đổi cặp Polaroid theo chủ đề, có thumbnail và nút trước/sau.
  Ảnh nhỏ lật để xem gợi ý phong cách và có nút tư vấn theo đúng chủ đề.
  Nút Xem bộ ảnh mở album tương ứng. Bỏ phần sổ ý tưởng đã thử.
- Kệ có ba album bìa cứng. Giữ thứ tự khi chọn, đóng hoặc đổi album, mở
  tại chỗ và giữ lượt đang xem nếu chọn lại cùng album. Lượt đầu mở bìa
  180° quanh gáy, trang ảnh đầu nằm yên. Khi lật tiếp, Trang sau từ phải
  sang trái và Trang trước chiều ngược lại. Cụm điều khiển ở giữa dưới
  sách, chừa chỗ cho chat trên điện thoại. Giữ hai trang cân nhau và
  tỉ lệ ảnh. Xem ảnh lớn, đóng bằng Escape và trả focus về ảnh.
  Trên điện thoại, hai bìa còn lại chia đều hai cột khi mở một album.
  Ẩn dòng Mở album trên bìa và giữ toàn bộ bìa bấm được.
  Giữ chiều cao khung sách và vị trí cụm điều khiển ổn định khi lật trang.
- Đặt Chat với studio màu xanh rêu, in đậm trong thanh điều hướng. Khi
  thu gọn, nút chat nổi chỉ hiện biểu tượng. Các CTA mở cùng hội thoại
  của Linh, giữ ngữ cảnh gói và tin nhắn thử trong lần xem trang.
- Giữ bố cục gọn theo các phản hồi: bỏ nhãn và ghi chú thừa, bỏ link
  tư vấn dưới album Tốt nghiệp, đưa khối tiếp tục câu chuyện xuống dưới
  điều hướng ở chân trang. Màn Admin và Lịch chụp đang chờ tích hợp.
- Giữ ảnh, video, poster, nguồn ảnh và font đã thêm. Kiểm tra bản chính
  ở 360, 768 và 1280 px với JS bật/tắt, lưu minh chứng của index.html.
```

```text
đồng ý, như vậy cho 2 tin nhắn mẫu ở cuối trang này đi

trên 390px tôi muốn kích thước hộp giảm lại so với ban đầu.

scale lại các thành phần thuộc khung chat

kiểm tra lại checklist những phần liên quan màn 1 đã hoàn thành chưa

giải thích kĩ hơn vấn đề

brief yêu cầu thao tác gửi tin ở PA#2 phải được vô hiệu hóa.

thực hiện yêu cầu này

xóa hết mấy ảnh trong archive PA01

```

```text
Chấm điểm thử và đưa ra màn hình chỗ nào trừ nêu rõ lí do trừ điểm
```

```text
Tự động fix tất cả để điểm trên 95
```

```text
[https://github.com/thVinhne/pa02-responsive-prototype.git](https://github.com/thVinhne/pa02-responsive-prototype.git) Đọc lại  Git tôi cần chia lại AI-LOG theo của từng người riêng ra
```

```text
Ý là viết cả 3 vào AI-LOG.md mà chia ra thành nhiều mục á chứ không phải tách ra thành ba file md
```

```text
Lỗi định dạnh nè mấy cái này phải cùng cấp chứ ở dưới còn có không xuống hàng check lại AI-LOG sửa tất cả lỗi định dạng
```

```text
: đừng dùng - dài
```

```text
Sửa lại lên 100/100
```

```text
2. **Hai link tài liệu bị hỏng.** `README.md` dòng 35 và `AI-LOG.md` dòng 232 cùng trỏ tới `docs/history/pre-redesign/README.md`, tệp đã bị bỏ khỏi ZIP. Sửa link tới vị trí thật của minh chứng hoặc bỏ link nếu đã dọn thư mục cũ. README.md · AI-LOG.md
3. **Bản cuối chưa được commit.** ZIP đã chứa code, ảnh mới và báo cáo, còn `HEAD` vẫn ở `7e9a8ec`. `SELF_ASSESSMENT_REPORT.md` cũng chưa được Git theo dõi. Commit bản cuối rồi nén lại để lịch sử Git khớp với bài nộp.
```

```text
1. Đọc tài liệu và kiểm tra trạng thái

Trước khi sửa bất kỳ file nào:

Đọc AGENTS.md, DESIGN.md, README.md, PROTOTYPE.md.

Đọc các đặc tả trong docs/design/ tương ứng với từng màn hình.

Đọc brief.md và AI-LOG.md để hiểu lịch sử thay đổi, nhưng không thực thi các prompt cũ đã hết hiệu lực.

Đọc SELF_ASSESSMENT_REPORT.md và đối chiếu các nhận định với code, minh chứng hiện có.

Kiểm tra HTML, CSS, JavaScript thực tế của cả ba màn.

Kiểm tra git status và git diff để không ghi đè công việc chưa commit.

Ưu tiên yêu cầu hiện hành, AGENTS.md, DESIGN.md và đặc tả trang. Không tự ý thay đổi thiết kế chung hoặc khôi phục giao diện cũ.

Trước khi triển khai, xác định nguyên nhân và phạm vi file cần sửa cho từng vấn đề dưới đây.

2. Các vấn đề cần giải quyết

Vấn đề 1 — Trang Admin và nút Tạo booking

Kiểm tra admin-scheduling.html và JavaScript liên quan.

Hiện tại nút Tạo booking có thể bị khóa khi tắt JavaScript, trong khi bản HTML tĩnh vẫn cần thể hiện trạng thái nghiệp vụ đã xác nhận.

Yêu cầu:

Khi tắt JavaScript, nội dung chính, hội thoại và trạng thái booking mẫu vẫn phải đọc được.

Hiển thị rõ lịch đã thống nhất: makeup với Mai 13:00–14:00, chụp với Tuấn 14:00–16:00 tại Phòng B.

Trạng thái mẫu phải nhất quán với booking GS-1024 và luồng Chờ cọc.

Không tạo nút giả có vẻ hoạt động khi thực tế không có handler.

Khi bật JavaScript, nút Tạo booking chỉ khả dụng sau khi hoàn thành các bước xác nhận cần thiết.

Tránh tạo booking trùng khi người dùng thao tác nhiều lần.

Không làm mất dữ liệu hoặc luồng demo hiện có.

Phân biệt rõ trạng thái minh họa tĩnh với hành động tạo booking tương tác.

Vấn đề 2 — Điều khiển demo và thanh toán cọc

Kiểm tra các điều khiển demo trên màn Admin và màn Lịch chụp.

Yêu cầu:

Màn Admin có cơ chế chọn dữ liệu mẫu 1/2/3, gửi tin và mô phỏng phản hồi theo đặc tả.

Các điều khiển có nhãn rõ, trạng thái nhất quán và sử dụng được bằng bàn phím.

Màn Lịch chụp thể hiện rõ các trạng thái Chờ cọc và Đã đặt lịch.

Có điều khiển Thanh toán cọc 30% với chú thích rõ đây là thanh toán mô phỏng.

Xác nhận thanh toán mô phỏng chuyển trạng thái từ Chờ cọc sang Đã đặt lịch.

Hủy hoặc nhấn Escape không được tự chuyển trạng thái thanh toán.

Không giả lập giao dịch thật hoặc đồng bộ giữa các trang nếu không có backend.

Khi tắt JavaScript, thông tin giá, tiền cọc và trạng thái ban đầu vẫn đọc được.

Không thay đổi các giá trị mẫu đã thống nhất trong AGENTS.md.

Vấn đề 3 — Cuộn độc lập trong màn Admin

Kiểm tra bố cục Admin tại 360, 768 và 1280 CSS px.

Mục tiêu là bảo đảm vùng chat và vùng form bên phải có khả năng cuộn độc lập trong bố cục phù hợp, đồng thời trang vẫn có thể cuộn bình thường để đọc nội dung.

Yêu cầu:

Ở desktop, các vùng nội dung dài có thể cuộn trong khung riêng khi chiều cao viewport bị giới hạn.

Không khóa cuộn toàn trang.

Không tạo vùng cuộn lồng nhau không cần thiết ở mobile.

Không cắt mất nội dung, nút hoặc focus.

Không dùng overflow-x: hidden để che lỗi bố cục.

Kiểm tra với nội dung dài và zoom 200%.

Ưu tiên CSS đơn giản, dễ bảo trì.

Nếu đặc tả hiện hành yêu cầu cách cuộn khác ở một breakpoint, hãy giải thích và tuân thủ đặc tả đó.

Vấn đề 4 — Lịch tài nguyên và dữ liệu Admin

Kiểm tra sự nhất quán giữa lịch tài nguyên, hội thoại và booking.

Dữ liệu mẫu bắt buộc:

Linh yêu cầu 09:00 ngày 24/10/2026.

Mai bận 08:00–12:00.

Makeup được thống nhất 13:00–14:00.

Chụp với Tuấn 14:00–16:00 tại Phòng B.

Booking GS-1024.

Tổng giá 1.800.000đ.

Cọc 30% là 540.000đ.

Còn lại 1.260.000đ.

Yêu cầu:

Bảng lịch hiển thị rõ tài nguyên, khung giờ bận và khung giờ được đề xuất.

Phân biệt yêu cầu ban đầu, đề xuất và lịch đã xác nhận.

Không để bảng lịch mâu thuẫn với hội thoại.

Nếu có phương án giữ ngay tại bảng, chỉ triển khai khi phù hợp đặc tả và phạm vi prototype.

Không tự tạo backend hoặc cơ chế kiểm tra tài nguyên thật.

Kiểm tra riêng các mốc thời gian trong hội thoại để không trình bày nhầm tin nhắn cũ thành trạng thái hiện tại.

Vấn đề 5 — Hồ sơ nộp và minh chứng

Kiểm tra toàn bộ hồ sơ trước khi đóng ZIP.

Đối chiếu ba báo cáo W3C với SHA-256 của ba file HTML hiện tại.

Nếu HTML thay đổi, phải chạy lại W3C Nu validator và cập nhật báo cáo tương ứng.

Không dùng kết quả validator cũ để khẳng định HTML mới đã đạt.

Kiểm tra các file minh chứng trong screenshots/ và checks/.

Kiểm tra các đường dẫn tương đối, assets, font, ảnh, video và giấy phép.

Rà SELF_ASSESSMENT_REPORT.md, đối chiếu từng tiêu chí với bằng chứng thực tế.

Không tự động giữ mức 100/100 nếu bằng chứng không đủ.

Nếu cần sửa báo cáo tự chấm, chỉ sửa theo kết quả kiểm chứng.

Không tự tạo kết quả kiểm tra, ảnh chụp hoặc log giả.

Nếu không có công cụ kiểm tra, ghi NOT RUN và nêu cách kiểm tra thủ công.

Kiểm tra ZIP cuối cùng có đủ source, assets, tài liệu và minh chứng cần thiết. Không đưa file tạm, thư mục không liên quan hoặc .git vào ZIP.

3. Quy trình thực hiện bắt buộc

Thực hiện lần lượt vấn đề 1 → 2 → 3 → 4 → 5.

Sau MỖI vấn đề:

Phân tích nguyên nhân dựa trên code thực tế.

Chỉ sửa những file cần thiết.

Kiểm tra lại chức năng vừa sửa.

Kiểm tra ảnh hưởng đến các màn liên quan.

Cập nhật brief.md và AI-LOG.md ngay trong lượt đó.

Báo cáo kết quả trước khi chuyển sang vấn đề tiếp theo.

Nếu một vấn đề phụ thuộc vào vấn đề khác, được phép xử lý cùng một lượt nhưng phải ghi rõ lý do và kết quả từng phần.

Không tự ý mở rộng phạm vi sang những chức năng không được yêu cầu.

4. Quy tắc cập nhật brief.md

Sau mỗi lượt sửa:

Lưu NGUYÊN VĂN prompt thực tế tôi đã gửi, không viết lại thành một prompt khác.

Chỉ lưu prompt một lần nếu nhiều vấn đề cùng sử dụng prompt này.

Nếu lượt sau có prompt bổ sung từ tôi, lưu nguyên văn prompt bổ sung đó.

Giữ nguyên các prompt cũ và thứ tự lịch sử.

Ghi rõ ngày, phạm vi và mục đích của lượt làm việc.

Không ghi phần mô tả do AI tự tạo thành prompt của người dùng.

Không xóa hoặc chỉnh sửa lịch sử cũ chỉ để làm tài liệu trông nhất quán hơn.

5. Quy tắc cập nhật AI-LOG.md

Sau mỗi vấn đề, thêm một mục nhật ký theo cấu trúc đang dùng:

Tool: Công cụ thực sự sử dụng.

Asked for: Yêu cầu thực tế của người dùng.

Kept: Những đề xuất hoặc phần triển khai được giữ.

Changed: Những thay đổi đã thực hiện, lý do và file liên quan.

Rejected: Những đề xuất bị từ chối, không áp dụng hoặc phương án đã cân nhắc nhưng không chọn.

Bổ sung kết quả kiểm tra thực tế trong Changed hoặc mục kiểm tra tương ứng.

Phải phân biệt:

PASS: Đã chạy và đạt.

FAIL: Đã chạy và phát hiện lỗi.

NOT RUN: Chưa chạy hoặc không có môi trường kiểm tra.

Không tự suy diễn quyết định của người dùng.
Không ghi rằng người dùng đã chỉnh sửa thủ công nếu không có bằng chứng.
Không bịa số liệu, ảnh chụp, kết quả validator hoặc quyết định bị từ chối.

Giữ đúng thành viên phụ trách theo README.md và AI-LOG.md. Nếu thay đổi thuộc công việc tích hợp chung, ghi nhận là lượt tích hợp chung thay vì tự gán công việc cho một người không có căn cứ.

6. Quy tắc kiểm tra chất lượng

Sau các thay đổi liên quan đến giao diện, kiểm tra:

360, 768 và 1280 CSS px.

Zoom 200%.

JavaScript bật và tắt.

Điều hướng bằng bàn phím.

Focus, Escape và dialog.

Nội dung dài, ảnh, font tiếng Việt.

Không cuộn ngang toàn trang.

Không có nút chết.

Không làm mất nội dung chính khi tắt JavaScript.

Các trang mở trực tiếp bằng file://.

HTML semantic và tính hợp lệ của các liên kết.

W3C Nu khi HTML có thay đổi.

Chỉ đánh dấu PASS khi đã thực sự chạy kiểm tra. Nếu không thể mở trình duyệt hoặc dùng validator, ghi NOT RUN.

Không dùng ảnh chụp cũ để chứng minh kết quả của code mới.

7. Giới hạn công nghệ và Git

Tuân thủ AGENTS.md và DESIGN.md:

HTML5, CSS thuần và JavaScript nhỏ cho tương tác mô phỏng.

Không React, Vue, framework hoặc dependency mới.

Không backend hoặc thanh toán thật.

Không fetch dữ liệu từ dịch vụ bên ngoài.

Không render lại toàn trang bằng JavaScript.

Không phá vỡ chế độ mở trực tiếp bằng file://.

Không sửa thiết kế chung khi không cần thiết.

Không ghi đè thay đổi của thành viên khác.

Không tự commit, push, merge, đổi nhánh, reset hoặc sửa cấu hình Git.

Không xóa lịch sử hoặc tài liệu cũ nếu chưa được yêu cầu.

8. Báo cáo kết quả

Sau mỗi vấn đề, báo cáo ngắn gọn:

Nguyên nhân được xác định.

Các file đã sửa.

Thay đổi chính và lý do.

Kiểm tra PASS / FAIL / NOT RUN.

Đã cập nhật brief.md và AI-LOG.md như thế nào.

Rủi ro hoặc vấn đề còn lại.

Sau khi xử lý toàn bộ, cung cấp:

Checklist 5 vấn đề: hoàn thành / chưa hoàn thành.

Danh sách file thay đổi.

Danh sách kiểm tra đã chạy và chưa chạy.

Những điểm còn cần người dùng kiểm tra thủ công.

Đề xuất tên commit để tôi thực hiện bằng GitHub Desktop.

Tình trạng sẵn sàng nộp bài.

Ưu tiên tính chính xác, khả năng kiểm chứng và bảo toàn lịch sử hơn việc cố gắng báo cáo tất cả đều hoàn thành.

Bắt đầu bằng việc kiểm tra repository và phân tích vấn đề 1. Chỉ triển khai những thay đổi đã có căn cứ từ code và tài liệu thực tế.
```

```text
Dùng ba mẫu tin soạn sẵn
```

```text
Tiếp tục dự án PA02 GradStudio theo context hội thoại trước. Đọc AGENTS.md, DESIGN.md và code hiện tại. Chỉ tập trung sửa 3 vấn đề sau:

1. **Trạng thái Admin và Tạo booking:**
   - Khi bật JS, nút Tạo booking đã hoạt động nhưng trạng thái vẫn ghi "Đã xác nhận" thay vì "Đã chốt lịch". Sửa đúng theo brief.
   - Khi tắt JS, không được ẩn toàn bộ form và nút Tạo booking hoặc bỏ qua bước tạo booking để chuyển thẳng sang Chờ cọc 30%.
   - Đảm bảo luồng nghiệp vụ và trạng thái nhất quán khi bật/tắt JS. Không tạo nút giả hoặc hành động gây hiểu nhầm.
2. **Điều khiển demo và thanh toán:**
   - Giữ nguyên các chức năng Admin đang hoạt động như Màn 1/2/3, phản hồi của Linh và nút Gửi.
   - Theo brief, nút Gửi tin ở màn khách và Thanh toán cọc 30% phải ở trạng thái disabled, kèm ghi chú rõ ràng.
   - Hiện tại nút thanh toán vẫn bấm được và chuyển sang Đã đặt lịch. Hãy vô hiệu hóa đúng nghĩa, không chỉ thêm ghi chú.
3. **Cuộn màn Admin:**
   - Ở 1280 × 900, khung chat và booking vẫn phải cuộn bên trong mới đọc hết.
   - Điều chỉnh để cả hai vùng đọc được bằng cách cuộn trang ở mọi độ rộng, tương tự cách đã sửa tại 360 và 768 px.
   - Không tạo vùng cuộn lồng nhau, không cắt nội dung hoặc làm hỏng responsive.

**Yêu cầu thực hiện:**

- Ưu tiên sửa tối thiểu, không thiết kế lại giao diện hoặc làm hỏng chức năng đã đạt.
- Kiểm tra tại 360, 768, 1280 px với JS bật/tắt, đặc biệt 1280 × 900.
- Sau khi sửa, cập nhật `brief.md` (lưu nguyên văn prompt này một lần) và `AI-LOG.md` (ghi thay đổi, lý do, kết quả kiểm tra thực tế).
- Không bịa kết quả kiểm tra; chưa chạy thì ghi NOT RUN.
- Không tự commit hoặc push.
- Cuối cùng báo ngắn gọn các file đã sửa, kết quả kiểm tra và vấn đề còn tồn tại.
```

```text
Bỏ qua vấn đề 3
```

```text
Là sao
```

## PA#3

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 22:17 ICT (UTC+7)

```text
Hãy lên plan chi tiết những việc, những yêu cầu cần thực hiện để hoàn thành issue này của tôi. Hãy bắt đầu ghi brief.md cho phiên làm việc của tôi bắt đầu từ prompt này.
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 22:20 ICT (UTC+7)

```text
Xuất plan này ra một file .md cùng checklist chi tiết
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 22:33 ICT (UTC+7)

```text
Hãy thực hiện điều đó và nếu có việc cần tôi chốt, hãy phải hồi lại
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 22:43 ICT (UTC+7)

```text
Note vào trong [03-chat.md](docs/api/03-chat.md) những yêu cầu cần Vinh xem lại và chốt. Sau đó, tiến hành việc kế tiếp
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 22:49 ICT (UTC+7)

```text
Tương tự thêm checklist cho Tân và Vinh cần chốt trong [04-schedule.md](docs/api/04-schedule.md). Rồi tiến hành việc kế tiếp 
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 23:02 ICT (UTC+7)

```text
Hãy để lại checklist việc cần check trong [05-bookings.md](docs/api/05-bookings.md) để Tân và Vinh check. Sau đó hoàn thiện 10-admins.md và 11-settings.md. Nếu có vấn đề cần tôi quyết, report lại. Tôi đã cập nhật yêu cầu của pa3 trong [requirements](docs/pa3/requirements/) 
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 23:15 ICT (UTC+7)

```text
Tôi sẽ sử dụng giờ mở cửa mặc định là 8:00-19:00 hàng ngày. Với superadmin khi đổi thời gian nhắc, các lịch đã lập sẽ được giữ nguyên. Khi lịch đó được điều chỉnh thì sẽ được cập nhật theo setting mới nhất
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 23:17 ICT (UTC+7)

```text
Commit lại các file docs hiện tại. Tiến hành triển khai các phần việc kế tiếp theo plan
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 23:18 ICT (UTC+7)

```text
Hãy tạo PR để Vinh và Tân check lun nhé 
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 23:28 ICT (UTC+7)

```text
Tiếp tục các công việc kế 
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 23:36 ICT (UTC+7)

```text
Lên plan và thực hiện các task còn lại trong plan 
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 30/11/2026 23:51 ICT (UTC+7)

```text
Hoàn thiện các task còn lại
```

### M02 · Nguyễn Đặng Khôi Nguyên (24120394) · 01/12/2026 00:34 ICT (UTC+7)

```text
Commit push tạo PR cho tôi

<a id="pa3-m01-p01"></a>

### 2026-12-02T02:00:46.006+07:00 — M01/P01 — chuẩn bị tài liệu PA03

- Người: Lê Thái Vinh — MSSV 24120157 — M01 / issue #25.
- Công cụ: Codex desktop.
- Thời gian gửi: 2026-12-02T02:00:46.006+07:00 (giờ Việt Nam, UTC+7), từ timestamp user message.
- Git trước lượt: `Vinh_issue`, `cc6b027bd7418f1fb702a3c740bbe3371ff75ed7`, working tree sạch.
- Bản ghi dưới đây là toàn message đã gửi, gồm khối chung và yêu cầu P01;
  giữ nguyên ký tự escape, entity và placeholder trong message gốc.
- SHA-256 của nội dung prompt UTF-8: `5de4fa12e9e611c7e37e199c300b289a7d58b2ee528384b7570aa51b3fb2461f`.

```text
Tôi là Lê Thái Vinh, MSSV 24120157, phụ trách M01 / issue #25 PA03.\
Repo D:\Downloads\pa\gradstudio. Chỉ thực hiện bước tôi giao trong message này.\
Đọc AGENTS.md hiện hành và nguồn PA03 liên quan. Yêu cầu PA03 trực tiếp này\
cho phép chuyển stack khỏi các giới hạn HTML tĩnh PA02; giữ lịch sử PA02.\
\
Trước khi sửa: đọc git status/diff và nêu mốc commit hiện tại; không ghi đè\
thay đổi có sẵn. Không tự commit/push/merge/đổi nhánh/cấu hình Git.\
Tôi sẽ thực hiện Git bằng GitHub Desktop. Không dựng lại lịch sử.\
\
Contract là nguồn duy nhất cho endpoint/schema/error. Ở bước frontend,\
không sửa docs/api/ hoặc mock/. Thiếu endpoint thì báo rõ cho owner,\
không tự đoán URL/body hoặc thay mock để UI chạy. Chỉ dùng relative /api.\
Không hardcode dữ liệu nghiệp vụ trong component. Không thêm dependency\
ngoài danh sách đã chốt nếu chưa hỏi. Không hotlink asset/CDN.\
\
Frontend: React/Vite/React Router, AuthContext + hook, một API client.\
Mọi data screen và nested list có loading, error + Retry và empty.\
Forms có label hiện rõ, client validation theo contract, field errors từ 400,\
giữ nội dung khi lỗi, chống submit đôi. Bảo đảm semantic HTML, keyboard,\
focus, 360/768/1280, không tràn ngang; kiểm HTML đã render.\
\
Không làm thay gói Nguyên/Tân. Source chung chỉ sửa theo ownership đã chốt.\
Không tự chấm điểm, không bịa PASS/Rejected/ảnh/link review hay quyết định PO.\
Với message gồm khối chung này và prompt bước P01–P13, tự thêm đúng một entry\
vào root brief.md: chép nguyên văn toàn bộ message thực sự tôi gửi, gồm khối\
chung và prompt bước sau khi thay placeholder; không tóm tắt hoặc ghi prompt\
chưa gửi. Ghi người/MSSV/M01/mã bước/thời gian Việt Nam theo thông tin thật,\
giữ các entry cũ và thứ tự. Nếu không xác định được nội dung hoặc thời gian thật,\
báo tôi phần thiếu, không tự đoán. Thêm entry thật dưới ## PA#3\
trong root AI-LOG.md, giữ PA02. Có người/MSSV/M01/thời gian Việt Nam;\
Changed/Rejected/Checks phản ánh việc đã làm. Chưa chạy ghi NOT RUN.\
Cuối lượt báo: file thay đổi, checks/lệnh và kết quả, giới hạn, việc tôi cần\
tự kiểm/nhờ reviewer, tên commit đề nghị. Dừng ở cuối bước được giao.\
\
Yêu cầu cụ thể của bước P01:\
\
Tôi muốn thực hiện Bước 01: chuẩn bị tài liệu làm việc cho PA03.\
Lượt này chỉ sửa tài liệu, chưa tạo ứng dụng React, chưa viết server giả\
và chưa cài thêm thư viện.\
\
1\. Cập nhật AGENTS.md — quy tắc làm việc của dự án\
Ghi rõ PA03 dùng React, Vite và React Router. Đánh dấu các quy tắc HTML/CSS\
tĩnh PA02 là quy tắc cũ, không áp dụng nhầm cho ứng dụng trong client/.\
Quy trình API: viết và thống nhất tài liệu trước; sau đó mới viết server giả\
và giao diện gọi API. Người làm giao diện không tự sửa tài liệu/server giả\
để giao diện chạy; thiếu API hoặc chưa rõ dữ liệu thì báo người phụ trách.\
\
Ghi đầy đủ phân công theo issue #25:\
\- Vinh phụ trách nền chung: cấu hình ứng dụng và thư viện cài đặt; đăng ký các\
&#x20; trang và bố cục chung; đăng nhập, phần gọi API, CSS dùng chung; dữ liệu\
&#x20; dùng chung, danh sách tài khoản và docs/api/README.md tổng hợp các API.\
\- Nguyên phụ trách chat, đề xuất lịch (proposals), phần mã dùng chung quy định\
&#x20; cách đổi trạng thái booking (booking-transitions), và toàn bộ Superadmin G11.\
\- Tân phụ trách thanh toán, công việc nhân viên và thư viện ảnh.\
\- Mỗi người tự làm tài liệu API, server giả, giao diện và kiểm tra phần mình;\
&#x20; Vinh không làm toàn bộ server giả thay cả nhóm.\
Không cài thư viện mới khi nhóm chưa thống nhất. Giữ đầy đủ nhật ký của mọi\
người; không tự commit/push/merge/đổi nhánh hoặc sửa cấu hình Git.\
\
2\. Cập nhật README.md — hướng dẫn xem và chạy dự án\
Phân biệt PA02 mở HTML trực tiếp bằng trình duyệt và PA03 cần chạy ứng dụng\
React bằng công cụ của dự án. PA03 chưa có source thì ghi rõ chưa có;\
không viết như thể ứng dụng đã chạy hoặc đã được kiểm tra.\
\
3\. Cập nhật DESIGN.md — quy ước thiết kế\
Giữ nội dung PA02 trong phần riêng có nhãn lịch sử; thêm phần PA03.\
Tình trạng thống nhất của nhóm: <điền các quyết định thật; nếu chưa bàn,\
ghi “Chưa thống nhất, cần nhóm xác nhận”>.\
Ghi rõ những việc cần nhóm chốt: màu/font/bố cục, cách viết CSS, danh sách\
trang và địa chỉ trang, cách chuyển trang, các thư viện được dùng.\
Không ghi đề xuất của AI thành quyết định nhóm đã chốt.\
\
4\. Ghi bàn giao và nhật ký\
Cập nhật docs/handoffs/vinh.md: tài liệu đã sửa và nội dung chờ Nguyên/Tân\
xác nhận. Ghi brief.md và AI-LOG.md theo khối chung, giữ lịch sử PA02.\
Cuối lượt nêu file đã sửa và phần tôi cần gửi Nguyên/Tân kiểm tra, rồi dừng.\
```


<a id="pa3-m01-p01-design"></a>

### 02/12/2026 — M01/P01-design — bổ sung yêu cầu kế thừa thiết kế

- Người: Lê Thái Vinh — 24120157 — M01 / #25; công cụ: Codex desktop.
- Thời điểm ghi nhận: 02/12/2026 03:45:39 UTC+7 theo đồng hồ công cụ;
  không có timestamp gửi từng message để khẳng định thời gian gửi chính xác.
- Git trước lượt: `Vinh_issue`, HEAD `cc6b027bd7418f1fb702a3c740bbe3371ff75ed7`;
  AGENTS/AI-LOG/DESIGN/README/brief đang có thay đổi P01 chưa commit,
  `docs/handoffs/` chưa được theo dõi. Không commit hoặc dựng lại lịch sử.
- Hai message dưới đây được giữ theo thứ tự: câu hỏi nêu mong muốn thiết kế,
  sau đó yêu cầu thực hiện. Không chép prompt mẫu chưa gửi thành prompt đã dùng.

#### Message 1 — yêu cầu giải thích, có nội dung được chọn

```text
# Selected text:

## Selection 1
giữ thiết kế PA02; PA03 ghi “Chưa thống nhất, cần nhóm xác nhận

## My request:
design tôi muốn giữ thiết kế như hồi PA02 thì phải chỉnh trong design như thế nào
```

#### Message 2 — yêu cầu thực hiện

```text
thực hiện chỉnh sửa các chỗ tương ứng cho tôi
```


<a id="pa3-m01-p02"></a>

### 2026-12-02T04:10:52.658+07:00 — M01/P02 — tài liệu auth/catalogue

- Người: Lê Thái Vinh — 24120157 — M01/#25.
- Tool: Codex desktop. Git trước lượt: `Vinh_issue`, `137560bb07dd9f58d86473c7a603ef6984a1f7db`, working tree sạch.
- Thời gian gửi lấy từ user message, đổi UTC sang UTC+7. Nội dung giữ nguyên
  placeholder/escape/entity, không thay bằng bảng assistant đề xuất.
- SHA-256 prompt UTF-8: `5cd43eaa74a782a799112d92556ec00992652df10b7b7ddb56f2690edadb2be8`.

```text
Tôi là Lê Thái Vinh, MSSV 24120157, phụ trách M01 / issue #25 PA03.\
Repo D:\Downloads\pa\gradstudio. Chỉ thực hiện bước tôi giao trong message này.\
Đọc AGENTS.md hiện hành và nguồn PA03 liên quan. Yêu cầu PA03 trực tiếp này\
cho phép chuyển stack khỏi các giới hạn HTML tĩnh PA02; giữ lịch sử PA02.\
\
Trước khi sửa: đọc git status/diff và nêu mốc commit hiện tại; không ghi đè\
thay đổi có sẵn. Không tự commit/push/merge/đổi nhánh/cấu hình Git.\
Tôi sẽ thực hiện Git bằng GitHub Desktop. Không dựng lại lịch sử.\
\
Contract là nguồn duy nhất cho endpoint/schema/error. Ở bước frontend,\
không sửa docs/api/ hoặc mock/. Thiếu endpoint thì báo rõ cho owner,\
không tự đoán URL/body hoặc thay mock để UI chạy. Chỉ dùng relative /api.\
Không hardcode dữ liệu nghiệp vụ trong component. Không thêm dependency\
ngoài danh sách đã chốt nếu chưa hỏi. Không hotlink asset/CDN.\
\
Frontend: React/Vite/React Router, AuthContext + hook, một API client.\
Mọi data screen và nested list có loading, error + Retry và empty.\
Forms có label hiện rõ, client validation theo contract, field errors từ 400,\
giữ nội dung khi lỗi, chống submit đôi. Bảo đảm semantic HTML, keyboard,\
focus, 360/768/1280, không tràn ngang; kiểm HTML đã render.\
\
Không làm thay gói Nguyên/Tân. Source chung chỉ sửa theo ownership đã chốt.\
Không tự chấm điểm, không bịa PASS/Rejected/ảnh/link review hay quyết định PO.\
Với message gồm khối chung này và prompt bước P01–P13, tự thêm đúng một entry\
vào root brief.md: chép nguyên văn toàn bộ message thực sự tôi gửi, gồm khối\
chung và prompt bước sau khi thay placeholder; không tóm tắt hoặc ghi prompt\
chưa gửi. Ghi người/MSSV/M01/mã bước/thời gian Việt Nam theo thông tin thật,\
giữ các entry cũ và thứ tự. Nếu không xác định được nội dung hoặc thời gian thật,\
báo tôi phần thiếu, không tự đoán. Thêm entry thật dưới ## PA#3\
trong root AI-LOG.md, giữ PA02. Có người/MSSV/M01/thời gian Việt Nam;\
Changed/Rejected/Checks phản ánh việc đã làm. Chưa chạy ghi NOT RUN.\
Cuối lượt báo: file thay đổi, checks/lệnh và kết quả, giới hạn, việc tôi cần\
tự kiểm/nhờ reviewer, tên commit đề nghị. Dừng ở cuối bước được giao.\
\
Yêu cầu cụ thể của bước P02:\
\
Thực hiện Bước 02: viết tài liệu API cho đăng nhập và danh mục dịch vụ.\
Được sửa phần tài liệu này; chưa viết server giả hoặc giao diện gọi API.\
\
1\. Viết docs/api/01-auth.md và docs/api/02-catalogue.md\
Với mỗi cách gọi API (endpoint), mô tả rõ:\
\- Địa chỉ và phương thức gọi, ví dụ GET để đọc hoặc POST để gửi.\
\- Vai trò nào được gọi; thông tin trên đường dẫn hoặc phần tìm kiếm nếu có.\
\- Dữ liệu phải gửi: tên trường, kiểu dữ liệu, bắt buộc hay không, giới hạn.\
\- Kết quả thành công và các lỗi có thể xảy ra: 400 với lỗi từng ô nhập,\
&#x20; 401 chưa đăng nhập, 403 sai quyền, 404 không tìm thấy, 409 xung đột nếu áp dụng.\
\- Ví dụ gửi được và câu trả lời tương ứng, đặt trong hai khối mã ghi http.\
&#x20; Không dùng dấu … thay dữ liệu phải gửi thật.\
Mỗi file có mục ## Changes để ghi lịch sử thay đổi.\
\
2\. Thống nhất năm tài khoản dùng thử\
Dữ liệu nhóm đã chốt: <điền bảng tài khoản, mã ID, email và mật khẩu thật>.\
Tài khoản được API cấp token, tức mã dùng để nhận biết người đã đăng nhập.\
Token đó phải còn dùng được sau khi khởi động lại server giả.\
\
3\. Tạo tài liệu tổng hợp\
Trong docs/api/README.md, ghi đường dẫn chung /api, cách gửi token bằng\
Authorization: Bearer, các mã kết quả và một cấu trúc báo lỗi chung.\
Chỉ ghi API đăng nhập/danh mục đã mô tả; phần khác chờ Nguyên/Tân bàn giao.\
Trong FRONTEND.md tạo 7 mục theo rubric; điền Team và Demo accounts trước.\
Bảng tài khoản dùng đúng cột Name in examples | Role | E-mail | Password\
để công cụ của đề tự đăng nhập. Phần chưa làm ghi tình trạng thật.\
\
4\. Làm rõ dữ liệu và phần chờ nhóm xác nhận\
Gói, giá, dịch vụ thêm, ảnh mẫu, đánh giá và thông tin mô tả ảnh phải lấy\
từ API; file ảnh/font vẫn nằm trong dự án hoặc được đóng gói trong bản build.\
Liệt kê việc cần Nguyên/Tân xác nhận; cập nhật bàn giao và nhật ký rồi dừng.\
```

#### Phản hồi làm rõ trong cùng task P02 — 2026-12-02T04:12:22.195+07:00

Nguyên văn message phản hồi user-input của người dùng; đây là quyền đề xuất,
không phải nhóm đã chốt credentials:

```text
<send_user_message_question_reply>
[{"questionItemId":"[\"request_user_input_async\",\"call_8ea229c3e38f4b1dad420909e5d6fd83\",0]","question":"Bảng 5 tài khoản trong P02 vẫn là placeholder và repo chưa có credentials. Bạn muốn cung cấp bảng đã chốt (ID, tên, role, email, mật khẩu cho linh/thao/mai/tuan/superadmin), hay cho phép tôi đề xuất một bảng tài khoản demo để bạn và nhóm review?","answer":"Cho phép đề xuất bảng demo, ghi rõ chưa được nhóm chốt"}]
</send_user_message_question_reply>
```


<a id="pa3-m01-p03"></a>

### 2026-12-02T04:41:42.174+07:00 — M01/P03 — review contract và điểm nối

- Người: Lê Thái Vinh — 24120157 — M01/#25; Tool: Codex desktop.
- Git trước lượt: `Vinh_issue`, `22c5e0b8f868bd5509db6cbfea46841956bda6f2`, working tree/staging sạch.
- Thời gian gửi từ timestamp user message, đổi UTC → UTC+7, không đoán.
- Giữ nguyên toàn message, gồm CR/escape/entity thực sự gửi; không sửa link hoặc
  placeholder trong bản ghi. SHA-256 prompt UTF-8: `856eae4c81282526e29bfe7c21be1deeb4a011f6229ae28d8881203dcc948f4f`.

```text
Tôi là Lê Thái Vinh, MSSV 24120157, phụ trách M01 / issue #25 PA03.
\
Repo D:\Downloads\pa\gradstudio. Chỉ thực hiện bước tôi giao trong message này.
\
Đọc AGENTS.md hiện hành và nguồn PA03 liên quan. Yêu cầu PA03 trực tiếp này
\
cho phép chuyển stack khỏi các giới hạn HTML tĩnh PA02; giữ lịch sử PA02.
\

\
Trước khi sửa: đọc git status/diff và nêu mốc commit hiện tại; không ghi đè
\
thay đổi có sẵn. Không tự commit/push/merge/đổi nhánh/cấu hình Git.
\
Tôi sẽ thực hiện Git bằng GitHub Desktop. Không dựng lại lịch sử.
\

\
Contract là nguồn duy nhất cho endpoint/schema/error. Ở bước frontend,
\
không sửa docs/api/ hoặc mock/. Thiếu endpoint thì báo rõ cho owner,
\
không tự đoán URL/body hoặc thay mock để UI chạy. Chỉ dùng relative /api.
\
Không hardcode dữ liệu nghiệp vụ trong component. Không thêm dependency
\
ngoài danh sách đã chốt nếu chưa hỏi. Không hotlink asset/CDN.
\

\
Frontend: React/Vite/React Router, AuthContext + hook, một API client.
\
Mọi data screen và nested list có loading, error + Retry và empty.
\
Forms có label hiện rõ, client validation theo contract, field errors từ 400,
\
giữ nội dung khi lỗi, chống submit đôi. Bảo đảm semantic HTML, keyboard,
\
focus, 360/768/1280, không tràn ngang; kiểm HTML đã render.
\

\
Không làm thay gói Nguyên/Tân. Source chung chỉ sửa theo ownership đã chốt.
\
Không tự chấm điểm, không bịa PASS/Rejected/ảnh/link review hay quyết định PO.
\
Với message gồm khối chung này và prompt bước P01–P13, tự thêm đúng một entry
\
vào root brief.md: chép nguyên văn toàn bộ message thực sự tôi gửi, gồm khối
\
chung và prompt bước sau khi thay placeholder; không tóm tắt hoặc ghi prompt
\
chưa gửi. Ghi người/MSSV/M01/mã bước/thời gian Việt Nam theo thông tin thật,
\
giữ các entry cũ và thứ tự. Nếu không xác định được nội dung hoặc thời gian thật,
\
báo tôi phần thiếu, không tự đoán. Thêm entry thật dưới ## PA#3
\
trong root AI-LOG.md, giữ PA02. Có người/MSSV/M01/thời gian Việt Nam;
\
Changed/Rejected/Checks phản ánh việc đã làm. Chưa chạy ghi NOT RUN.
\
Cuối lượt báo: file thay đổi, checks/lệnh và kết quả, giới hạn, việc tôi cần
\
tự kiểm/nhờ reviewer, tên commit đề nghị. Dừng ở cuối bước được giao.
\

\
Yêu cầu cụ thể của bước P03:
\

\
Thực hiện Bước 03: review contract và điểm nối dùng chung; chuẩn bị
\
điều chỉnh phần tài liệu của Vinh theo quy ước nhóm. Không tự tuyên bố
\
baseline đã chốt khi chưa có xác nhận. Chưa viết mock hoặc frontend.
\

\
Nguồn cần đọc:
\
\- AGENTS.md, docs/api/README.md, 01-auth.md, 02-catalogue.md,
\
&#x20; FRONTEND.md và docs/handoffs/vinh.md trong repo hiện tại.
\
\- PR của Nguyên, chưa merge: https\://github.com/TLXT/gradstudio/pull/28
\
\- Thảo luận chung: https\://github.com/TLXT/gradstudio/discussions/29
\
\- PR/contract của Tân: Chưa có link
\

\
Trước khi làm: đọc status/diff và ghi HEAD; ghi mã commit mới nhất của
\
PR #28 mà bạn thực sự xem. Không tự commit, push, merge, đổi nhánh hoặc
\
gửi bình luận lên GitHub. Không ghi đè thay đổi chưa commit. Không mở được
\
PR/discussion/file nào thì báo rõ, không đoán và không nhận đã kiểm.
\

\
Nguyên tắc dùng Discussion #29:
\
\- Tôi muốn các nội dung dùng chung được discussion đề cập đi theo hướng
\
&#x20; đề xuất trong đó. Đọc cả bài và các bình luận, đối chiếu rubric,
\
&#x20; contract của tôi và phiên bản thực tế của PR #28.
\
\- Phân biệt đề xuất ban đầu, bình luận bổ sung và xác nhận thực sự.
\
&#x20; Ưu tiên hướng cụ thể hơn ở bình luận bổ sung nếu phù hợp rubric và
\
&#x20; code/contract đã đọc. Không ghi Nguyên/Tân đồng ý khi chưa có xác nhận.
\
\- Nếu có mâu thuẫn hoặc chưa đủ dữ liệu để chọn, ghi rõ các phương án,
\
&#x20; tác động và người cần xác nhận; không suy đoán hoặc tự chốt thay nhóm.
\

\
1\. Đăng nhập và tài khoản
\
\- So sánh 5 accounts/4 roles, email/mật khẩu demo và user ID trong các
\
&#x20; tài liệu của tôi với contract, seed và code thực tế của Nguyên.
\
\- Đối chiếu đề xuất customer-linh, staff-mai, staff-tuan trong discussion
\
&#x20; với u-linh, u-mai, u-tuan hiện tại. Chỉ đề xuất hoặc cập nhật phần tôi
\
&#x20; khi đã kiểm được IDs thực tế và các tham chiếu liên quan. Không coi
\
&#x20; ý kiến trong discussion là đồng thuận của nhóm.
\
\- Kiểm tra auth và G11 có dùng chung users store không. Nếu sửa ID,
\
&#x20; rà bảng tài khoản, ví dụ và mọi tham chiếu thuộc phần tôi; ghi Changes.
\

\
2\. Error, quyền và auth chung
\
\- So sánh fields trong bài discussion, fieldErrors trong contract của tôi
\
&#x20; và conflicts trong M02. Theo hướng discussion để bảo đảm field errors
\
&#x20; hiện cạnh ô nhập và giữ được thông tin xung đột lịch.
\
\- Nêu rõ field nào có ở từng file, tác động và nguồn; nếu muốn thống nhất
\
&#x20; cần thay phần Nguyên, ghi câu hỏi cho owner, không tự sửa thay.
\
\- Kiểm Bearer, role, quyền sở hữu booking, token qua restart; không tự
\
&#x20; chọn cách xử lý khi chưa đủ tài liệu được nhóm xác nhận.
\

\
3\. Chat/yêu cầu và proposal G3–G6
\
\- Đối chiếu payload tin nhắn, loại chụp, ngày/giờ, extras của Customer
\
&#x20; với contract và code Admin trong PR #28; kiểm IDs và liên kết hội thoại.
\
\- Kiểm proposal gắn customer/conversation/ID/status, chỉ đúng khách
\
&#x20; được đồng ý/từ chối qua API. Admin chỉ tạo booking sau khi khách đồng ý;
\
&#x20; không dùng cờ local để mở khóa. Phân biệt kiểm tài liệu/code với kiểm
\
&#x20; luồng hai phía thực tế; thiếu phần Customer thì ghi chưa kiểm được.
\

\
4\. Booking, payments, jobs và gallery
\
\- Đối chiếu discussion với PR #28 về một booking/state và helper chuyển
\
&#x20; trạng thái do Nguyên phụ trách. Accept và Chờ cọc chưa giữ slot.
\
\- Kiểm đề xuất cọc thành công phải recheck tài nguyên, xử lý conflict 409,
\
&#x20; jobs/reminders khi xác nhận, đổi/hủy lịch. Dẫn file/dòng đã đọc.
\
\- Đối chiếu photoQuota với tên trường catalogue/booking thực tế, giới hạn
\
&#x20; ảnh, điều kiện trả 70% và nhận ảnh; nêu khác biệt và người xác nhận.
\
&#x20; Chỉ điều chỉnh catalogue của tôi khi đủ thông tin để sửa đúng.
\
\- Nếu chưa có contract/PR Tân, ghi các phần cần Tân xác nhận; không
\
&#x20; khẳng định code Tân hoạt động hoặc ba gói đã tích hợp.
\

\
5\. Endpoint, dữ liệu mẫu và thứ tự ví dụ
\
\- Liệt kê endpoint đã kiểm trong contract PR #28: method, đường dẫn,
\
&#x20; role và file. Đối chiếu docs/api/README.md; chỉ cập nhật các endpoint
\
&#x20; có nguồn kiểm chứng, ghi link PR/commit và trạng thái chờ review.
\
\- Checker đọc README trước, rồi các file .md theo tên A–Z, trong file
\
&#x20; từ trên xuống, cùng một mock vừa khởi động, không restart giữa file.
\
&#x20; Kiểm sự phụ thuộc giữa ví dụ tạo request/proposal/booking/payment;
\
&#x20; tách ca từ chối/đồng ý để không trả lời hai lần một proposal đã kết thúc.
\
\- Đối chiếu đề xuất để 05-bookings tạo GS-1024 trước 06–09 và các fixture
\
&#x20; GS-1026/GS-1027 với file thực tế. Báo trùng ID hoặc sai thứ tự nếu có;
\
&#x20; không nói checker PASS chỉ từ việc đọc. Nếu chưa có mock tích hợp,
\
&#x20; kiểm thứ tự trên tài liệu và ghi chạy HTTP/checker tích hợp NOT RUN.
\
\- Kiểm tên handler/export, cách dùng shared state/users và route exports
\
&#x20; Nguyên bàn giao; nêu rõ interface nào còn chờ nhóm xác nhận.
\

\
6\. Phạm vi sửa và bàn giao
\
\- Được sửa docs/api/README.md, 01-auth.md, 02-catalogue.md, FRONTEND.md
\
&#x20; và docs/handoffs/vinh.md thuộc phần tôi khi có đủ căn cứ. Mỗi thay đổi
\
&#x20; contract ghi ngày, nội dung, lý do và nguồn vào ## Changes; không chỉnh
\
&#x20; contract chỉ để code chạy. Không sửa contract/mock/source/seed của
\
&#x20; Nguyên/Tân; ghi rõ file/trường cần owner sửa và commit trước consumer.
\
\- Chỉ ghi baseline SHA và interface chung là đã chốt khi nhóm thực sự
\
&#x20; xác nhận; nếu chưa, nêu dự thảo, phần cần review và blocker cụ thể.
\
\- Ghi findings theo mức ảnh hưởng, mô tả, file/dòng hoặc link/commit,
\
&#x20; giá trị khác nhau, người xử lý và đề xuất. Tách kết quả đọc với các
\
&#x20; phép thử đã chạy, chưa chạy ghi NOT RUN; không tự ghi nhận xét là review
\
&#x20; của đồng đội. Không tự nhận PR #28 hoặc contract ba gói đã được duyệt.
\
\- Cập nhật brief.md và AI-LOG.md theo khối quy tắc chung, giữ entries cũ.
\
&#x20; Nếu chỉ có PR Nguyên, review phần đó trước; ghi phần Tân và kết luận
\
&#x20; baseline cả ba gói CHƯA ĐỦ DỮ LIỆU. Báo việc tôi cần gửi nhóm, rồi dừng.
\

### 2026-12-01 · M03 · Brief chung gửi ở lượt soạn contract

```text
Tôi là Trần Lê Xuân Tân — 24120136 — M03 issue #27, TLXT/gradstudio. Làm PA#3 GradStudio theo rubric và final project brief đã cung cấp. Tôi phụ trách G7: lịch khách/cọc/nhắc lịch; G8: jobs/upload preview của Staff; G9: gallery/chọn ảnh/trả 70%/nhận ảnh. Vinh phụ trách nền chung và Nguyên phụ trách booking aggregate/transitions. Đây là PA3 viết mới, không bắt buộc giữ code/style PA2.\
Đọc quy tắc PA3 hiện hành và source thực tế trước khi sửa. Nêu mâu thuẫn với file PA2 cũ. Không sửa ngoài phạm vi bước được giao; không thêm dependency, sửa config/lockfile/router/core dùng chung khi chưa phối hợp. Không tự commit, push, merge, đổi nhánh hoặc sửa cấu hình Git.\
Thứ tự bắt buộc: contract được commit trước mock, mock được commit trước frontend consumer. Với bước FRONTEND: docs/api/ và mock/ chỉ đọc; chỉ gọi endpoint có contract, thiếu thì báo method/path/fields cần thêm, dừng riêng phần phụ thuộc đó. Đề xuất thay contract phải thành bước riêng có Changes và commit trước consumer, không âm thầm đổi contract/mock cho khớp UI.\
Frontend chỉ gọi đường dẫn tương đối /api qua API client dùng chung; token/user lấy qua auth context/hook chung, mọi request sau đăng nhập gửi Bearer. Không tạo auth/store/server riêng. Dữ liệu nghiệp vụ hiển thị, quota, giá, giờ, ảnh và trạng thái phải từ API; label giao diện thông thường có thể viết trong component.\
Dùng React Router theo nền chung; route trực tiếp, F5, Back, bảo vệ role và quay lại sau đăng nhập phải hoạt động. Data screens và nested lists có loading/error+Retry/empty; không polling vô hạn. Form có label, validation theo contract, field errors 400, giữ input và chặn submit đôi; upload kiểm type/size trước request.\
Tuân thủ story Linh/Thảo/Mai/Tuấn/Phòng B/GS-1024, makeup13–14, chụp14–16, giá1.800.000, cọc540.000, còn1.260.000. Các giá trị này ở API/seed, không hardcode trong JSX. Khách không xác nhận giờ lần hai. Chỉ giữ slot sau cọc thành công và recheck tài nguyên qua helper chung. Không suy diễn hoàn thành/quá hạn theo ngày thật của máy.\
360/768/1280 không tràn ngang; landmark, một h1 mỗi màn, heading đúng cấp, link điều hướng/button hành động; mục bấm đứng riêng cao ít nhất44px ở360. Assets local/bundled, không CDN/font/ảnh ngoài; dùng minh họa hoặc nguồn ảnh có quyền rõ. Cổng thử có nhãn thanh toán thử rõ ràng; không thêm nút đổi vai trò/demo vào sản phẩm.\
Sau bước: liệt kê file thay đổi, route→role→G→endpoint, interfaces cần tích hợp, checks đã chạy và kết quả thật; chưa chạy ghi NOT RUN. Cập nhật handoff, lưu prompt thực tế và AI-LOG đúng lượt, không bịa lỗi/Rejected/PASS. Không sửa checker của thầy. Để tôi xem diff, kiểm tra và commit bằng GitHub Desktop trước bước tiếp.
```

### 2026-12-01 · M03 · Yêu cầu riêng cho bước contract

```text
Tôi là Trần Lê Xuân Tân, phụ trách M03 (G7–G9), issue #27 của TLXT/gradstudio.

Đọc AGENTS.md, rubric PA3, final project brief và source liên quan. Trước khi sửa, kiểm nhánh, commit và working tree. Nếu AGENTS.md còn quy tắc PA2, ghi rõ mâu thuẫn và dùng quy trình PA3 đã xác nhận. Giữ thay đổi sẵn có, không tự đổi nhánh, commit, push hay merge.

Nguồn dùng cho lượt này:
- Issue #27: https://github.com/TLXT/gradstudio/issues/27
- PR #28 của Nguyên: https://github.com/TLXT/gradstudio/pull/28 (mốc đã đối chiếu: ad1405a)
- Discussion #29: https://github.com/TLXT/gradstudio/discussions/29
- Đề xuất cập nhật của Tân: https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601

## Mục tiêu và phạm vi

Soạn contract M03 trước mock và React theo tiêu chí 5 và 9. Chỉ sửa docs/api/06-payments.md, 07-reminders.md, 08-jobs.md, 09-gallery.md, docs/handoffs/tan.md và entry của tôi trong brief.md/AI-LOG.md theo quy ước repo. Dùng tên file tương đương đã có. Gửi bảng endpoint cho Vinh ghép docs/api/README.md qua handoff.

Đọc docs/api/05-bookings.md, mock/handlers/bookings.mjs, mock/lib/booking-transitions.mjs, mock/lib/m02-routes.mjs và docs/handoffs/nguyen.md trong PR #28 hoặc ref sẵn có. Đọc phản hồi mới trong Discussion #29 nếu truy cập được. Ưu tiên quyết định đã xác nhận và code thực tế. Phần chưa xác nhận dùng phương án dưới đây cho bản nháp và ghi rõ ai cần xác nhận. Tiếp tục soạn phần độc lập nếu thiếu core hoặc chưa đọc được phản hồi mới.

## Quy ước API và booking chung

Dùng relative /api, Bearer token, số nguyên VND do API quyết định và thời gian ISO 8601 có múi giờ. Customer chỉ thao tác booking của mình. Staff chỉ xem/cập nhật job được giao. API trả dữ liệu sau thao tác. G7 dùng GET /api/bookings và GET /api/bookings/{bookingId} của M02, với package, schedule, resourceLabels, payment và status. Booking ngoài quyền sở hữu trả 404 theo M02. Một booking chung từ G6 tới G10.
Dùng error envelope của Vinh, giữ fieldErrors và conflicts từ M02 qua serializer. Nếu chưa chốt envelope, bản nháp dùng error.code, error.message và error.fields. Xác nhận ID auth khớp customer-linh, staff-mai, staff-tuan; đối chiếu bảng demo accounts trong FRONTEND.md. Handoff ghi route shape M02 { method, path, roles, handle } và các điểm Vinh cần xác nhận về auth, multipart, router và đăng ký handler.

## Payments

Dùng POST /api/bookings/{bookingId}/payments, POST /api/payments/{paymentId}/test-result và GET /api/payments/{paymentId}. Khởi tạo kind=deposit hoặc balance. Mô tả session gồm id, bookingId, kind, amount, currency và status pending/succeeded/failed. Response có targetUrl và returnUrl theo router thực tế. API quyết định số tiền. Trang result xác minh qua API, không suy ra paid từ query.
Cọc chỉ mở cho pending_deposit chưa trả cọc. Thành công gọi confirmDeposit(state, bookingId, planBookingWork), chỉ đặt lịch, giữ slot và tạo jobs/reminders sau recheck. Đề xuất clash trả 409 RESOURCE_CONFLICT, session vẫn pending, booking/jobs/reminders giữ nguyên. Thiếu callback cần thiết thì mô tả 503 theo M02.
Trả 70% kiểm đã cọc, chụp xong và có selection đã lưu hợp lệ, sau đó ghi booking.payment.balanceStatus. Fail giữ tài chính cũ. Gửi lại cùng kết quả trả trạng thái đã ghi, không cộng tiền hoặc tạo job lần nữa. Đổi kết quả đã chốt trả 409 PAYMENT_ALREADY_FINALIZED. Thử lại sau failed tạo session mới.

## Reminders

GET /api/me/reminders trả id, bookingId, scheduledAt, milestoneAt, channels, emailStatus và message của Customer hiện tại. Mốc nhắc là mốc sớm nhất, tính cả makeup, trừ settings.reminderOffsetHours (mặc định 24 giờ). Email mô phỏng với pending/sent/failed/cancelled. Tạo khi booking được xác nhận, đổi lịch thành công tính lại theo settings hiện hành, hủy thì đánh dấu cancelled. Trạng thái email không tự đổi theo đồng hồ máy.
Mô tả callback đồng bộ planBookingWork({ state, previous, next, reminderAt }) trả đầy đủ { jobs, reminders } và giữ bản ghi booking khác. Phương án trong #29 là Tân viết và truyền callback vào confirmDeposit, Vinh đăng ký qua core cho route đổi/hủy của M02.

## Jobs

Dùng GET /api/me/jobs, GET/PATCH /api/jobs/{jobId} và POST /api/jobs/{jobId}/previews. Mô tả id, bookingId, assigneeId, taskType, startsAt, endsAt, location, status. Các loại makeup/shoot/edit và tiến độ pending → in_progress → completed. Chỉ Staff được giao xem/sửa. Staff phụ trách chụp/chỉnh của booking được upload theo contract. Mặc định bản nháp multipart/form-data, field file, một file/request, JPEG/PNG tối đa 5 MiB. Đánh dấu giới hạn là đề xuất nhóm. Lỗi file có thông báo tại field file. Preview hợp lệ vào cùng gallery.
Đề xuất giao edit cho photographer, chỉ hoàn tất sau khi có selection và trả đủ, rồi cập nhật photosReady trên booking chung. Ghi rõ Nguyên cần xác nhận người phụ trách edit và tiến độ nào được giữ khi đổi lịch.

## Gallery

Dùng GET /api/bookings/{bookingId}/gallery, PUT /api/bookings/{bookingId}/gallery/selection và POST /api/bookings/{bookingId}/receive. Quota đọc từ catalogue theo booking.package.id, field đề xuất photoQuota, gói mẫu 30. PUT thay toàn bộ photoIds, mỗi ID phải thuộc booking, không trùng và trong quota. Cho lưu [] để bỏ chọn hết. Trả 70% cần chụp xong và selection đã lưu có ít nhất một ảnh hợp lệ. GET trả lại selection sau F5. Đề xuất trả canPayBalance, canReceive và blockingReasons.
Khi đã trả đủ, photosReady và có finalFileUrl từ Admin G10, gọi receiveFinalFiles(state, bookingId, customerId) hiện có để chuyển completed. Gọi lại trả trạng thái hiện có. Mô tả quyền truy cập link giao ảnh theo contract.

## Ví dụ checker và đầu ra

Mỗi endpoint có method/path/role, quyền sở hữu, kiểu, giới hạn, request/response, điều kiện và lỗi áp dụng (400, 401, 403, 404, 409, 503 tùy endpoint). Thêm ít nhất một cặp request/response fenced http cho mỗi endpoint, dùng curl sh cho upload, demo-token placeholders theo FRONTEND.md và không có dấu ... trong request body. Thêm ## Changes từng file.
Checker chạy README trước, các file theo tên và ví dụ từ trên xuống trên cùng mock normal mới. Để 05-bookings tạo GS-1024 rồi dùng cho cọc/jobs/gallery. 06-payments đứng trước 08–09 nên ví dụ trả 70% dùng fixture đã chụp và có selection. Nhận ảnh dùng fixture đủ điều kiện. Giữ GS-1026/GS-1027 cho M02, mô tả fixture clash riêng và fixture có ít nhất 31 preview. Ghi rõ fixture nào cần có trước và ví dụ nào biến đổi state.
Bao phủ cọc fail/success/replay/clash, upload → gallery, selection và quota, trả 70% và receive. Ghi endpoint index, seed/preconditions và các giả định cần review trong handoff. Rà tĩnh request JSON, thứ tự ví dụ và coverage endpoint. Runtime checker ghi NOT RUN nếu chưa chạy trên mock tích hợp. Dừng ở diff tài liệu để tôi review và commit contract trước mock.

Cuối lượt, báo file đã thay đổi, phần còn thiếu hoặc phụ thuộc Vinh/Nguyên, lệnh và kết quả kiểm thực tế. Ca chưa chạy ghi NOT RUN. Nếu cập nhật hồ sơ, giữ entry của người khác và dùng đúng prompt đã gửi cùng kết quả thật.
```

### 2026-12-01 · M03 · Áp dụng quyết định đã chốt cho contract

```text
Tôi là Trần Lê Xuân Tân, phụ trách M03 (G7–G9), issue #27 của TLXT/gradstudio.

Đọc AGENTS.md, rubric PA3, final project brief và source liên quan. Trước khi sửa, kiểm nhánh, commit và working tree. Nếu AGENTS.md còn quy tắc file:// hoặc công nghệ PA2, áp dụng yêu cầu PA3 của tôi cho phần này: React/Vite trong client/, API-first và contract trước mock/React. Ghi mâu thuẫn để cập nhật mục PA3 trong quy tắc repo, rồi tiếp tục công việc. Giữ thay đổi sẵn có, không tự đổi nhánh, commit, push hay merge.

Nguồn dùng cho lượt này:
- Issue #27: https://github.com/TLXT/gradstudio/issues/27
- PR #28 của Nguyên: https://github.com/TLXT/gradstudio/pull/28 (mốc đã đối chiếu: ad1405a)
- Discussion #29: https://github.com/TLXT/gradstudio/discussions/29
- Bối cảnh quyết định M03 của Tân: https://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601

## Mục tiêu và phạm vi

Soạn contract M03 trước mock và React theo tiêu chí 5 và 9. Chỉ sửa docs/api/06-payments.md, 07-reminders.md, 08-jobs.md, 09-gallery.md, docs/handoffs/tan.md và entry của tôi trong brief.md/AI-LOG.md theo quy ước repo. Dùng tên file tương đương đã có. Gửi bảng endpoint cho Vinh ghép docs/api/README.md qua handoff.

Đọc docs/api/05-bookings.md, mock/handlers/bookings.mjs, mock/lib/booking-transitions.mjs, mock/lib/m02-routes.mjs và docs/handoffs/nguyen.md trong PR #28 hoặc ref sẵn có. Discussion #29 dùng để tra cứu. TÔI ĐÃ CHỐT các quyết định dưới đây cho M03. Áp dụng ngay kể cả khi không mở được GitHub hoặc chưa có phản hồi. Nếu repo đã có interface chung tương đương, giữ tương thích và ghi mapping. Thiếu core chỉ ảnh hưởng việc chạy tích hợp, vẫn hoàn thành đủ bốn contract. Cuối lượt ghi mục “Điểm nối tích hợp” với file, interface và mapping cụ thể, bỏ mục “Cần nhóm xác nhận” cho các quyết định này.

## Quy ước API và booking chung

Dùng relative /api, Bearer token, số nguyên VND do API quyết định và thời gian ISO 8601 có múi giờ. Customer chỉ thao tác booking của mình. Staff chỉ xem/cập nhật job được giao. API trả dữ liệu sau thao tác. G7 dùng GET /api/bookings và GET /api/bookings/{bookingId} của M02, với package, schedule, resourceLabels, payment và status. Booking ngoài quyền sở hữu trả 404 theo M02. Một booking chung từ G6 tới G10.
Auth dùng Authorization: Bearer <token>, dùng core chung và token demo còn dùng được sau restart. Map linh → customer-linh, mai → staff-mai, tuan → staff-tuan. Dùng ID Thảo/Superadmin có sẵn trong seed. Phân quyền theo role và quyền sở hữu/giao việc.
Nếu core đã có envelope, giữ schema đó. Nếu chưa, contract M03 dùng { "error": { "code": "...", "message": "...", "fields": {}, "conflicts": [] } }, trong đó fields/conflicts là tùy chọn, chỉ trả khi áp dụng. Map M02Error.fieldErrors vào error.fields và giữ M02Error.conflicts trong error.conflicts. Ghi các mã lỗi và ví dụ tương ứng.
Dùng router chung hiện có. Nếu chưa có, chốt BrowserRouter với /payments/test/:paymentId và /payments/result/:paymentId. Export m03Routes cùng shape { method, path, roles, handle } của M02 để core ghép với m02Routes. Chốt multipart/form-data với field file, một JPEG/PNG mỗi request, tối đa 5 MiB. Ghi các điểm nối này trong handoff.

## Payments

Dùng POST /api/bookings/{bookingId}/payments, POST /api/payments/{paymentId}/test-result và GET /api/payments/{paymentId}. Khởi tạo kind=deposit hoặc balance. Mô tả session gồm id, bookingId, kind, amount, currency và status pending/succeeded/failed. Response có targetUrl và returnUrl theo router thực tế. API quyết định số tiền. Trang result xác minh qua API, không suy ra paid từ query.
Cọc chỉ mở cho pending_deposit chưa trả cọc. Thành công gọi confirmDeposit(state, bookingId, planBookingWork), chỉ đặt lịch, giữ slot và tạo jobs/reminders sau recheck. Khi clash, trả 409 RESOURCE_CONFLICT, session vẫn pending, booking/jobs/reminders giữ nguyên. Thiếu callback cần thiết thì mô tả 503 theo M02.
Trả 70% kiểm đã cọc, chụp xong và có selection đã lưu hợp lệ, sau đó ghi booking.payment.balanceStatus. Fail giữ tài chính cũ. Gửi lại cùng kết quả trả trạng thái đã ghi, không cộng tiền hoặc tạo job lần nữa. Đổi kết quả đã chốt trả 409 PAYMENT_ALREADY_FINALIZED. Thử lại sau failed tạo session mới.

## Reminders

GET /api/me/reminders trả id, bookingId, scheduledAt, milestoneAt, channels, emailStatus và message của Customer hiện tại. Mốc nhắc là mốc sớm nhất, tính cả makeup, trừ settings.reminderOffsetHours (mặc định 24 giờ). Email mô phỏng với pending/sent/failed/cancelled. Tạo khi booking được xác nhận, đổi lịch thành công tính lại theo settings hiện hành, hủy thì đánh dấu cancelled. Trạng thái email không tự đổi theo đồng hồ máy.
Mô tả callback đồng bộ planBookingWork({ state, previous, next, reminderAt }) trả đầy đủ { jobs, reminders } và giữ bản ghi booking khác. Tân viết và truyền callback vào confirmDeposit, Vinh đăng ký qua core cho route đổi/hủy của M02.

## Jobs

Dùng GET /api/me/jobs, GET/PATCH /api/jobs/{jobId} và POST /api/jobs/{jobId}/previews. Mô tả id, bookingId, assigneeId, taskType, startsAt, endsAt, location, status. Các loại makeup/shoot/edit và tiến độ pending → in_progress → completed. Chỉ Staff được giao xem/sửa. Staff phụ trách chụp/chỉnh của booking được upload theo contract. Dùng multipart/form-data, field file, một file/request, JPEG/PNG tối đa 5 MiB. Đây là giới hạn kỹ thuật M03. Lỗi file có thông báo tại field file. Preview hợp lệ vào cùng gallery.
Giao edit cho photographer của booking. Chỉ hoàn tất sau khi có selection và trả đủ, rồi cập nhật photosReady trên booking chung. Khi đổi lịch thành công, giữ tiến độ job nếu taskType, assigneeId, startsAt, endsAt và location đều giữ nguyên. Nếu một trong các trường thay đổi, đưa job đó về pending. Khi đổi lịch thất bại, giữ nguyên toàn bộ jobs/reminders. Khi hủy, job không còn cập nhật được và reminder thành cancelled.

## Gallery

Dùng GET /api/bookings/{bookingId}/gallery, PUT /api/bookings/{bookingId}/gallery/selection và POST /api/bookings/{bookingId}/receive. Quota đọc từ catalogue theo booking.package.id, field photoQuota trên package, gói mẫu lưu 30 trong catalogue. PUT thay toàn bộ photoIds, mỗi ID phải thuộc booking, không trùng và trong quota. Cho lưu [] để bỏ chọn hết. Trả 70% cần chụp xong và selection đã lưu có ít nhất một ảnh hợp lệ. GET trả lại selection sau F5. Trả canPayBalance, canReceive và blockingReasons.
Khi đã trả đủ, photosReady và có finalFileUrl từ Admin G10, gọi receiveFinalFiles(state, bookingId, customerId) hiện có để chuyển completed. Gọi lại trả trạng thái hiện có. Mô tả quyền truy cập link giao ảnh theo contract.

## Ví dụ checker và đầu ra

Mỗi endpoint có method/path/role, quyền sở hữu, kiểu, giới hạn, request/response, điều kiện và lỗi áp dụng (400, 401, 403, 404, 409, 503 tùy endpoint). Thêm ít nhất một cặp request/response fenced http cho mỗi endpoint, dùng curl sh cho upload, demo-token placeholders theo FRONTEND.md và không có dấu ... trong request body. Thêm ## Changes từng file.
Checker chạy README trước, các file theo tên và ví dụ từ trên xuống trên cùng mock normal mới. Để 05-bookings tạo GS-1024 rồi dùng cho cọc/jobs/gallery. 06-payments đứng trước 08–09 nên ví dụ trả 70% dùng fixture đã chụp và có selection. Nhận ảnh dùng fixture đủ điều kiện. Giữ GS-1026/GS-1027 cho M02, mô tả fixture clash riêng và fixture có ít nhất 31 preview. Ghi rõ fixture nào cần có trước và ví dụ nào biến đổi state.
Bao phủ cọc fail/success/replay/clash, upload → gallery, selection và quota, trả 70% và receive. Ghi endpoint index, seed/preconditions và các quyết định thực tế và mapping tích hợp trong handoff. Rà tĩnh request JSON, thứ tự ví dụ và coverage endpoint. Runtime checker ghi NOT RUN nếu chưa chạy trên mock tích hợp. Dừng ở diff tài liệu để tôi review và commit contract trước mock.

Cuối lượt, báo file đã thay đổi, điểm nối bàn giao và dữ kiện kỹ thuật còn thiếu trong checkout, lệnh và kết quả kiểm thực tế. Ca chưa chạy ghi NOT RUN. Nếu cập nhật hồ sơ, giữ entry của người khác và dùng đúng prompt đã gửi cùng kết quả thật.
```

### 2026-12-02 · M03 · Review và commit React G7

```text
Tôi cho phép bạn tạo commit cục bộ cho Bước 3 trên nhánh feature/pa3-m03-tan. Giữ các thay đổi ngoài phạm vi đang có. Không push hay merge.\
\
1\. Rà và commit Bước 3 — React G7.\
\- Kiểm tra nhánh, git status và diff. Xác nhận commit contract 003c0d1 và mock bb00afe có trong lịch sử nhánh.\
\- Xác minh diff G7 có màn Lịch chụp của tôi, nhắc lịch và luồng cọc 30%. Nếu hiện chỉ có nền React/Vite, hoàn tất phần G7 còn thiếu trước khi gọi bước này là xong.\
\- Chạy npm.cmd ci và npm.cmd run build trong client/. Nếu mock chung chưa chạy, vẫn kiểm build và ghi luồng G7 qua HTTP/browser là NOT RUN. Ghi kết quả thực tế vào handoff và AI log.\
\- Stage theo từng file thuộc G7 và nền client cần thiết cho G7, cùng handoff/log liên quan. Chạy git diff --cached --check và xem git diff --cached --stat. Commit với message:\
&#x20; M03: add customer bookings, reminders and deposit flow\
\- Báo SHA commit G7. Nếu commit G7 đã có, dùng SHA hiện tại của commit đó.
```

### 2026-12-01 · M03 · Yêu cầu triển khai mock

```text
Tôi là Trần Lê Xuân Tân, phụ trách M03 (G7–G9), issue #27 của TLXT/gradstudio.\
\
Đọc AGENTS.md, rubric PA3, final project brief và source liên quan. Trước khi sửa, kiểm nhánh, commit và working tree. Nếu AGENTS.md còn quy tắc file:// hoặc công nghệ PA2, áp dụng yêu cầu PA3 của tôi cho phần này: React/Vite trong client/, API-first và contract trước mock/React. Ghi mâu thuẫn để cập nhật mục PA3 trong quy tắc repo, rồi tiếp tục công việc. Giữ thay đổi sẵn có, không tự đổi nhánh, commit, push hay merge.\
\
Nguồn dùng cho lượt này:\
\- Issue #27: https\://github.com/TLXT/gradstudio/issues/27\
\- PR #28 của Nguyên: https\://github.com/TLXT/gradstudio/pull/28 (mốc đã đối chiếu: ad1405a)\
\- Discussion #29: https\://github.com/TLXT/gradstudio/discussions/29\
\- Bối cảnh quyết định M03 của Tân: https\://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601\
\
Thực hiện riêng MOCK M03 theo contract đã commit. Được sửa mock/handlers/{payments,reminders,jobs,gallery}.mjs, seed tương ứng trong mock/data/, handoff và log của tôi; dùng tên thực tế đã thống nhất. Chưa viết frontend. docs/api chỉ đọc; nếu cần sửa schema, báo riêng trước.\
Chỉ dùng Node built-ins. Đọc core/state/auth/error/mode wrappers của Vinh và booking-transitions của Nguyên, dùng đúng interface thực tế. Không tạo server, user store hoặc booking store riêng; gửi handler exports/registration cho Vinh. Nếu cần core/helper mới, chỉ rõ yêu cầu và phần phụ thuộc, không tự sửa file chung ngoài phạm vi.\
Init payment lấy số tiền/điều kiện từ booking/package; trả target/return theo contract. Test success/failure và result phải cập nhật RAM một lần theo session; deposit success đi qua resource recheck/booking transition chung, không giữ slot trước đó; fail không đổi booking thành Đã đặt lịch. Remaining70 có preconditions đúng. Nhận ảnh kiểm đủ điều kiện contract rồi cập nhật booking chung Hoàn thành.\
Jobs lọc đúng staff, update progress/upload preview vào cùng gallery khách; selection chặn vượt quota, lưu server state, nhắc lịch phản ánh settings chung và status từ API. Restart reset RAM theo thiết kế, token ổn định dùng core; đừng ghi giao dịch xuống seed file. Seed ID khớp chung và có>=31preview cho biên30/31, không tạo trước GS-1024 nếu flowG6 cần tạo nó.\
Handlers tương thích normal/slow/error/empty của core, kể cả nested arrays[] và object detail còn tồn tại. Không bypass role, không tạo polling. Response fields/status phải đúng contract.\
Chuẩn bị kiểm thử hành vi có ý nghĩa cho transitions/payment fail-success-replay/quota/permissions/receive; không ghi test chỉ lặp lại implementation. Chỉ chạy khi prerequisites có, ghi kết quả thật. Handoff ghi exact export/signature, registration, seed IDs và bước tái hiện; báo mọi điểm BLOCKED/NOT RUN.\
\
Điểm nối đã đối chiếu: confirmDeposit(state, bookingId, planBookingWork) và receiveFinalFiles(state, bookingId, customerId) thuộc M02. Dùng callback đồng bộ planBookingWork({ state, previous, next, reminderAt }) trả cả { jobs, reminders } và giữ dữ liệu booking khác. Tân cung cấp callback, bàn giao để Vinh nối vào core dùng chung cho đổi/hủy. Áp dụng chính xác cách xử lý clash, email status, đổi/hủy và quyền staff trong contract đã commit. Trả 70% cập nhật balanceStatus, hoàn tất edit cập nhật photosReady, finalFileUrl do M02/G10 lưu.\
Checker: dùng bản gốc đã đối chiếu (PR #28 có bản .mjs), Node 18+ cho checker. Chạy toàn bộ examples trên mock normal vừa khởi động, xem FAIL, notes và coverage; giữ GS-1024 do G6 tạo, fixture riêng cho 70%, nhận ảnh, clash và 31 preview. Nếu core hoặc checker toàn repo chưa sẵn sàng, chạy các kiểm được trong phạm vi và ghi blocker chính xác.\
\
Cuối lượt, báo file đã thay đổi, điểm nối bàn giao và dữ kiện kỹ thuật còn thiếu trong checkout, lệnh và kết quả kiểm thực tế. Ca chưa chạy ghi NOT RUN. Nếu cập nhật hồ sơ, giữ entry của người khác và dùng đúng prompt đã gửi cùng kết quả thật.
```

### 2026-12-02 · M03 · Commit contract và triển khai mock

```text
Tôi cho phép bạn tạo một commit cục bộ chỉ chứa bốn contract M03 đã soạn. Tiếp tục ngay sang mock sau khi commit.\
\
1\. Kiểm tra đang ở feature/pa3-m03-tan. Đọc lại bốn file contract Payments, Reminders, Jobs và Gallery để bảo đảm chúng dùng các quyết định M03 tôi đã chốt. Stage đúng bốn file bằng tên thực tế trong checkout. Chạy git diff --cached --check và kiểm danh sách staged. Sau đó commit với message:\
&#x20;  M03: define payments reminders jobs gallery contracts\
\
2\. Ghi SHA của commit contract. Tiếp tục viết handler, callback planBookingWork, seed và export m03Routes theo contract vừa commit. Đọc helper booking và registry M02 từ ref ad1405a mà không đổi nhánh. Dùng interface hiện có của PR #28. Nếu checkout chưa có core M01, viết và kiểm phần M03 chạy độc lập bằng Node built-ins. Test có thể truyền state và helper qua interface để kiểm logic. Không dựng thêm server, auth hay booking store riêng.\
\
3\. Chạy các kiểm thử hành vi có thể chạy thật. Ghi riêng NOT RUN cho checker HTTP toàn repo và kiểm thử bốn mode nếu checkout vẫn thiếu server nối chung. Handoff ghi tên export, chữ ký callback và nơi cần đăng ký để tích hợp. Trả SHA commit contract, danh sách file mock đã viết và kết quả kiểm thực tế. Giữ phần mock ở working tree để tôi review. Không push hay merge.
```

### 2026-12-02 · M03 · Điều tra lần chạy checker HTTP

```text
Tiếp tục M03 từ lỗi checker mới nhất. Checker đã đọc 40 ví dụ nhưng chưa có Demo accounts, ví dụ sign-in và API index. Request không cần token bị ECONNREFUSED ở localhost:3001.\
\
Kiểm tra checkout, refs và địa chỉ mock thực tế. Nếu nền chung đã có, dùng đúng auth và thông tin tài khoản demo từ seed. Hoàn thiện mục Demo accounts trong FRONTEND.md, cặp ví dụ HTTP đăng nhập và bảng method/path trong docs/api/README.md, giữ nội dung có sẵn. Kiểm tra route login thật, danh tính linh/mai/tuan/thao và các endpoint M02 mà ví dụ M03 gọi. Giữ nguyên checker và token placeholders.\
\
Nếu checkout còn thiếu core, tiếp tục viết và chạy kiểm thử handler/callback/seed M03 theo contract đã commit. Ghi chính xác file hoặc interface chung còn thiếu. Nếu đã có server tích hợp, khởi động mock normal mới, xác nhận port đang lắng nghe rồi chạy:\
node docs/pa3/requirements/contract-check.mjs --base http\://localhost:3001\
\
Báo lần chạy nào thực sự gửi request và nhận status/body, lỗi nào thuộc setup, lỗi nào là API lệch contract. Không lặp lại kết luận BLOCKED cho cả phần mock nếu chỉ thiếu runtime tích hợp.
```

### 2026-12-02 · M03 · Review và commit mock

```text
Tiếp tục từ kết quả M03: 40/40 ví dụ replay trực tiếp và 51 test pass.\
\
1\. Review diff mock M03, kiểm tra commit contract đã có trước đó và chạy lại bộ test. Tôi cho phép tạo một commit cục bộ cho mock M03, gồm handler, callback, seed, test và các phần handoff/log của lượt này. Stage theo từng file, chạy git diff --cached --check và báo SHA sau khi commit. Không push hay merge.\
\
2\. Fetch và kiểm các ref tích hợp hiện có. Nếu đã có mock/server.mjs và core auth, đăng ký route M03 và planBookingWork theo interface thực tế. Đồng bộ bảng Demo accounts, ví dụ đăng nhập và API index với tài khoản và route thật. Giữ nguyên checker và token placeholders.\
\
3\. Nếu core vẫn chưa có trong các ref, hoàn thành phần chuẩn bị tích hợp có thể làm ngay: lập bảng method/path, export handler, vị trí nối callback và ID seed dùng thật. Ghi chính xác file còn thiếu. Giữ kết quả handler là PASS và phần HTTP tích hợp là NOT RUN. Không lặp lại kết luận toàn bộ M03 bị chặn.\
\
4\. Khi server tích hợp chạy được, khởi động mock normal mới, xác nhận port đang lắng nghe rồi chạy checker gốc. Báo số ví dụ thực sự nhận status/body và lỗi nào còn lại. Tách lượt chạy checker khỏi lượt kiểm browser vì checker làm thay đổi state.
```

### 2026-12-02 · PA3 · Khôi phục nền frontend

```text
Sửa lỗi không chạy được frontend PA3 trên nhánh feature/pa3-m03-tan. Tại root repo, Test-Path client/package.json và Test-Path client/package-lock.json đều trả False. Contract M03 đã commit ở 003c0d1, mock M03 ở bb00afe.\
\
1\. Kiểm tra git status, nhánh và các ref PA3 hiện có. Nếu có nền React/Vite dùng được, ưu tiên tái sử dụng package.json, lockfile, cấu hình Vite và app entry từ cùng một ref. Giữ các file client/src hiện có và thay đổi đang làm. Báo ref đã lấy.\
\
2\. Nếu các ref chưa có nền frontend, tôi cho phép bạn tạo nền React/Vite tối thiểu trong client/ để cả nhóm dùng chung. Giữ cấu trúc client/src/features hiện có. Tạo package.json, app entry và script dev/build/preview. Dùng React Router và một cấu hình Vite proxy /api đến port 3001 cho cả dev lẫn preview. Tạo package-lock.json bằng npm.cmd install trong client/. Chưa cần triển khai trọn G7 trong lượt sửa nền này.\
\
3\. Trên Windows, dùng npm.cmd. Chạy npm.cmd ci, npm.cmd run build, rồi khởi động dev và kiểm URL Local thực sự trả trang. Nếu mock chung chưa chạy, vẫn kiểm frontend khởi động được và ghi riêng phần gọi API G7 là NOT RUN. Giữ nguyên contract, mock và checker. Không push hay merge.\
\
Cuối lượt, báo file đã tạo hoặc lấy lại, nguồn của nền frontend, kết quả ci/build/dev và URL Local đã kiểm.
```

### 2026-12-02 · M03 · Frontend G7

```text
Tôi là Trần Lê Xuân Tân, phụ trách M03 (G7–G9), issue #27 của TLXT/gradstudio.\
\
Đọc AGENTS.md, rubric PA3, final project brief và source liên quan. Trước khi sửa, kiểm nhánh, commit và working tree. Nếu AGENTS.md còn quy tắc file:// hoặc công nghệ PA2, áp dụng yêu cầu PA3 của tôi cho phần này: React/Vite trong client/, API-first và contract trước mock/React. Ghi mâu thuẫn để cập nhật mục PA3 trong quy tắc repo, rồi tiếp tục công việc. Giữ thay đổi sẵn có, không tự đổi nhánh, commit, push hay merge.\
\
Nguồn dùng cho lượt này:\
\- Issue #27: https\://github.com/TLXT/gradstudio/issues/27\
\- PR #28 của Nguyên: https\://github.com/TLXT/gradstudio/pull/28 (mốc đã đối chiếu: ad1405a)\
\- Discussion #29: https\://github.com/TLXT/gradstudio/discussions/29\
\- Bối cảnh quyết định M03 của Tân: https\://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601\
\
Điều kiện và phạm vi: dùng contract rồi mock đã commit theo thứ tự. Chỉ sửa feature M03 được giao và handoff/log của tôi. Giữ docs/api và mock ở chế độ chỉ đọc. Dùng React Router, auth hook và API client chung, chỉ gọi relative /api đã có contract và gửi Bearer qua client. Nếu thiếu endpoint hoặc interface, nêu chính xác và tiếp tục phần độc lập. Không thêm dependency, sửa lockfile, router hoặc core chung.\
Nghiệm thu chung: dữ liệu nghiệp vụ từ API, route trực tiếp/F5/Back và role guard, loading/error có Retry/empty kể cả danh sách lồng, label và lỗi 400 theo field, giữ input và chống gửi đôi. Kiểm 360/768/1280 px, không tràn ngang, một h1, heading đúng cấp, link/button semantic, mục bấm đứng riêng ≥44 px ở 360 px và asset cục bộ. Ghi kết quả chạy thật.\
\
Thực hiện FRONTEND G7 của M03 trên nền hiện có: customer-bookings/, customer-reminders/, payments/ trong client/src/features/, handoff/log của tôi. docs/api và mock chỉ đọc; không sửa router/config/auth/API client chung. Đọc đúng contract đã commit và exports dùng chung, báo thiếu endpoint thay vì tự thêm.\
Lịch khách có list/detail và navigation thật, dữ liệu/current status từ API; hiển thị package/makeup13–14/shoot14–16/phòng/giá/cọc/còn lại theo response, không hỏi xác nhận giờ lần2. Nhắc lịch có when/channels/email status API, kể cả nested empty/loading/error+Retry.\
Payment initiation lấy session và target/return từ API, mở trang test trong app có nhãn rõ và hai kết quả success/failure. Dùng cùng cấu trúc cho30% và70% sau này; result luôn kiểm qua API, không tin query success=true hoặc tự set Đã đặt lịch. Session không có/hết điều kiện hiển thị thông báo và lối quay về. Xử lý pending, errors, retry, chống gửi đôi; failure vẫn Chờ cọc30%, success chỉ phản ánh booking trả về sau recheck. Update từ API không cần reload toàn trang.\
Xuất routes/props/signatures để Vinh đăng ký; handoff ghi paths thật, role, G, endpoints, seed route và route chỉ tồn tại sau initiation. Không thêm nút đổi role hoặc nút reset demo.\
Kiểm normal/fail-success, direct route/F5/back/auth, loading/error/empty và build nếu có thể; nêu rõ checks không chạy được. Cuối lượt báo diff ngoài phạm vi nếu phát hiện; không commit/push.\
\
Dùng GET /api/bookings và GET /api/bookings/{bookingId} của PR #28 khi đã được tích hợp. Dùng đúng payment result, session/target/return và reminder fields trong contract M03 đã commit. Giữ đúng câu chuyện GS-1024, Phòng B, makeup 13–14h, chụp 14–16h, giá 1.800.000đ, cọc 540.000đ, còn 1.260.000đ bằng response từ API.\
\
Cuối lượt, báo file đã thay đổi, điểm nối bàn giao và dữ kiện kỹ thuật còn thiếu trong checkout, lệnh và kết quả kiểm thực tế. Ca chưa chạy ghi NOT RUN. Nếu cập nhật hồ sơ, giữ entry của người khác và dùng đúng prompt đã gửi cùng kết quả thật.
```

### 2026-12-02 · M03 · Frontend G8

```text
Tôi là Trần Lê Xuân Tân, phụ trách M03 (G7–G9), issue #27 của TLXT/gradstudio.\
\
Đọc AGENTS.md, rubric PA3, final project brief và source liên quan. Trước khi sửa, kiểm nhánh, commit và working tree. Nếu AGENTS.md còn quy tắc file:// hoặc công nghệ PA2, áp dụng yêu cầu PA3 của tôi cho phần này: React/Vite trong client/, API-first và contract trước mock/React. Ghi mâu thuẫn để cập nhật mục PA3 trong quy tắc repo, rồi tiếp tục công việc. Giữ thay đổi sẵn có, không tự đổi nhánh, commit, push hay merge.\
\
Nguồn dùng cho lượt này:\
\- Issue #27: https\://github.com/TLXT/gradstudio/issues/27\
\- PR #28 của Nguyên: https\://github.com/TLXT/gradstudio/pull/28 (mốc đã đối chiếu: ad1405a)\
\- Discussion #29: https\://github.com/TLXT/gradstudio/discussions/29\
\- Bối cảnh quyết định M03 của Tân: https\://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601\
\
Điều kiện và phạm vi: dùng contract rồi mock đã commit theo thứ tự. Chỉ sửa feature M03 được giao và handoff/log của tôi. Giữ docs/api và mock ở chế độ chỉ đọc. Dùng React Router, auth hook và API client chung, chỉ gọi relative /api đã có contract và gửi Bearer qua client. Nếu thiếu endpoint hoặc interface, nêu chính xác và tiếp tục phần độc lập. Không thêm dependency, sửa lockfile, router hoặc core chung.\
Nghiệm thu chung: dữ liệu nghiệp vụ từ API, route trực tiếp/F5/Back và role guard, loading/error có Retry/empty kể cả danh sách lồng, label và lỗi 400 theo field, giữ input và chống gửi đôi. Kiểm 360/768/1280 px, không tràn ngang, một h1, heading đúng cấp, link/button semantic, mục bấm đứng riêng ≥44 px ở 360 px và asset cục bộ. Ghi kết quả chạy thật.\
\
Thực hiện riêng frontend G8 trong client/src/features/staff-jobs/ cùng assets/styles thực sự cần, handoff và log của tôi. Dùng contract jobs/gallery hiện có; docs/api và mock chỉ đọc; không sửa config/router/auth chung, gửi route exports cho Vinh.\
Staff xem list/detail công việc của chính tài khoản: when/where/task/booking/progress từ API, trạng thái chuyển hợp lệ theo contract. Mai không xem/sửa việc Tuấn và ngược lại theo quyền API. Có link quay lại/home thật, direct/F5/Back hoạt động sau đăng ký router.\
Update job và upload preview bằng form có label hiện rõ, validation trước gửi theo contract. File sai MIME/size bị chặn trước request và có lỗi cạnh field; server400 ánh xạ field/aria-describedby, giữ input có thể giữ được, chặn submit đôi. Với file input không được giả lập browser cho phép gán lại file; lỗi phải giữ lựa chọn nếu browser còn giữ và hướng dẫn chọn lại khi cần.\
Upload hợp lệ cập nhật gallery booking chung theo API, không tạo gallery cục bộ riêng; ảnh dùng asset local/bundled hoặc đường dẫn API nội bộ theo contract. Mỗi data area có loading/error+Retry/empty, không fallback sang array hardcode.\
Kiểm normal/invalid file/400/slow double-click/role/direct routes/build khi có thể; ghi setup và kết quả thật, không tự đánh PASS cho kiểm bằng tay chưa chạy. Báo route/endpoint/export và phần cần tích hợp.\
\
Dùng staff IDs và job/preview endpoint đã commit. Kiểm ma trận phân quyền Mai/Tuấn, xác nhận preview do Staff upload hiện trong gallery của Linh sau đổi tài khoản, trên cùng mock chưa restart. Kiểm mime/size theo contract hiện hành, áp dụng JPEG/PNG 5 MiB nếu bản đã duyệt dùng đúng mức này.\
\
Cuối lượt, báo file đã thay đổi, điểm nối bàn giao và dữ kiện kỹ thuật còn thiếu trong checkout, lệnh và kết quả kiểm thực tế. Ca chưa chạy ghi NOT RUN. Nếu cập nhật hồ sơ, giữ entry của người khác và dùng đúng prompt đã gửi cùng kết quả thật.
```

### 2026-12-02 · M03 · Frontend G9

```text
Tôi là Trần Lê Xuân Tân, phụ trách M03 (G7–G9), issue #27 của TLXT/gradstudio.\
\
Đọc AGENTS.md, rubric PA3, final project brief và source liên quan. Trước khi sửa, kiểm nhánh, commit và working tree. Nếu AGENTS.md còn quy tắc file:// hoặc công nghệ PA2, áp dụng yêu cầu PA3 của tôi cho phần này: React/Vite trong client/, API-first và contract trước mock/React. Ghi mâu thuẫn để cập nhật mục PA3 trong quy tắc repo, rồi tiếp tục công việc. Giữ thay đổi sẵn có, không tự đổi nhánh, commit, push hay merge.\
\
Nguồn dùng cho lượt này:\
\- Issue #27: https\://github.com/TLXT/gradstudio/issues/27\
\- PR #28 của Nguyên: https\://github.com/TLXT/gradstudio/pull/28 (mốc đã đối chiếu: ad1405a)\
\- Discussion #29: https\://github.com/TLXT/gradstudio/discussions/29\
\- Bối cảnh quyết định M03 của Tân: https\://github.com/TLXT/gradstudio/discussions/29#discussioncomment-20057601\
\
Điều kiện và phạm vi: dùng contract rồi mock đã commit theo thứ tự. Chỉ sửa feature M03 được giao và handoff/log của tôi. Giữ docs/api và mock ở chế độ chỉ đọc. Dùng React Router, auth hook và API client chung, chỉ gọi relative /api đã có contract và gửi Bearer qua client. Nếu thiếu endpoint hoặc interface, nêu chính xác và tiếp tục phần độc lập. Không thêm dependency, sửa lockfile, router hoặc core chung.\
Nghiệm thu chung: dữ liệu nghiệp vụ từ API, route trực tiếp/F5/Back và role guard, loading/error có Retry/empty kể cả danh sách lồng, label và lỗi 400 theo field, giữ input và chống gửi đôi. Kiểm 360/768/1280 px, không tràn ngang, một h1, heading đúng cấp, link/button semantic, mục bấm đứng riêng ≥44 px ở 360 px và asset cục bộ. Ghi kết quả chạy thật.\
\
Thực hiện riêng FRONTEND G9 trong client/src/features/customer-gallery/ và bổ sung payments/ đã có nếu cần dùng cho70%; handoff/log của tôi. Contract/mock chỉ đọc. Không tạo gateway riêng, không sửa file chung; gửi routes/exports cần Vinh tích hợp.\
Gallery theo booking lấy previews/quota/selection từ API. Cho chọn/bỏ chọn/lưu/chọn lại theo contract, dùng checkbox hoặc control semantic với nhãn/focus rõ. Quota mặc định của gói30 là dữ liệu API, không hardcode giới hạn trong component. Chặn ảnh thứ31 khi đã chọn30, giải thích rõ và không tăng count; sau lưu/F5 lựa chọn đọc lại từ API.\
Các giới hạn và lỗi400 của selection map vào form; giữ draft khi lỗi, chặn gửi đôi. Phân biệt draft chưa lưu và selection server nếu UI có cả hai. Nested gallery empty phải có thông báo và lối phù hợp.\
Sau chụp và chọn ảnh theo preconditions contract, thanh toán phần còn lại70% qua cùng initiation/test/result. Không tự tính hoặc tự set paid từ query; failure giữ trạng thái tài chính trước đó, success đọc result API.\
Chưa đủ thanh toán/chưa final link/chưa hoàn tất ảnh hoặc điều kiện contract khác: không cho Nhận ảnh, giải thích điều kiện thiếu. Sau Admin thêm link và mọi điều kiện đủ, Nhận ảnh gọi API rồi cập nhật Hoàn thành từ response. Link file phải mở được theo nguồn nội bộ/local nhóm đã thống nhất, không dẫn tới # hay mạng ngoài bắt buộc.\
Kiểm quota30/31 với>=31preview thật, F5, remainder fail-success, receive trước/sau đủ điều kiện, direct route/role/modes và build nếu được. Báo đúng phần BLOCKED bởi API/Admin, không tự chỉnh contract hay giả trạng thái để demo.\
\
Đối chiếu booking.payment.balanceStatus, photosReady và finalFileUrl với M02. Nếu contract đã duyệt cho lưu [], kiểm cả bỏ chọn hết và điều kiện 70% bị chặn. Kiểm phải dùng cùng booking với G8 và G10. Receive đọc trạng thái từ API ứng với receiveFinalFiles, kể cả thử bấm lại. Kiểm link giao ảnh thực sự mở được khi chặn mạng ngoài.\
\
Cuối lượt, báo file đã thay đổi, điểm nối bàn giao và dữ kiện kỹ thuật còn thiếu trong checkout, lệnh và kết quả kiểm thực tế. Ca chưa chạy ghi NOT RUN. Nếu cập nhật hồ sơ, giữ entry của người khác và dùng đúng prompt đã gửi cùng kết quả thật.
```

### 2026-12-02 · M03 · Rà soát trước commit Bước 5

```text
Tôi cho phép tạo một commit cục bộ cho Bước 5 — React G9 trên nhánh feature/pa3-m03-tan.\
\
Kiểm tra nhánh, git status và diff. Rà G9 gồm gallery, lưu lựa chọn ảnh, thanh toán 70% qua luồng payment dùng chung và thao tác Nhận ảnh. Chạy npm.cmd run build trong client/. Nếu mock tích hợp chưa chạy, ghi kiểm thử HTTP/browser là NOT RUN.\
\
Stage đúng phần G9, route và handoff/log liên quan. Nếu file dùng chung chứa thay đổi khác, chỉ stage các hunk G9. Chạy git diff --cached --check, xem git diff --cached --stat rồi commit:\
M03: complete gallery selection balance payment and receipt\
\
Báo SHA, file đã commit và kết quả build. Nếu G9 đã có commit, báo SHA hiện tại. Giữ nguyên các thay đổi ngoài G9. Không push hay merge.
```

### 2026-12-02 · PA03 · Nối frontend tại test/pa3-integration

```text
Nối các màn PA3 đã có vào app chung trên nhánh test/pa3-integration. Hiện npm.cmd run build và npm.cmd run preview đều thành công, nhưng trang / chỉ hiện “GradStudio PA3”. Ở commit be64f48, client/src/App.jsx chỉ đăng ký / và route 404.\
\
1\. Kiểm tra checkout và dùng lại nền chung\
\- Kiểm tra git status, nhánh hiện tại, các ref mới nhất và AGENTS.md. Giữ thay đổi đang làm.\
\- Đọc client/src/App.jsx, client/src/main.jsx, client/vite.config.js, docs/api/01-auth.md, docs/handoffs/nguyen.md, docs/handoffs/tan.md và route factories thực tế.\
\- Nếu đã có app shell, auth, API client hoặc trang M01 của Vinh, tái sử dụng chúng. Nếu checkout chưa có, tạo phần nối frontend tối thiểu theo contract đã commit. Giữ một BrowserRouter, một AuthContext và một API client dùng chung.\
\
2\. Đăng ký route và làm điều hướng thật\
\- M02: nối createM02Routes({ request, loadPackages }) cho các màn Admin/Superadmin đã có.\
\- M03: nối createCustomerBookingRoutes, createCustomerReminderRoutes, createPaymentRoutes, createStaffJobRoutes và createCustomerGalleryRoutes. Kiểm chữ ký trong source và truyền đúng request, useAuth, signInPath và homePath ở nơi cần.\
\- Thay trang / giữ chỗ bằng trang chủ M01 nếu đã có. Nếu chưa có, dùng một trang vào tối thiểu có nút Đăng nhập và lối vào chức năng theo vai trò sau khi đăng nhập. Ghi rõ G1 còn thiếu nếu catalogue chưa có.\
\- Customer vào lịch chụp, nhắc lịch và gallery qua booking. Staff vào công việc. Admin vào hội thoại và quản lý lịch. Superadmin vào tài khoản Admin và cài đặt.\
\- Kiểm cả truy cập URL trực tiếp. Khi chưa đăng nhập, chuyển sang đăng nhập rồi quay lại URL ban đầu nếu đúng quyền. Giữ trang 404 và xử lý rõ khi người dùng mở route sai vai trò.\
\
3\. Nối API theo contract\
\- Gọi /api tương đối qua client chung. Gửi Bearer token ở route cần auth, hỗ trợ JSON và FormData cho upload. Dùng proxy Vite hiện có cho dev và preview.\
\- Dùng trạng thái thực từ API. Khi mock chưa chạy, hiển thị lỗi và Retry ở nơi tải dữ liệu.\
\- Giữ nguyên contract, checker và mock trong lượt nối frontend này. Nếu mock/server.mjs vẫn chưa có, hoàn thành phần router và UI làm được, rồi ghi đúng ca cần HTTP là NOT RUN.\
\
4\. Kiểm kết quả trên bản build\
\- Trong client/, chạy npm.cmd ci nếu chưa cài dependencies, rồi npm.cmd run build và npm.cmd run preview.\
\- Mở URL preview thật. Kiểm trang / có điều hướng, mở được trang đăng nhập, và route đã đăng ký không rơi vào 404 khi mở trực tiếp hoặc F5. Nếu mock tích hợp chạy, đăng nhập từng vai trò và kiểm menu, quyền truy cập cùng ít nhất một request thật của mỗi nhóm màn.\
\- Báo file thay đổi, bảng URL → role → màn hình, kết quả build/preview và các ca PASS/FAIL/NOT RUN. Giữ diff để tôi review. Không merge vào main, không push và không xóa nhánh nguồn.
```

### 2026-12-02 · PA03 · Chạy mock tại worktree tích hợp

```text
**Preview 4173 mở được nhưng đăng nhập báo lỗi máy chủ, port 3001 chưa nghe. Hãy khởi động mock `normal` từ đúng worktree `test/pa3-integration`, kiểm đăng nhập Linh qua API, rồi giữ cả mock và preview chạy để tôi tự test. Nếu còn thiếu `mock/server.mjs`, tiếp tục phần tích hợp mock đã giao.**
```

### 2026-12-02 · M03 · Tự kiểm Bước 6 trên mock đang chạy

```text
Tự kiểm Bước 6 trên worktree test/pa3-integration đang chạy trên máy Windows. Tôi muốn nhận ảnh chụp trình duyệt làm bằng chứng, kèm PASS/FAIL/NOT RUN cho từng ca. Dùng preview và mock đang chạy. Giữ nguyên state hiện tại, không restart mock giữa các bước hoặc khi chưa lưu bằng chứng.\
\
1\. Kiểm tra preview, mock, nhánh và SHA thực tế. Nếu worktree có thay đổi chưa commit, ghi rõ bản test có dùng các thay đổi đó.\
2\. Dùng tài khoản demo từ FRONTEND.md. Nếu GS-1024 chưa có, đi qua hội thoại để Linh đồng ý đề xuất và Thảo tạo booking. Nếu booking đã đi qua một trạng thái, ghi rõ những bước nào thực sự được quan sát trong lượt này.\
3\. Chụp ảnh tại các mốc:\
   \- GS-1024 ở Chờ cọc 30%.\
   \- Cọc thất bại, booking vẫn Chờ cọc 30%.\
   \- Cọc thành công, booking Đã đặt lịch và có nhắc lịch.\
   \- Mai thấy việc makeup, Tuấn thấy việc chụp của GS-1024.\
   \- Tuấn hoàn tất việc chụp và upload preview thành công.\
   \- Linh mở gallery GS-1024 và thấy preview vừa upload.\
4\. Nếu vướng ở bước nào, chụp đúng màn lỗi, ghi route và mã HTTP nếu có. Tiếp tục các ca độc lập thực hiện được. Chỉ ghi PASS cho hành vi đã quan sát.\
5\. Lưu ảnh có tên theo từng mốc vào checks/pa3/tan/screens/ và trả link tới từng ảnh, kèm chú thích ảnh chứng minh điều gì. Giữ preview và mock chạy để tôi mở kiểm lại. Không push hay merge.
```

### 2026-12-02 · M03 · Bàn giao tích hợp Bước 7

```text
Hoàn tất Bước 7 của GradStudio trên worktree test/pa3-integration. Tôi cho phép commit, push nhánh test và mở PR vào main. Tôi sẽ tự merge. Giữ tất cả nhánh nguồn.\
\
1\. Kiểm tra git status, nhánh, SHA và diff. Đối chiếu với bản vừa chạy preview. Giữ mọi thay đổi ngoài phạm vi tích hợp.\
2\. Cập nhật docs/handoffs/tan.md và AI-LOG.md bằng kết quả thực tế. Đưa ảnh đã chụp vào checks/pa3/tan/screens/ và dẫn link. Ghi rõ ca nào PASS, FAIL hoặc NOT RUN. Phân biệt test handler, checker HTTP và test trình duyệt. Chỉ ghi PASS khi có kết quả quan sát được.\
3\. Rà các file router, auth, mock chung và tài liệu dùng để tái tạo bản đã test. Stage đúng phần liên quan, bỏ node_modules, file tạm và thông tin đăng nhập thật. Chạy git diff --cached --check rồi commit phần tích hợp còn thiếu. Giữ lịch sử commit G7, G8, G9 hiện có.\
4\. Fetch origin/main và xem diff của nhánh test với main. Nếu đã có PR đúng nhánh này thì cập nhật PR đó. Nếu chưa, push test/pa3-integration và mở PR vào main. Trong PR ghi Refs #27, phần M01/M02/M03 đã ghép, cách chạy lại, kết quả test và các ca còn thiếu. Nếu còn lỗi chặn luồng chính, để PR ở dạng draft và ghi rõ lỗi.\
5\. Trả link PR, SHA đã push và các mục tôi cần xem trước khi bấm Merge. Không merge, không bật auto-merge và không xóa nhánh nào.
```
